import { prisma } from "@/lib/db/prisma";

export class AssessmentServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "AssessmentServiceError";
    this.statusCode = statusCode;
  }
}

export const assessmentService = {
  // ==========================================
  // STUDENT ASSESSMENT METHODS & SECURITY
  // ==========================================

  /**
   * Retrieves available assessments for students with question counts.
   * Strips out correct answers.
   */
  async getStudentAssessments() {
    const assessments = await prisma.assessment.findMany({
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true,
            description: true,
          },
        },
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return assessments.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      passScore: a.passScore,
      skill: a.skill,
      questionCount: a._count.questions,
    }));
  },

  /**
   * Retrieves single assessment for students.
   * CRITICAL SECURITY: Strips out correctAnswer from questions payload!
   */
  async getStudentAssessmentById(assessmentId: string) {
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true,
            description: true,
          },
        },
        questions: {
          select: {
            id: true,
            question: true,
            optionA: true,
            optionB: true,
            optionC: true,
            optionD: true,
            // correctAnswer is EXPLICITLY OMITTED to prevent browser inspection!
          },
        },
      },
    });

    if (!assessment) {
      throw new AssessmentServiceError("Assessment not found.", 404);
    }

    return assessment;
  },

  /**
   * 100% SERVER-SIDE SCORING ENGINE
   * Ignores client scores/roles. Fetches correct answers from DB server-side.
   */
  async submitAttempt(
    userId: string,
    assessmentId: string,
    submittedAnswers: Array<{ questionId: string; selectedAnswer: string }>
  ) {
    if (!userId) {
      throw new AssessmentServiceError("Authentication required.", 401);
    }

    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: {
        questions: true,
      },
    });

    if (!assessment) {
      throw new AssessmentServiceError("Assessment not found.", 404);
    }

    if (assessment.questions.length === 0) {
      throw new AssessmentServiceError("This assessment does not have any questions configured yet.", 400);
    }

    // Map questions for fast lookup & cross-assessment validation
    const questionMap = new Map<string, (typeof assessment.questions)[0]>();
    assessment.questions.forEach((q) => questionMap.set(q.id, q));

    // Prevent duplicate question submissions in array
    const submittedQuestionIds = new Set<string>();
    let correctCount = 0;
    const attemptAnswersToCreate: Array<{ questionId: string; selectedAnswer: string; isCorrect: boolean }> = [];

    for (const item of submittedAnswers) {
      const { questionId, selectedAnswer } = item;

      if (submittedQuestionIds.has(questionId)) {
        throw new AssessmentServiceError("Duplicate question submission detected.", 400);
      }
      submittedQuestionIds.add(questionId);

      const dbQuestion = questionMap.get(questionId);
      if (!dbQuestion) {
        throw new AssessmentServiceError(
          `Question ${questionId} does not belong to assessment ${assessmentId}.`,
          400
        );
      }

      // Check option validity
      if (!["A", "B", "C", "D"].includes(selectedAnswer.toUpperCase())) {
        throw new AssessmentServiceError("Invalid answer option selected.", 400);
      }

      // SERVER-SIDE SCORING COMPARISON
      const isCorrect = selectedAnswer.toUpperCase() === dbQuestion.correctAnswer.toUpperCase();
      if (isCorrect) {
        correctCount++;
      }

      attemptAnswersToCreate.push({
        questionId,
        selectedAnswer: selectedAnswer.toUpperCase(),
        isCorrect,
      });
    }

    // SERVER-SIDE PERCENTAGE SCORE CALCULATION
    const totalQuestions = assessment.questions.length;
    const score = Number(((correctCount / totalQuestions) * 100).toFixed(1));
    const passed = score >= assessment.passScore;

    // Create AssessmentAttempt & AttemptAnswer in single transaction
    const attempt = await prisma.assessmentAttempt.create({
      data: {
        userId,
        assessmentId,
        score,
        passed,
        completedAt: new Date(),
        answers: {
          createMany: {
            data: attemptAnswersToCreate,
          },
        },
      },
      include: {
        assessment: {
          select: {
            title: true,
            passScore: true,
            skill: { select: { name: true } },
          },
        },
      },
    });

    return {
      attemptId: attempt.id,
      score,
      passed,
      passScore: assessment.passScore,
      totalQuestions,
      correctCount,
      completedAt: attempt.completedAt,
      title: assessment.title,
    };
  },

  /**
   * Retrieves authenticated student's attempt history.
   */
  async getStudentAttemptHistory(userId: string) {
    if (!userId) {
      throw new AssessmentServiceError("Authentication required.", 401);
    }

    const attempts = await prisma.assessmentAttempt.findMany({
      where: { userId },
      include: {
        assessment: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: { completedAt: "desc" },
    });

    return attempts;
  },

  // ==========================================
  // ADMIN ASSESSMENT ADMINISTRATION METHODS
  // ==========================================

  /**
   * Admin: Retrieves all assessments with questions for management dashboard.
   */
  async getAdminAssessments(userRole: string) {
    if (userRole !== "ADMIN") {
      throw new AssessmentServiceError("Forbidden: Admin privileges required.", 403);
    }

    const assessments = await prisma.assessment.findMany({
      include: {
        skill: true,
        questions: true,
        _count: {
          select: { attempts: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return assessments;
  },

  /**
   * Admin: Creates a new Assessment.
   */
  async createAssessment(
    userRole: string,
    data: { skillId: string; title: string; description: string; passScore: number }
  ) {
    if (userRole !== "ADMIN") {
      throw new AssessmentServiceError("Forbidden: Admin privileges required.", 403);
    }

    const skill = await prisma.skill.findUnique({ where: { id: data.skillId } });
    if (!skill) {
      throw new AssessmentServiceError("Selected skill does not exist.", 404);
    }

    const assessment = await prisma.assessment.create({
      data: {
        skillId: data.skillId,
        title: data.title,
        description: data.description,
        passScore: data.passScore || 70,
      },
      include: {
        skill: true,
        questions: true,
      },
    });

    return assessment;
  },

  /**
   * Admin: Updates an Assessment.
   */
  async updateAssessment(
    userRole: string,
    assessmentId: string,
    data: { skillId: string; title: string; description: string; passScore: number }
  ) {
    if (userRole !== "ADMIN") {
      throw new AssessmentServiceError("Forbidden: Admin privileges required.", 403);
    }

    const existing = await prisma.assessment.findUnique({ where: { id: assessmentId } });
    if (!existing) {
      throw new AssessmentServiceError("Assessment not found.", 404);
    }

    const updated = await prisma.assessment.update({
      where: { id: assessmentId },
      data: {
        skillId: data.skillId,
        title: data.title,
        description: data.description,
        passScore: data.passScore,
      },
      include: {
        skill: true,
        questions: true,
      },
    });

    return updated;
  },

  /**
   * Admin: Deletes an Assessment safely.
   */
  async deleteAssessment(userRole: string, assessmentId: string) {
    if (userRole !== "ADMIN") {
      throw new AssessmentServiceError("Forbidden: Admin privileges required.", 403);
    }

    const existing = await prisma.assessment.findUnique({ where: { id: assessmentId } });
    if (!existing) {
      throw new AssessmentServiceError("Assessment not found.", 404);
    }

    await prisma.assessment.delete({ where: { id: assessmentId } });
    return { message: "Assessment deleted successfully" };
  },

  /**
   * Admin: Adds a Question to an Assessment.
   */
  async addQuestion(
    userRole: string,
    assessmentId: string,
    data: {
      question: string;
      optionA: string;
      optionB: string;
      optionC: string;
      optionD: string;
      correctAnswer: "A" | "B" | "C" | "D";
    }
  ) {
    if (userRole !== "ADMIN") {
      throw new AssessmentServiceError("Forbidden: Admin privileges required.", 403);
    }

    const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId } });
    if (!assessment) {
      throw new AssessmentServiceError("Assessment not found.", 404);
    }

    const newQuestion = await prisma.question.create({
      data: {
        assessmentId,
        question: data.question,
        optionA: data.optionA,
        optionB: data.optionB,
        optionC: data.optionC,
        optionD: data.optionD,
        correctAnswer: data.correctAnswer.toUpperCase(),
      },
    });

    return newQuestion;
  },

  /**
   * Admin: Updates a Question.
   */
  async updateQuestion(
    userRole: string,
    questionId: string,
    data: {
      question: string;
      optionA: string;
      optionB: string;
      optionC: string;
      optionD: string;
      correctAnswer: "A" | "B" | "C" | "D";
    }
  ) {
    if (userRole !== "ADMIN") {
      throw new AssessmentServiceError("Forbidden: Admin privileges required.", 403);
    }

    const existing = await prisma.question.findUnique({ where: { id: questionId } });
    if (!existing) {
      throw new AssessmentServiceError("Question not found.", 404);
    }

    const updated = await prisma.question.update({
      where: { id: questionId },
      data: {
        question: data.question,
        optionA: data.optionA,
        optionB: data.optionB,
        optionC: data.optionC,
        optionD: data.optionD,
        correctAnswer: data.correctAnswer.toUpperCase(),
      },
    });

    return updated;
  },

  /**
   * Admin: Deletes a Question.
   */
  async deleteQuestion(userRole: string, questionId: string) {
    if (userRole !== "ADMIN") {
      throw new AssessmentServiceError("Forbidden: Admin privileges required.", 403);
    }

    const existing = await prisma.question.findUnique({ where: { id: questionId } });
    if (!existing) {
      throw new AssessmentServiceError("Question not found.", 404);
    }

    await prisma.question.delete({ where: { id: questionId } });
    return { message: "Question deleted successfully" };
  },
};
