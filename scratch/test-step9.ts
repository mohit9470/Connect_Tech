import { PrismaClient, Role, AccountStatus, ReportStatus, RequestStatus } from "@prisma/client";
import { adminService, AdminServiceError } from "../src/lib/admin/service";
import { reportService, ReportServiceError } from "../src/lib/reports/service";
import { requestsService } from "../src/lib/requests/service";
import { assessmentService } from "../src/lib/assessments/service";
import { ratingService } from "../src/lib/ratings/service";

const prisma = new PrismaClient();

async function runStep9AndFullRegressionTests() {
  console.log("=================================================");
  console.log("🧪 CONNECT TECH — STEP 9 & FULL REGRESSION TEST SUITE");
  console.log("=================================================\n");

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, testName: string, errorDetail?: string) {
    total++;
    if (condition) {
      passed++;
      console.log(`  ✓ [PASS] ${testName}`);
    } else {
      console.error(`  ❌ [FAIL] ${testName}: ${errorDetail || "Failed"}`);
    }
  }

  try {
    // 1. Setup seed test users
    const admin = await prisma.user.findFirst({ where: { email: "admin@connecttech.edu" } });
    const rahul = await prisma.user.findFirst({ where: { email: "rahul@college.edu" } }); // STUDENT
    const priya = await prisma.user.findFirst({ where: { email: "priya@college.edu" } }); // STUDENT
    const webSkill = await prisma.skill.findFirst({ where: { name: "Web Development" } });

    if (!admin || !rahul || !priya || !webSkill) {
      throw new Error("Missing required seed data for Step 9 testing.");
    }

    // Ensure admin role
    await prisma.user.update({
      where: { id: admin.id },
      data: { role: Role.ADMIN, accountStatus: AccountStatus.ACTIVE },
    });

    console.log("--- 1. Server-Side Admin Authorization Rules ---");

    // Test 1: Student role accessing admin metrics -> MUST FAIL (403)
    try {
      await adminService.getDashboardMetrics(Role.STUDENT);
      assert(false, "Student accessing admin metrics must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Student blocked from admin metrics (403 Forbidden)");
    }

    // Test 2: Admin role accessing admin metrics -> MUST SUCCEED
    const metrics = await adminService.getDashboardMetrics(Role.ADMIN);
    assert(metrics.totalUsers > 0, "Admin successfully fetched platform metrics");

    console.log("\n--- 2. Student User Reporting System ---");

    // Clean previous test reports
    await prisma.report.deleteMany({
      where: {
        OR: [{ reporterId: rahul.id }, { reporterId: priya.id }],
      },
    });

    // Test 3: Self-reporting attempt -> MUST FAIL (400)
    try {
      await reportService.createReport(rahul.id, {
        reportedUserId: rahul.id,
        reason: "Harassment",
        description: "Self report",
      });
      assert(false, "Self reporting must fail");
    } catch (e: any) {
      assert(e.statusCode === 400 && e.message.includes("yourself"), "Self reporting rejected (400)");
    }

    // Test 4: Reporting non-existent user -> MUST FAIL (404)
    try {
      await reportService.createReport(rahul.id, {
        reportedUserId: "non-existent-user-id",
        reason: "Spam",
      });
      assert(false, "Reporting non-existent user must fail");
    } catch (e: any) {
      assert(e.statusCode === 404, "Reporting non-existent user rejected (404)");
    }

    // Test 5: Valid report creation (Rahul -> Priya) -> MUST SUCCEED (201)
    const report1 = await reportService.createReport(rahul.id, {
      reportedUserId: priya.id,
      reason: "Spam",
      description: "User sent repetitive test spam messages.",
    });
    assert(
      report1.reporterId === rahul.id && report1.reportedUserId === priya.id,
      "Student (Rahul) successfully created report ticket against Priya"
    );

    // Test 6: Duplicate active report creation -> MUST FAIL (409)
    try {
      await reportService.createReport(rahul.id, {
        reportedUserId: priya.id,
        reason: "Spam",
        description: "Second duplicate report attempt",
      });
      assert(false, "Duplicate active report must fail");
    } catch (e: any) {
      assert(e.statusCode === 409, "Duplicate active report rejected (409 Conflict)");
    }

    console.log("\n--- 3. Admin Report Moderation & State Machine ---");

    // Test 7: Student trying to fetch admin report list -> MUST FAIL (403)
    try {
      await reportService.getAdminReports(Role.STUDENT);
      assert(false, "Student fetching admin report list must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Student blocked from admin report list (403 Forbidden)");
    }

    // Test 8: Admin fetching report list -> MUST SUCCEED
    const adminReports = await reportService.getAdminReports(Role.ADMIN);
    assert(adminReports.reports.some((r) => r.id === report1.id), "Admin successfully fetched report list");

    // Test 9: Admin marking report REVIEWED (PENDING -> REVIEWED) -> MUST SUCCEED
    const reviewedReport = await reportService.updateReportStatus(Role.ADMIN, report1.id, ReportStatus.REVIEWED);
    assert(reviewedReport.status === ReportStatus.REVIEWED, "Admin updated report status: PENDING -> REVIEWED");

    // Test 10: Admin marking report RESOLVED (REVIEWED -> RESOLVED) -> MUST SUCCEED
    const resolvedReport = await reportService.updateReportStatus(Role.ADMIN, report1.id, ReportStatus.RESOLVED);
    assert(
      resolvedReport.status === ReportStatus.RESOLVED && !!resolvedReport.resolvedAt,
      "Admin updated report status: REVIEWED -> RESOLVED with timestamp"
    );

    console.log("\n--- 4. User Account Moderation & Safety Rules ---");

    // Test 11: Admin suspending student account (Priya) -> MUST SUCCEED
    const suspendedUser = await adminService.updateUserAccountStatus(
      admin.id,
      Role.ADMIN,
      priya.id,
      AccountStatus.SUSPENDED
    );
    assert(suspendedUser.accountStatus === AccountStatus.SUSPENDED, "Admin successfully suspended student account");

    // Test 12: Admin restoring student account (Priya -> ACTIVE) -> MUST SUCCEED
    const activeUser = await adminService.updateUserAccountStatus(
      admin.id,
      Role.ADMIN,
      priya.id,
      AccountStatus.ACTIVE
    );
    assert(activeUser.accountStatus === AccountStatus.ACTIVE, "Admin successfully restored student account to ACTIVE");

    // Test 13: Admin self-suspension attempt -> MUST FAIL (400 Security Rule)
    try {
      await adminService.updateUserAccountStatus(
        admin.id,
        Role.ADMIN,
        admin.id,
        AccountStatus.SUSPENDED
      );
      assert(false, "Admin self-suspension must fail");
    } catch (e: any) {
      assert(
        e.statusCode === 400 && e.message.includes("cannot suspend your own admin account"),
        "Admin self-suspension prevented by security rule (400)"
      );
    }

    console.log("\n--- 5. Skill Catalog Management & Dependency Protection ---");

    // Test 14: Admin creating new skill -> MUST SUCCEED
    const testSkill = await adminService.createSkill(Role.ADMIN, {
      name: "Docker & Kubernetes",
      category: "DevOps",
      description: "Learn containerization and orchestration.",
    });
    assert(testSkill.name === "Docker & Kubernetes", "Admin created new skill in catalog");

    // Test 15: Deleting skill with active references -> MUST FAIL (400)
    try {
      await adminService.deleteSkill(Role.ADMIN, webSkill.id);
      assert(false, "Deleting skill with active references must fail");
    } catch (e: any) {
      assert(
        e.statusCode === 400 && e.message.includes("Cannot delete skill"),
        "Deleting referenced skill prevented safely (400)"
      );
    }

    // Test 16: Deleting newly created skill with 0 references -> MUST SUCCEED
    const deleteResult = await adminService.deleteSkill(Role.ADMIN, testSkill.id);
    assert(deleteResult.message.includes("deleted successfully"), "Admin deleted unreferenced skill");

    console.log("\n--- 6. Step 1–8 Full Regression Check ---");

    // Check Guidance Requests Service
    const priyaRequests = await requestsService.getUserRequests(priya.id, "sent");
    assert(Array.isArray(priyaRequests), "Step 6 Guidance Requests intact");

    // Check Assessment Service
    const studentAssessments = await assessmentService.getStudentAssessments();
    assert(Array.isArray(studentAssessments), "Step 7 Assessment System intact");

    // Check Peer Rating Service
    const ratingSummary = await ratingService.getUserRatingSummary(priya.id);
    assert(typeof ratingSummary.totalRatings === "number", "Step 8 Rating System intact");

    console.log("\n=================================================");
    console.log(`📊 STEP 9 & REGRESSION SUMMARY: ${passed} / ${total} TESTS PASSED`);
    console.log("=================================================");
  } catch (err: any) {
    console.error("❌ Step 9 Test Exception:", err);
  } finally {
    await prisma.$disconnect();
  }
}

runStep9AndFullRegressionTests();
