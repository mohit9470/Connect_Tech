import { PrismaClient, RequestStatus, Role } from "@prisma/client";
import { ratingService, RatingServiceError } from "../src/lib/ratings/service";
import { requestsService } from "../src/lib/requests/service";
import { assessmentService } from "../src/lib/assessments/service";

const prisma = new PrismaClient();

async function runStep8AndFullRegressionTests() {
  console.log("=================================================");
  console.log("🧪 CONNECT TECH — STEP 8 & FULL REGRESSION TEST SUITE");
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
    const rahul = await prisma.user.findFirst({ where: { email: "rahul@college.edu" } }); // Student A
    const priya = await prisma.user.findFirst({ where: { email: "priya@college.edu" } }); // Student B
    const ananya = await prisma.user.findFirst({ where: { email: "ananya@college.edu" } }); // Student C
    const webSkill = await prisma.skill.findFirst({ where: { name: "Web Development" } });
    const mlSkill = await prisma.skill.findFirst({ where: { name: "Machine Learning" } });

    if (!rahul || !priya || !ananya || !webSkill || !mlSkill) {
      throw new Error("Missing required seed data for testing.");
    }

    // Ensure Ananya has canTeach = true for ML skill
    await prisma.userSkill.upsert({
      where: {
        userId_skillId: {
          userId: ananya.id,
          skillId: mlSkill.id,
        },
      },
      update: { canTeach: true },
      create: {
        userId: ananya.id,
        skillId: mlSkill.id,
        proficiencyLevel: "EXPERT",
        canTeach: true,
      },
    });

    // Clean up previous test ratings and guidance requests for test users
    await prisma.rating.deleteMany({
      where: {
        OR: [
          { reviewerId: rahul.id },
          { reviewerId: priya.id },
          { reviewerId: ananya.id },
          { receiverId: rahul.id },
          { receiverId: priya.id },
          { receiverId: ananya.id },
        ],
      },
    });

    await prisma.guidanceRequest.deleteMany({
      where: {
        OR: [
          { senderId: rahul.id },
          { senderId: priya.id },
          { senderId: ananya.id },
        ],
      },
    });

    console.log("--- 1. Authentication & Status Eligibility ---");

    // Create a PENDING guidance request (Priya -> Rahul)
    const pendingReq = await requestsService.createRequest(priya.id, {
      receiverId: rahul.id,
      skillId: webSkill.id,
      message: "Hi Rahul, can you guide me in Web Dev?",
    });

    // Test 1: Logged-out user trying to rate -> MUST FAIL (401)
    try {
      await ratingService.createRating("", {
        guidanceRequestId: pendingReq.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 5,
      });
      assert(false, "Unauthenticated rating attempt must fail");
    } catch (e: any) {
      assert(e.statusCode === 401, "Unauthenticated user blocked from rating (401)");
    }

    // Test 2: Rating PENDING request -> MUST FAIL (400)
    try {
      await ratingService.createRating(priya.id, {
        guidanceRequestId: pendingReq.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 5,
      });
      assert(false, "Rating PENDING request must fail");
    } catch (e: any) {
      assert(
        e.statusCode === 400 && e.message.includes("completed"),
        "Rating PENDING request rejected (400)"
      );
    }

    // Accept request (PENDING -> ACCEPTED)
    const acceptedReq = await requestsService.updateStatus(rahul.id, pendingReq.id, RequestStatus.ACCEPTED);

    // Test 3: Rating ACCEPTED request -> MUST FAIL (400)
    try {
      await ratingService.createRating(priya.id, {
        guidanceRequestId: acceptedReq.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 5,
      });
      assert(false, "Rating ACCEPTED request must fail");
    } catch (e: any) {
      assert(
        e.statusCode === 400 && e.message.includes("completed"),
        "Rating ACCEPTED request rejected (400)"
      );
    }

    // Mark as COMPLETED (ACCEPTED -> COMPLETED)
    const completedReq = await requestsService.updateStatus(rahul.id, acceptedReq.id, RequestStatus.COMPLETED);

    console.log("\n--- 2. Participant Authorization & Self-Rating Security ---");

    // Test 4: Unrelated student (Ananya) trying to rate completed request -> MUST FAIL (403)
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

    console.log("\n--- 3. Valid Peer Rating Submission & Storage ---");

    // Test 5: Sender (Priya) rating Receiver (Rahul) -> MUST SUCCEED (201)
    const rating1 = await ratingService.createRating(priya.id, {
      guidanceRequestId: completedReq.id,
      communicationScore: 5,
      knowledgeScore: 4,
      helpfulnessScore: 5,
      comment: "Rahul was incredibly patient and explained Next.js concepts clearly!",
    });
    assert(
      rating1.reviewerId === priya.id && rating1.receiverId === rahul.id,
      "Sender (Priya) successfully rated Receiver (Rahul)"
    );

    // Test 6: Receiver (Rahul) rating Sender (Priya) -> MUST SUCCEED (201)
    const rating2 = await ratingService.createRating(rahul.id, {
      guidanceRequestId: completedReq.id,
      communicationScore: 4,
      knowledgeScore: 5,
      helpfulnessScore: 5,
      comment: "Priya asked great questions and came well prepared!",
    });
    assert(
      rating2.reviewerId === rahul.id && rating2.receiverId === priya.id,
      "Receiver (Rahul) successfully rated Sender (Priya)"
    );

    console.log("\n--- 4. Duplicate Rating Prevention ---");

    // Test 7: Duplicate rating attempt by Priya for same request -> MUST FAIL (409)
    try {
      await ratingService.createRating(priya.id, {
        guidanceRequestId: completedReq.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 5,
      });
      assert(false, "Duplicate rating submission must fail");
    } catch (e: any) {
      assert(
        e.statusCode === 409 && e.message.includes("already submitted feedback"),
        "Duplicate rating rejected by app logic & @@unique database constraint (409 Conflict)"
      );
    }

    console.log("\n--- 5. Validation Rules ---");

    // Create a 2nd COMPLETED request (Rahul -> Ananya for ML skill)
    const req2 = await requestsService.createRequest(rahul.id, {
      receiverId: ananya.id,
      skillId: mlSkill.id,
      message: "Can you help me with Machine Learning models?",
    });
    await requestsService.updateStatus(ananya.id, req2.id, RequestStatus.ACCEPTED);
    const completedReq2 = await requestsService.updateStatus(ananya.id, req2.id, RequestStatus.COMPLETED);

    // Test 8: Score out of range (< 1) -> MUST FAIL (400)
    try {
      await ratingService.createRating(rahul.id, {
        guidanceRequestId: completedReq2.id,
        communicationScore: 0,
        knowledgeScore: 5,
        helpfulnessScore: 5,
      });
      assert(false, "Score < 1 must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "Score < 1 rejected (400)");
    }

    // Test 9: Score out of range (> 5) -> MUST FAIL (400)
    try {
      await ratingService.createRating(rahul.id, {
        guidanceRequestId: completedReq2.id,
        communicationScore: 6,
        knowledgeScore: 5,
        helpfulnessScore: 5,
      });
      assert(false, "Score > 5 must fail");
    } catch (e: any) {
      assert(e.statusCode === 400, "Score > 5 rejected (400)");
    }

    console.log("\n--- 6. Profile Rating Aggregate Metrics ---");

    // Add a valid 2nd rating for Rahul (Rahul -> Ananya) to test aggregate averages
    const rating3 = await ratingService.createRating(rahul.id, {
      guidanceRequestId: completedReq2.id,
      communicationScore: 5,
      knowledgeScore: 5,
      helpfulnessScore: 5,
      comment: "Great ML session!",
    });
    assert(!!rating3.id, "Second rating created successfully");

    const rahulSummary = await ratingService.getUserRatingSummary(rahul.id);
    assert(rahulSummary.totalRatings === 1, "Rahul total ratings count calculated accurately (1 review)");
    assert(rahulSummary.overallAverage === 4.7, `Rahul overall average calculated correctly (Expected: 4.7, Got: ${rahulSummary.overallAverage})`);
    assert(rahulSummary.communicationAverage === 5, `Rahul communication average calculated correctly (5)`);

    console.log("\n--- 7. Full Regression Check (Steps 1–7) ---");

    // Regression Test: Step 6 Requests Service check
    const priyaRequests = await requestsService.getUserRequests(priya.id, "sent");
    assert(priyaRequests.length > 0, "Step 6 Guidance Requests service operational");
    assert("hasRated" in priyaRequests[0], "Guidance Requests API provides hasRated eligibility flag");

    // Regression Test: Step 7 Assessment Service check
    const studentAssessments = await assessmentService.getStudentAssessments();
    assert(Array.isArray(studentAssessments), "Step 7 Assessment service operational");

    console.log("\n=================================================");
    console.log(`📊 STEP 8 & REGRESSION SUMMARY: ${passed} / ${total} TESTS PASSED`);
    console.log("=================================================");
  } catch (err: any) {
    console.error("❌ Test Exception:", err);
  } finally {
    await prisma.$disconnect();
  }
}

runStep8AndFullRegressionTests();
