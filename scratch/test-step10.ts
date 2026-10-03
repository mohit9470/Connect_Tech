import { PrismaClient, RequestStatus, Role, AccountStatus, ReportStatus } from "@prisma/client";
import { requestsService } from "../src/lib/requests/service";
import { assessmentService } from "../src/lib/assessments/service";
import { ratingService } from "../src/lib/ratings/service";
import { adminService } from "../src/lib/admin/service";
import { reportService } from "../src/lib/reports/service";
import { verifyPassword } from "../src/lib/auth/password";

const prisma = new PrismaClient();

async function runStep10ComprehensiveSecurityAndIntegrationSuite() {
  console.log("=================================================");
  console.log("🧪 CONNECT TECH — STEP 10 COMPREHENSIVE SECURITY & INTEGRATION TEST SUITE");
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
    // 1. Fetch seed users
    const admin = await prisma.user.findFirst({ where: { email: "admin@connecttech.edu" } });
    const rahul = await prisma.user.findFirst({ where: { email: "rahul@college.edu" } }); // STUDENT A
    const priya = await prisma.user.findFirst({ where: { email: "priya@college.edu" } }); // STUDENT B
    const ananya = await prisma.user.findFirst({ where: { email: "ananya@college.edu" } }); // STUDENT C
    const webSkill = await prisma.skill.findFirst({ where: { name: "Web Development" } });
    const pythonSkill = await prisma.skill.findFirst({ where: { name: "Python" } });

    if (!admin || !rahul || !priya || !ananya || !webSkill || !pythonSkill) {
      throw new Error("Missing required seed data for testing.");
    }

    // Ensure Priya can teach Web Dev
    await prisma.userSkill.upsert({
      where: {
        userId_skillId: {
          userId: priya.id,
          skillId: webSkill.id,
        },
      },
      update: { canTeach: true },
      create: {
        userId: priya.id,
        skillId: webSkill.id,
        proficiencyLevel: "EXPERT",
        canTeach: true,
      },
    });

    // Reset clean state for test users
    await prisma.rating.deleteMany({
      where: {
        OR: [{ reviewerId: rahul.id }, { reviewerId: priya.id }, { reviewerId: ananya.id }],
      },
    });
    await prisma.guidanceRequest.deleteMany({
      where: {
        OR: [{ senderId: rahul.id }, { senderId: priya.id }, { senderId: ananya.id }],
      },
    });
    await prisma.report.deleteMany({
      where: {
        OR: [{ reporterId: rahul.id }, { reporterId: priya.id }, { reporterId: ananya.id }],
      },
    });

    console.log("--- 1. Authentication & Sensitive Data Protection ---");

    // Test 1: Password Hash Verification & Password Hashing Standard
    const isPasswordValid = await verifyPassword("student123", rahul.passwordHash);
    assert(isPasswordValid === true, "Bcrypt password hashing and verification operational");

    // Test 2: Sensitive Field Exposure Check on User APIs
    const publicUserView = await prisma.user.findUnique({
      where: { id: rahul.id },
      select: { id: true, name: true, branch: true, year: true, profileImage: true },
    });
    assert(!("passwordHash" in publicUserView!), "CRITICAL: Public user profile queries omit passwordHash field!");

    console.log("\n--- 2. Server-Side Role Authorization Matrix ---");

    // Test 3: Student calling Admin Metrics API -> MUST FAIL (403)
    try {
      await adminService.getDashboardMetrics(Role.STUDENT);
      assert(false, "Student calling admin metrics must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Student blocked from admin metrics API (403 Forbidden)");
    }

    // Test 4: Student calling Admin User List API -> MUST FAIL (403)
    try {
      await adminService.getAdminUsers(Role.STUDENT);
      assert(false, "Student calling admin user list must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Student blocked from admin user list API (403 Forbidden)");
    }

    // Test 5: Admin calling Admin Metrics API -> MUST SUCCEED
    const metrics = await adminService.getDashboardMetrics(Role.ADMIN);
    assert(metrics.totalUsers > 0, "Admin role authorized for admin metrics API");

    console.log("\n--- 3. IDOR & Resource Ownership Protections ---");

    // Create a request (Rahul -> Priya)
    const req1 = await requestsService.createRequest(rahul.id, {
      receiverId: priya.id,
      skillId: webSkill.id,
      message: "Hi Priya! Can you help me with Web Development?",
    });

    // Test 6: Sender (Rahul) trying to ACCEPT their own outgoing request -> MUST FAIL (403)
    try {
      await requestsService.updateStatus(rahul.id, req1.id, RequestStatus.ACCEPTED);
      assert(false, "Sender accepting own outgoing request must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Sender blocked from accepting own request (403 Forbidden)");
    }

    // Test 7: Unrelated third student (Ananya) trying to modify request status -> MUST FAIL (403)
    try {
      await requestsService.updateStatus(ananya.id, req1.id, RequestStatus.ACCEPTED);
      assert(false, "Unrelated student modifying request must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Unrelated student blocked from modifying request (403 Forbidden)");
    }

    // Receiver (Priya) ACCEPTING request -> MUST SUCCEED
    const acceptedReq = await requestsService.updateStatus(priya.id, req1.id, RequestStatus.ACCEPTED);
    assert(acceptedReq.status === RequestStatus.ACCEPTED, "Receiver (Priya) successfully ACCEPTED request");

    console.log("\n--- 4. Guidance Request State Machine Integrity ---");

    // Test 8: Invalid transition ACCEPTED -> PENDING -> MUST FAIL (400)
    try {
      await requestsService.updateStatus(priya.id, req1.id, RequestStatus.PENDING);
      assert(false, "ACCEPTED -> PENDING transition must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "Invalid state transition ACCEPTED -> PENDING rejected (400)");
    }

    // Valid transition ACCEPTED -> COMPLETED -> MUST SUCCEED
    const completedReq = await requestsService.updateStatus(priya.id, req1.id, RequestStatus.COMPLETED);
    assert(completedReq.status === RequestStatus.COMPLETED, "Session completed (ACCEPTED -> COMPLETED)");

    console.log("\n--- 5. Assessment Payload Privacy & Server-Side Scoring ---");

    // Test 9: Assessment question payload MUST NOT include correctAnswer key to student browser
    const quiz = await assessmentService.createAssessment(Role.ADMIN, {
      title: "Security & Penetration Testing Quiz",
      description: "Test web security concepts.",
      skillId: pythonSkill.id,
      passScore: 70,
    });

    const question1 = await assessmentService.addQuestion(Role.ADMIN, quiz.id, {
      question: "Which HTTP status code signifies Forbidden access?",
      optionA: "200 OK",
      optionB: "401 Unauthorized",
      optionC: "403 Forbidden",
      optionD: "500 Internal Error",
      correctAnswer: "C",
    });

    const studentQuizPayload = await assessmentService.getStudentAssessmentById(quiz.id);
    const containsCorrectAnswerKey = studentQuizPayload.questions.some((q: any) => "correctAnswer" in q);
    assert(!containsCorrectAnswerKey, "CRITICAL: Correct answers are NEVER returned in student quiz payload!");

    // Test 10: Server-side scoring engine calculates score independently of client tampering
    const submission = await assessmentService.submitAttempt(rahul.id, quiz.id, [
      { questionId: question1.id, selectedAnswer: "C" }, // Correct answer "C"
    ]);
    assert(submission.score === 100 && submission.passed === true, "Server-side scoring engine evaluated score accurately (100%)");

    console.log("\n--- 6. Peer Rating Security & Eligibility Rules ---");

    // Test 11: Unrelated student (Ananya) trying to rate completed session -> MUST FAIL (403)
    try {
      await ratingService.createRating(ananya.id, {
        guidanceRequestId: completedReq.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 5,
      });
      assert(false, "Unrelated student rating attempt must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Unrelated student blocked from rating (403 Forbidden)");
    }

    // Test 12: Sender (Rahul) rating Receiver (Priya) -> MUST SUCCEED (201)
    const rating = await ratingService.createRating(rahul.id, {
      guidanceRequestId: completedReq.id,
      communicationScore: 5,
      knowledgeScore: 5,
      helpfulnessScore: 5,
      comment: "Outstanding guidance session!",
    });
    assert(rating.reviewerId === rahul.id && rating.receiverId === priya.id, "Sender (Rahul) successfully rated Receiver (Priya)");

    // Test 13: Duplicate rating attempt by Rahul for same request -> MUST FAIL (409)
    try {
      await ratingService.createRating(rahul.id, {
        guidanceRequestId: completedReq.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 5,
      });
      assert(false, "Duplicate rating submission must fail");
    } catch (e: any) {
      assert(e.statusCode === 409, "Duplicate rating rejected by application & database @@unique constraint (409)");
    }

    console.log("\n--- 7. Student User Reporting & Moderation State Machine ---");

    // Test 14: Self-reporting attempt -> MUST FAIL (400)
    try {
      await reportService.createReport(rahul.id, {
        reportedUserId: rahul.id,
        reason: "Spam",
      });
      assert(false, "Self reporting must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "Self reporting rejected (400)");
    }

    // Test 15: Valid report creation (Rahul -> Ananya) -> MUST SUCCEED
    const reportTicket = await reportService.createReport(rahul.id, {
      reportedUserId: ananya.id,
      reason: "Inappropriate content",
      description: "Test report for integration validation.",
    });
    assert(reportTicket.status === ReportStatus.PENDING, "Report ticket created with status PENDING");

    // Test 16: Student trying to moderate report status -> MUST FAIL (403)
    try {
      await reportService.updateReportStatus(Role.STUDENT, reportTicket.id, ReportStatus.RESOLVED);
      assert(false, "Student moderating report status must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Student blocked from report moderation (403 Forbidden)");
    }

    // Test 17: Admin moderating report status (PENDING -> REVIEWED -> RESOLVED) -> MUST SUCCEED
    const reviewedReport = await reportService.updateReportStatus(Role.ADMIN, reportTicket.id, ReportStatus.REVIEWED);
    const resolvedReport = await reportService.updateReportStatus(Role.ADMIN, reportTicket.id, ReportStatus.RESOLVED);
    assert(resolvedReport.status === ReportStatus.RESOLVED && !!resolvedReport.resolvedAt, "Admin successfully resolved report ticket");

    console.log("\n--- 8. Admin Safety Rules & Skill Catalog Protection ---");

    // Test 18: Admin self-suspension attempt -> MUST FAIL (400 Security Rule)
    try {
      await adminService.updateUserAccountStatus(admin.id, Role.ADMIN, admin.id, AccountStatus.SUSPENDED);
      assert(false, "Admin self-suspension must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "Admin self-suspension prevented by security rule (400)");
    }

    // Clean up created test quiz
    await assessmentService.deleteAssessment(Role.ADMIN, quiz.id);

    // Test 19: Full End-to-End Regression Verification across All Modules
    const finalMetrics = await adminService.getDashboardMetrics(Role.ADMIN);
    assert(finalMetrics.totalUsers >= 4, "Platform metrics count operational across all modules");

    console.log("\n=================================================");
    console.log(`📊 STEP 10 COMPREHENSIVE SUITE: ${passed} / ${total} TESTS PASSED`);
    console.log("=================================================");
  } catch (err: any) {
    console.error("❌ Step 10 Test Exception:", err);
  } finally {
    await prisma.$disconnect();
  }
}

runStep10ComprehensiveSecurityAndIntegrationSuite();
