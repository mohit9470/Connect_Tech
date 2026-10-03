import { PrismaClient, Role, ProficiencyLevel, AccountStatus, VerificationStatus, RequestStatus } from "@prisma/client";
import { requestsService, RequestServiceError } from "../src/lib/requests/service";

const prisma = new PrismaClient();

async function runStep6Tests() {
  console.log("=================================================");
  console.log("🧪 CONNECT TECH — STEP 6 GUIDANCE REQUEST TEST SUITE");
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
    // Setup test users & skills
    const rahul = await prisma.user.findFirst({ where: { email: "rahul@college.edu" } });
    const priya = await prisma.user.findFirst({ where: { email: "priya@college.edu" } });
    const ananya = await prisma.user.findFirst({ where: { email: "ananya@college.edu" } });
    const webSkill = await prisma.skill.findFirst({ where: { name: "Web Development" } });
    const pythonSkill = await prisma.skill.findFirst({ where: { name: "Python" } });
    const mlSkill = await prisma.skill.findFirst({ where: { name: "Machine Learning" } });

    if (!rahul || !priya || !ananya || !webSkill || !pythonSkill || !mlSkill) {
      throw new Error("Seed data missing for testing.");
    }

    // Clean previous test requests
    await prisma.guidanceRequest.deleteMany({
      where: {
        OR: [
          { senderId: priya.id },
          { senderId: rahul.id },
          { senderId: ananya.id },
        ],
      },
    });

    console.log("--- 1. Authentication & Self Request Rules ---");

    // Test 1: Unauthenticated request creation -> MUST FAIL
    try {
      await requestsService.createRequest("", {
        receiverId: rahul.id,
        skillId: webSkill.id,
        message: "Unauthenticated request attempt",
      });
      assert(false, "Unauthenticated request creation must fail");
    } catch (e: any) {
      assert(e.statusCode === 401, "Unauthenticated user request creation rejected (401)");
    }

    // Test 2: Self request -> MUST FAIL
    try {
      await requestsService.createRequest(rahul.id, {
        receiverId: rahul.id,
        skillId: webSkill.id,
        message: "Self request attempt",
      });
      assert(false, "Self request must fail");
    } catch (e: any) {
      assert(e.statusCode === 400 && e.message.includes("yourself"), "Self request rejected (400)");
    }

    console.log("\n--- 2. Valid Receiver & Skill Rules ---");

    // Test 3: Nonexistent receiver -> MUST FAIL
    try {
      await requestsService.createRequest(priya.id, {
        receiverId: "non-existent-uuid-123",
        skillId: webSkill.id,
        message: "Invalid receiver attempt",
      });
      assert(false, "Nonexistent receiver request must fail");
    } catch (e: any) {
      assert(e.statusCode === 404, "Nonexistent receiver rejected (404)");
    }

    // Test 4: Nonexistent skill -> MUST FAIL
    try {
      await requestsService.createRequest(priya.id, {
        receiverId: rahul.id,
        skillId: "non-existent-skill-123",
        message: "Invalid skill attempt",
      });
      assert(false, "Nonexistent skill request must fail");
    } catch (e: any) {
      assert(e.statusCode === 404, "Nonexistent skill rejected (404)");
    }

    // Test 5: Mentor not offering guidance for skill -> MUST FAIL
    try {
      await requestsService.createRequest(rahul.id, {
        receiverId: priya.id, // Priya does not have canTeach = true
        skillId: webSkill.id,
        message: "Requesting learner to teach attempt",
      });
      assert(false, "Requesting mentor not offering guidance must fail");
    } catch (e: any) {
      assert(e.statusCode === 400 && e.message.includes("not currently offering guidance"), "Respects canTeach requirement (400)");
    }

    console.log("\n--- 3. Valid Request Creation & Duplicate Prevention ---");

    // Test 6: Valid Guidance Request Creation -> MUST SUCCEED
    const validReq = await requestsService.createRequest(priya.id, {
      receiverId: rahul.id,
      skillId: webSkill.id,
      message: "Hi Rahul! Could you help me learn Next.js App Router basics?",
    });
    assert(validReq.status === RequestStatus.PENDING, "Valid guidance request created with status PENDING");

    // Test 7: Duplicate Pending Request -> MUST FAIL
    try {
      await requestsService.createRequest(priya.id, {
        receiverId: rahul.id,
        skillId: webSkill.id,
        message: "Second pending request for same skill",
      });
      assert(false, "Duplicate pending request must fail");
    } catch (e: any) {
      assert(e.statusCode === 409 && e.message.includes("already have a pending guidance request"), "Duplicate PENDING request rejected (409 Conflict)");
    }

    console.log("\n--- 4. Receiver Actions & Authorization ---");

    // Test 8: Sender attempting to ACCEPT their own outgoing request -> MUST FAIL
    try {
      await requestsService.updateStatus(priya.id, validReq.id, RequestStatus.ACCEPTED);
      assert(false, "Sender accepting own outgoing request must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Sender blocked from accepting own outgoing request (403 Forbidden)");
    }

    // Test 9: Unrelated third student attempting to ACCEPT -> MUST FAIL
    try {
      await requestsService.updateStatus(ananya.id, validReq.id, RequestStatus.ACCEPTED);
      assert(false, "Unrelated student modifying request must fail");
    } catch (e: any) {
      assert(e.statusCode === 403, "Unrelated student blocked from modifying request (403 Forbidden)");
    }

    // Test 10: Receiver ACCEPTING PENDING request -> MUST SUCCEED
    const acceptedReq = await requestsService.updateStatus(rahul.id, validReq.id, RequestStatus.ACCEPTED);
    assert(acceptedReq.status === RequestStatus.ACCEPTED, "Receiver successfully ACCEPTED pending request (PENDING -> ACCEPTED)");

    console.log("\n--- 5. State Machine Transition Integrity ---");

    // Test 11: Invalid Transition: ACCEPTED -> PENDING -> MUST FAIL
    try {
      await requestsService.updateStatus(rahul.id, validReq.id, RequestStatus.PENDING);
      assert(false, "ACCEPTED -> PENDING transition must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "ACCEPTED -> PENDING transition rejected (400)");
    }

    // Test 12: Invalid Transition: ACCEPTED -> REJECTED -> MUST FAIL
    try {
      await requestsService.updateStatus(rahul.id, validReq.id, RequestStatus.REJECTED);
      assert(false, "ACCEPTED -> REJECTED transition must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "ACCEPTED -> REJECTED transition rejected (400)");
    }

    // Test 13: Valid Transition: ACCEPTED -> COMPLETED -> MUST SUCCEED
    const completedReq = await requestsService.updateStatus(rahul.id, validReq.id, RequestStatus.COMPLETED);
    assert(completedReq.status === RequestStatus.COMPLETED, "Participant successfully completed session (ACCEPTED -> COMPLETED)");

    // Test 14: Invalid Transition: COMPLETED -> ACCEPTED -> MUST FAIL
    try {
      await requestsService.updateStatus(rahul.id, validReq.id, RequestStatus.ACCEPTED);
      assert(false, "COMPLETED -> ACCEPTED transition must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "COMPLETED -> ACCEPTED transition rejected (400)");
    }

    // Test 15: Invalid Transition: COMPLETED -> REJECTED -> MUST FAIL
    try {
      await requestsService.updateStatus(rahul.id, validReq.id, RequestStatus.REJECTED);
      assert(false, "COMPLETED -> REJECTED transition must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "COMPLETED -> REJECTED transition rejected (400)");
    }

    // Test 16: Test PENDING -> REJECTED workflow
    const req2 = await requestsService.createRequest(priya.id, {
      receiverId: ananya.id,
      skillId: mlSkill.id,
      message: "Hi Ananya! Could you guide me on machine learning models?",
    });
    assert(req2.status === RequestStatus.PENDING, "Second guidance request created for ML skill");

    const rejectedReq = await requestsService.updateStatus(ananya.id, req2.id, RequestStatus.REJECTED);
    assert(rejectedReq.status === RequestStatus.REJECTED, "Receiver successfully REJECTED pending request (PENDING -> REJECTED)");

    // Test 17: Invalid Transition: REJECTED -> ACCEPTED -> MUST FAIL
    try {
      await requestsService.updateStatus(ananya.id, req2.id, RequestStatus.ACCEPTED);
      assert(false, "REJECTED -> ACCEPTED transition must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "REJECTED -> ACCEPTED transition rejected (400)");
    }

    // Test 18: Invalid Transition: REJECTED -> COMPLETED -> MUST FAIL
    try {
      await requestsService.updateStatus(ananya.id, req2.id, RequestStatus.COMPLETED);
      assert(false, "REJECTED -> COMPLETED transition must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "REJECTED -> COMPLETED transition rejected (400)");
    }

    console.log("\n--- 6. User Request List Isolation & Ownership ---");

    // Test 19: Fetch Priya's sent requests -> Contains valid requests
    const priyaSent = await requestsService.getUserRequests(priya.id, "sent");
    assert(priyaSent.length >= 2, `Priya sent requests list contains sent requests (${priyaSent.length})`);

    // Test 20: Fetch Rahul's received requests -> Contains Priya's request
    const rahulReceived = await requestsService.getUserRequests(rahul.id, "received");
    assert(
      rahulReceived.some((r) => r.id === validReq.id),
      "Rahul received requests list contains Priya's guidance request"
    );

    console.log("\n=================================================");
    console.log(`📊 STEP 6 TEST SUITE SUMMARY: ${passed} / ${total} TESTS PASSED`);
    console.log("=================================================");
  } catch (err: any) {
    console.error("❌ Step 6 Test Exception:", err);
  } finally {
    await prisma.$disconnect();
  }
}

runStep6Tests();
