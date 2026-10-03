import { PrismaClient, Role } from "@prisma/client";
import { assessmentService } from "../src/lib/assessments/service";
import { requestsService } from "../src/lib/requests/service";

const prisma = new PrismaClient();

async function runStep7AndRegressionTests() {
  console.log("=================================================");
  console.log("🧪 CONNECT TECH — STEP 7 & FULL REGRESSION TEST SUITE");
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
    const rahul = await prisma.user.findFirst({ where: { email: "rahul@college.edu" } }); // STUDENT
    const priya = await prisma.user.findFirst({ where: { email: "priya@college.edu" } }); // STUDENT
    const pythonSkill = await prisma.skill.findFirst({ where: { name: "Python" } });

    if (!admin || !rahul || !priya || !pythonSkill) {
      throw new Error("Missing seed users or skills for testing.");
    }

    // Ensure Admin role
    await prisma.user.update({
      where: { id: admin.id },
      data: { role: Role.ADMIN },
    });

    console.log("--- 1. Admin RBAC & Security Checks ---");

    // Test 1: Non-admin trying to create assessment -> MUST FAIL
    try {
      await assessmentService.createAssessment(Role.STUDENT, {
        title: "Unauthorized Assessment",
        description: "Test description",
        skillId: pythonSkill.id,
        passScore: 70,
      });
      assert(false, "Non-admin creating assessment must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Non-admin blocked from creating assessment (403 Forbidden)");
    }

    // Test 2: Admin creating assessment -> MUST SUCCEED
    const assessment = await assessmentService.createAssessment(Role.ADMIN, {
      title: "Advanced Python Algorithms",
      description: "Test your Python knowledge with algorithm questions.",
      skillId: pythonSkill.id,
      passScore: 70,
    });
    assert(!!assessment.id && assessment.title === "Advanced Python Algorithms", "Admin successfully created assessment");

    console.log("\n--- 2. Question Management (Admin) ---");

    // Test 3: Admin adding question -> MUST SUCCEED
    const q1 = await assessmentService.addQuestion(Role.ADMIN, assessment.id, {
      question: "What is the time complexity of looking up a key in a Python dict?",
      optionA: "O(1) average case",
      optionB: "O(N) always",
      optionC: "O(log N)",
      optionD: "O(N^2)",
      correctAnswer: "A",
    });
    assert(q1.correctAnswer === "A", "Admin successfully added Question 1 with correct answer 'A'");

    const q2 = await assessmentService.addQuestion(Role.ADMIN, assessment.id, {
      question: "Which keyword is used to define a generator function in Python?",
      optionA: "return",
      optionB: "yield",
      optionC: "export",
      optionD: "defgen",
      correctAnswer: "B",
    });
    assert(q2.correctAnswer === "B", "Admin successfully added Question 2 with correct answer 'B'");

    // Test 4: Update Question -> MUST SUCCEED
    const updatedQ1 = await assessmentService.updateQuestion(Role.ADMIN, q1.id, {
      question: "What is the average time complexity of looking up a key in a Python dict?",
      optionA: "O(1) average case",
      optionB: "O(N) always",
      optionC: "O(log N)",
      optionD: "O(N^2)",
      correctAnswer: "A",
    });
    assert(updatedQ1.question.includes("average time complexity"), "Admin successfully updated question text");

    console.log("\n--- 3. Student Assessment Discovery & Payload Privacy ---");

    // Test 5: Student fetching assessment list -> MUST SUCCEED
    const studentList = await assessmentService.getStudentAssessments();
    assert(studentList.some((a) => a.id === assessment.id), "Student can see published assessment in list");

    // Test 6: CRITICAL SECURITY REQUIREMENT - Student fetching single assessment MUST NOT include `correctAnswer`!
    const studentAssessmentView = await assessmentService.getStudentAssessmentById(assessment.id);
    assert(!!studentAssessmentView, "Student fetched assessment detail payload");
    const hasCorrectAnswerKey = studentAssessmentView?.questions.some((q: any) => "correctAnswer" in q);
    assert(!hasCorrectAnswerKey, "CRITICAL: Correct answers are NEVER returned in the API payload to the student browser!");

    console.log("\n--- 4. Server-Side Scoring Engine & Attempt Recording ---");

    // Test 7: Student submitting answers (1 Correct, 1 Incorrect) -> 50% Score
    const submission1 = await assessmentService.submitAttempt(rahul.id, assessment.id, [
      { questionId: q1.id, selectedAnswer: "A" }, // Correct
      { questionId: q2.id, selectedAnswer: "A" }, // Incorrect (Correct is B)
    ]);

    assert(submission1.score === 50, `100% Server-Side Engine calculated score: 50% (Expected: 50, Got: ${submission1.score})`);
    assert(submission1.passed === false, "Passed flag calculated correctly based on passScore (50% < 70%)");

    // Test 8: Student retaking assessment with 100% score
    const submission2 = await assessmentService.submitAttempt(rahul.id, assessment.id, [
      { questionId: q1.id, selectedAnswer: "A" }, // Correct
      { questionId: q2.id, selectedAnswer: "B" }, // Correct
    ]);

    assert(submission2.score === 100, `100% Server-Side Engine calculated score: 100% (Expected: 100, Got: ${submission2.score})`);
    assert(submission2.passed === true, "Passed flag calculated correctly (100% >= 70%)");

    // Test 9: Fetching user attempt history
    const rahulAttempts = await assessmentService.getStudentAttemptHistory(rahul.id);
    assert(rahulAttempts.length >= 2, `User attempt history saved and retrievable (${rahulAttempts.length} attempts found)`);

    console.log("\n--- 5. Admin Clean-Up / Delete Operations ---");

    // Test 10: Delete single question
    await assessmentService.deleteQuestion(Role.ADMIN, q2.id);
    const updatedView = await assessmentService.getStudentAssessmentById(assessment.id);
    assert(updatedView?.questions.length === 1, "Admin successfully deleted question (1 remaining)");

    // Test 11: Delete entire assessment
    await assessmentService.deleteAssessment(Role.ADMIN, assessment.id);
    try {
      await assessmentService.getStudentAssessmentById(assessment.id);
      assert(false, "Deleted assessment should throw 404");
    } catch (e: any) {
      assert(e.statusCode === 404, "Admin successfully deleted assessment (returns 404)");
    }

    console.log("\n--- 6. Regression Check: Guidance Request System (Step 6) ---");

    const requests = await requestsService.getUserRequests(priya.id, "sent");
    assert(Array.isArray(requests), "Step 6 Guidance Requests service intact and functioning");

    console.log("\n=================================================");
    console.log(`📊 STEP 7 & REGRESSION SUMMARY: ${passed} / ${total} TESTS PASSED`);
    console.log("=================================================");
  } catch (err: any) {
    console.error("❌ Test Exception:", err);
  } finally {
    await prisma.$disconnect();
  }
}

runStep7AndRegressionTests();
