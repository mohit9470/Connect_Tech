import {
  PrismaClient,
  Role,
  ProficiencyLevel,
  AccountStatus,
  VerificationStatus,
  RequestStatus,
  ReportStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting Connect Tech database seed...");

  // 1. Clean existing data in dependency order
  await prisma.report.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.attemptAnswer.deleteMany();
  await prisma.assessmentAttempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.guidanceRequest.deleteMany();
  await prisma.userSkill.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.user.deleteMany();

  console.log("Cleaned old data.");

  // Hash demo password ("password123") with bcrypt
  const demoPasswordHash = await bcrypt.hash("password123", 10);

  // 2. Seed Official Skills Catalog
  const skillsData = [
    {
      name: "Python",
      category: "Programming",
      description: "Core Python syntax, data structures, algorithms, and automation scripting.",
    },
    {
      name: "Web Development",
      category: "Development",
      description: "HTML5, CSS3, JavaScript, TypeScript, React, Next.js, and API development.",
    },
    {
      name: "Machine Learning",
      category: "AI/Data",
      description: "Data analysis, scikit-learn, neural networks, model evaluation, and Python data science stack.",
    },
    {
      name: "Cybersecurity",
      category: "Security",
      description: "Network security, web security fundamentals, ethical hacking, and vulnerability analysis.",
    },
    {
      name: "UI/UX Design",
      category: "Design",
      description: "Figma wireframing, component design systems, usability testing, and visual prototyping.",
    },
    {
      name: "PostgreSQL & SQL",
      category: "Database",
      description: "Relational schema design, indexing, joins, query optimization, and Prisma ORM.",
    },
    {
      name: "Algorithms & DSA",
      category: "Programming",
      description: "Trees, graphs, dynamic programming, complexity analysis, and interview problem solving.",
    },
    {
      name: "Linux & DevOps",
      category: "Systems",
      description: "Shell scripting, Docker containers, CI/CD workflows, and server deployment.",
    },
  ];

  const createdSkills: Record<string, { id: string }> = {};
  for (const s of skillsData) {
    const skill = await prisma.skill.create({ data: s });
    createdSkills[skill.name] = skill;
  }
  console.log(`Seeded ${skillsData.length} core skills.`);

  // 3. Seed Users (Admin + Student Mentors + Student Learners)
  const adminUser = await prisma.user.create({
    data: {
      name: "ConnectTech Admin",
      email: "admin@connecttech.edu",
      passwordHash: demoPasswordHash,
      role: Role.ADMIN,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Computer Engineering",
      year: "Faculty / Admin",
      bio: "Official Connect Tech platform administrator.",
    },
  });

  const mentorRahul = await prisma.user.create({
    data: {
      name: "Rahul Sharma",
      email: "rahul@college.edu",
      passwordHash: demoPasswordHash,
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Computer Science",
      year: "3rd Year",
      bio: "Full-stack developer & Python enthusiast. Built two campus tools with Next.js and PostgreSQL—happy to help juniors debug or structure projects.",
    },
  });

  const mentorAnanya = await prisma.user.create({
    data: {
      name: "Ananya Gupta",
      email: "ananya@college.edu",
      passwordHash: demoPasswordHash,
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Information Technology",
      year: "4th Year",
      bio: "AI & ML researcher. Experienced in scikit-learn, PyTorch pipelines, and turning messy datasets into clean experiments.",
    },
  });

  const learnerPriya = await prisma.user.create({
    data: {
      name: "Priya Patel",
      email: "priya@college.edu",
      passwordHash: demoPasswordHash,
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Electronics Engineering",
      year: "2nd Year",
      bio: "Exploring Web Development and Python. Looking for peer code reviews and guidance on my first full-stack app.",
    },
  });

  const mentorKabir = await prisma.user.create({
    data: {
      name: "Kabir Verma",
      email: "kabir@college.edu",
      passwordHash: demoPasswordHash,
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Computer Science",
      year: "4th Year",
      bio: "Security club lead and CTF organizer. Can walk you through OWASP Top 10, Burp Suite basics, and Linux hardening.",
    },
  });

  const mentorMeera = await prisma.user.create({
    data: {
      name: "Meera Nair",
      email: "meera@college.edu",
      passwordHash: demoPasswordHash,
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Information Technology",
      year: "3rd Year",
      bio: "Product designer & frontend developer. Love helping peers turn rough wireframes into accessible, clean interfaces.",
    },
  });

  const mentorArjun = await prisma.user.create({
    data: {
      name: "Arjun Deshmukh",
      email: "arjun@college.edu",
      passwordHash: demoPasswordHash,
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Data Science",
      year: "4th Year",
      bio: "Competitive programmer and backend intern. Happy to pair on graph algorithms, dynamic programming, and SQL query tuning.",
    },
  });

  const learnerRohan = await prisma.user.create({
    data: {
      name: "Rohan Kulkarni",
      email: "rohan@college.edu",
      passwordHash: demoPasswordHash,
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.UNVERIFIED,
      branch: "Mechanical Engineering",
      year: "1st Year",
      bio: "Learning Python automation and Linux basics for robotics club projects.",
    },
  });

  const suspendedUser = await prisma.user.create({
    data: {
      name: "Vikram Joshi",
      email: "vikram@college.edu",
      passwordHash: demoPasswordHash,
      role: Role.STUDENT,
      accountStatus: AccountStatus.SUSPENDED,
      verificationStatus: VerificationStatus.UNVERIFIED,
      branch: "Computer Science",
      year: "2nd Year",
      bio: "Account suspended pending moderation review.",
    },
  });

  console.log("Seeded Admin and 8 Student users.");

  // 4. Seed UserSkills
  await prisma.userSkill.createMany({
    data: [
      {
        userId: mentorRahul.id,
        skillId: createdSkills["Python"].id,
        proficiencyLevel: ProficiencyLevel.EXPERT,
        canTeach: true,
      },
      {
        userId: mentorRahul.id,
        skillId: createdSkills["Web Development"].id,
        proficiencyLevel: ProficiencyLevel.ADVANCED,
        canTeach: true,
      },
      {
        userId: mentorRahul.id,
        skillId: createdSkills["PostgreSQL & SQL"].id,
        proficiencyLevel: ProficiencyLevel.INTERMEDIATE,
        canTeach: true,
      },
      {
        userId: mentorAnanya.id,
        skillId: createdSkills["Machine Learning"].id,
        proficiencyLevel: ProficiencyLevel.EXPERT,
        canTeach: true,
      },
      {
        userId: mentorAnanya.id,
        skillId: createdSkills["Python"].id,
        proficiencyLevel: ProficiencyLevel.ADVANCED,
        canTeach: true,
      },
      {
        userId: mentorAnanya.id,
        skillId: createdSkills["Cybersecurity"].id,
        proficiencyLevel: ProficiencyLevel.INTERMEDIATE,
        canTeach: false,
      },
      {
        userId: learnerPriya.id,
        skillId: createdSkills["Web Development"].id,
        proficiencyLevel: ProficiencyLevel.BEGINNER,
        canTeach: false,
      },
      {
        userId: learnerPriya.id,
        skillId: createdSkills["Python"].id,
        proficiencyLevel: ProficiencyLevel.INTERMEDIATE,
        canTeach: true,
      },
      {
        userId: mentorKabir.id,
        skillId: createdSkills["Cybersecurity"].id,
        proficiencyLevel: ProficiencyLevel.EXPERT,
        canTeach: true,
      },
      {
        userId: mentorKabir.id,
        skillId: createdSkills["Linux & DevOps"].id,
        proficiencyLevel: ProficiencyLevel.ADVANCED,
        canTeach: true,
      },
      {
        userId: mentorMeera.id,
        skillId: createdSkills["UI/UX Design"].id,
        proficiencyLevel: ProficiencyLevel.EXPERT,
        canTeach: true,
      },
      {
        userId: mentorMeera.id,
        skillId: createdSkills["Web Development"].id,
        proficiencyLevel: ProficiencyLevel.ADVANCED,
        canTeach: true,
      },
      {
        userId: mentorArjun.id,
        skillId: createdSkills["Algorithms & DSA"].id,
        proficiencyLevel: ProficiencyLevel.EXPERT,
        canTeach: true,
      },
      {
        userId: mentorArjun.id,
        skillId: createdSkills["PostgreSQL & SQL"].id,
        proficiencyLevel: ProficiencyLevel.ADVANCED,
        canTeach: true,
      },
      {
        userId: learnerRohan.id,
        skillId: createdSkills["Python"].id,
        proficiencyLevel: ProficiencyLevel.BEGINNER,
        canTeach: false,
      },
      {
        userId: learnerRohan.id,
        skillId: createdSkills["Linux & DevOps"].id,
        proficiencyLevel: ProficiencyLevel.BEGINNER,
        canTeach: false,
      },
    ],
  });

  console.log("Seeded UserSkills mapping.");

  // 5. Seed Assessments & Questions
  const pythonQuiz = await prisma.assessment.create({
    data: {
      skillId: createdSkills["Python"].id,
      title: "Python Programming Proficiency Quiz",
      description: "Evaluate your understanding of Python data structures, functions, complexity, and idiomatic patterns.",
      passScore: 70,
      questions: {
        create: [
          {
            question: "What is the output of print(type([])) in Python?",
            optionA: "<class 'list'>",
            optionB: "<class 'tuple'>",
            optionC: "<class 'dict'>",
            optionD: "<class 'set'>",
            correctAnswer: "A",
          },
          {
            question: "Which keyword is used to define a function in Python?",
            optionA: "function",
            optionB: "def",
            optionC: "fn",
            optionD: "define",
            correctAnswer: "B",
          },
          {
            question: "What is the average time complexity of looking up a key in a Python dictionary?",
            optionA: "O(n)",
            optionB: "O(log n)",
            optionC: "O(1)",
            optionD: "O(n^2)",
            correctAnswer: "C",
          },
          {
            question: "Which built-in structure guarantees unique elements and fast membership testing?",
            optionA: "list",
            optionB: "tuple",
            optionC: "set",
            optionD: "deque",
            correctAnswer: "C",
          },
        ],
      },
    },
    include: { questions: true },
  });

  const webQuiz = await prisma.assessment.create({
    data: {
      skillId: createdSkills["Web Development"].id,
      title: "Full-Stack Web Development Fundamentals",
      description: "Test your knowledge of semantic HTML5, CSS layout, async JavaScript, and Next.js App Router.",
      passScore: 70,
      questions: {
        create: [
          {
            question: "Which HTML5 element is used for the main navigation links of a document?",
            optionA: "<header>",
            optionB: "<nav>",
            optionC: "<section>",
            optionD: "<aside>",
            correctAnswer: "B",
          },
          {
            question: "In Next.js App Router, which file name defines the UI for a route segment?",
            optionA: "index.tsx",
            optionB: "route.tsx",
            optionC: "page.tsx",
            optionD: "layout.tsx",
            correctAnswer: "C",
          },
          {
            question: "Which HTTP status code indicates a resource was successfully created?",
            optionA: "200",
            optionB: "201",
            optionC: "204",
            optionD: "301",
            correctAnswer: "B",
          },
          {
            question: "Which React hook is best for memoizing a callback function passed to child components?",
            optionA: "useState",
            optionB: "useEffect",
            optionC: "useCallback",
            optionD: "useRef",
            correctAnswer: "C",
          },
        ],
      },
    },
    include: { questions: true },
  });

  const mlQuiz = await prisma.assessment.create({
    data: {
      skillId: createdSkills["Machine Learning"].id,
      title: "Machine Learning & Model Evaluation Check",
      description: "Verify your grasp of supervised learning, overfitting, cross-validation, and evaluation metrics.",
      passScore: 75,
      questions: {
        create: [
          {
            question: "Which technique helps prevent overfitting by evaluating a model on multiple data splits?",
            optionA: "One-hot encoding",
            optionB: "k-Fold cross-validation",
            optionC: "Feature scaling",
            optionD: "Label smoothing",
            correctAnswer: "B",
          },
          {
            question: "Which metric is most informative on a heavily imbalanced binary classification dataset?",
            optionA: "Raw accuracy",
            optionB: "F1-score / PR-AUC",
            optionC: "Mean squared error",
            optionD: "R-squared",
            correctAnswer: "B",
          },
          {
            question: "What does a high training score combined with a low validation score usually indicate?",
            optionA: "Underfitting",
            optionB: "Overfitting",
            optionC: "Data leakage in test set",
            optionD: "Vanishing gradients",
            correctAnswer: "B",
          },
          {
            question: "In gradient descent, what happens if the learning rate is set far too high?",
            optionA: "Training converges faster without error",
            optionB: "Updates may overshoot the minimum and diverge",
            optionC: "Model weights become immutable",
            optionD: "Batch size automatically doubles",
            correctAnswer: "B",
          },
        ],
      },
    },
    include: { questions: true },
  });

  const secQuiz = await prisma.assessment.create({
    data: {
      skillId: createdSkills["Cybersecurity"].id,
      title: "Web & Network Security Essentials",
      description: "Assess your knowledge of authentication safety, OWASP vulnerabilities, and transport security.",
      passScore: 70,
      questions: {
        create: [
          {
            question: "Which practice best protects user passwords stored in a database?",
            optionA: "Encrypting with Base64",
            optionB: "Salted adaptive hashing (bcrypt/Argon2)",
            optionC: "Storing SHA-1 without a salt",
            optionD: "Compressing with gzip",
            correctAnswer: "B",
          },
          {
            question: "Which HTTP cookie flag prevents client-side JavaScript from reading a session cookie?",
            optionA: "SameSite",
            optionB: "HttpOnly",
            optionC: "Max-Age",
            optionD: "Path",
            correctAnswer: "B",
          },
          {
            question: "What is the primary defense against SQL injection in backend queries?",
            optionA: "Client-side regex filtering",
            optionB: "Parameterized / prepared statements",
            optionC: "Hiding database error messages only",
            optionD: "Using POST instead of GET",
            correctAnswer: "B",
          },
        ],
      },
    },
    include: { questions: true },
  });

  console.log("Seeded 4 Skill Assessments & Questions.");

  // 6. Seed Completed Assessment Attempts
  await prisma.assessmentAttempt.create({
    data: {
      userId: mentorRahul.id,
      assessmentId: pythonQuiz.id,
      score: 100,
      passed: true,
      answers: {
        create: pythonQuiz.questions.map((q) => ({
          questionId: q.id,
          selectedAnswer: q.correctAnswer,
          isCorrect: true,
        })),
      },
    },
  });

  await prisma.assessmentAttempt.create({
    data: {
      userId: mentorRahul.id,
      assessmentId: webQuiz.id,
      score: 75,
      passed: true,
      answers: {
        create: webQuiz.questions.map((q, idx) => ({
          questionId: q.id,
          selectedAnswer: idx === 0 ? "A" : q.correctAnswer,
          isCorrect: idx !== 0,
        })),
      },
    },
  });

  await prisma.assessmentAttempt.create({
    data: {
      userId: mentorAnanya.id,
      assessmentId: mlQuiz.id,
      score: 100,
      passed: true,
      answers: {
        create: mlQuiz.questions.map((q) => ({
          questionId: q.id,
          selectedAnswer: q.correctAnswer,
          isCorrect: true,
        })),
      },
    },
  });

  await prisma.assessmentAttempt.create({
    data: {
      userId: learnerPriya.id,
      assessmentId: webQuiz.id,
      score: 50,
      passed: false,
      answers: {
        create: webQuiz.questions.map((q, idx) => ({
          questionId: q.id,
          selectedAnswer: idx < 2 ? q.correctAnswer : "D",
          isCorrect: idx < 2,
        })),
      },
    },
  });

  console.log("Seeded Assessment Attempts.");

  // 7. Seed Guidance Requests across all statuses
  const pendingReq = await prisma.guidanceRequest.create({
    data: {
      senderId: learnerPriya.id,
      receiverId: mentorRahul.id,
      skillId: createdSkills["Web Development"].id,
      message: "Hi Rahul! I am working on my first Next.js App Router project and need guidance on state management and API routes.",
      status: RequestStatus.PENDING,
    },
  });

  await prisma.guidanceRequest.create({
    data: {
      senderId: learnerRohan.id,
      receiverId: mentorRahul.id,
      skillId: createdSkills["Python"].id,
      message: "Hey Rahul, could you review my Python script for reading sensor logs from serial port?",
      status: RequestStatus.ACCEPTED,
    },
  });

  const completedReq1 = await prisma.guidanceRequest.create({
    data: {
      senderId: learnerPriya.id,
      receiverId: mentorRahul.id,
      skillId: createdSkills["Python"].id,
      message: "Need help understanding list comprehensions and dictionary sorting for my lab assignment.",
      status: RequestStatus.COMPLETED,
    },
  });

  const completedReq2 = await prisma.guidanceRequest.create({
    data: {
      senderId: mentorRahul.id,
      receiverId: mentorAnanya.id,
      skillId: createdSkills["Machine Learning"].id,
      message: "Hi Ananya, I want to add a simple skill recommendation classifier—can we discuss feature prep?",
      status: RequestStatus.COMPLETED,
    },
  });

  const completedReq3 = await prisma.guidanceRequest.create({
    data: {
      senderId: learnerPriya.id,
      receiverId: mentorMeera.id,
      skillId: createdSkills["UI/UX Design"].id,
      message: "Would love feedback on my Figma wireframe for the campus event app.",
      status: RequestStatus.COMPLETED,
    },
  });

  const completedReq4 = await prisma.guidanceRequest.create({
    data: {
      senderId: mentorRahul.id,
      receiverId: mentorKabir.id,
      skillId: createdSkills["Cybersecurity"].id,
      message: "Could you check my JWT session cookie setup for common pitfalls?",
      status: RequestStatus.COMPLETED,
    },
  });

  await prisma.guidanceRequest.create({
    data: {
      senderId: learnerRohan.id,
      receiverId: mentorArjun.id,
      skillId: createdSkills["Algorithms & DSA"].id,
      message: "Looking for a quick intro to BFS and DFS before next week's contest.",
      status: RequestStatus.PENDING,
    },
  });

  await prisma.guidanceRequest.create({
    data: {
      senderId: learnerPriya.id,
      receiverId: mentorArjun.id,
      skillId: createdSkills["PostgreSQL & SQL"].id,
      message: "Can we pair on indexing and foreign key constraints?",
      status: RequestStatus.REJECTED,
    },
  });

  console.log("Seeded Guidance Requests.");

  // 8. Seed Peer Ratings on Completed Requests
  await prisma.rating.createMany({
    data: [
      {
        guidanceRequestId: completedReq1.id,
        reviewerId: learnerPriya.id,
        receiverId: mentorRahul.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 5,
        comment: "Super clear explanation of dictionaries and comprehension readability. Solved my bug in 15 minutes.",
      },
      {
        guidanceRequestId: completedReq2.id,
        reviewerId: mentorRahul.id,
        receiverId: mentorAnanya.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 4,
        comment: "Great walkthrough of train/test splits and TF-IDF baselines before jumping into neural nets.",
      },
      {
        guidanceRequestId: completedReq3.id,
        reviewerId: learnerPriya.id,
        receiverId: mentorMeera.id,
        communicationScore: 5,
        knowledgeScore: 5,
        helpfulnessScore: 5,
        comment: "Meera spotted contrast and spacing issues immediately and showed me how to set up auto-layout.",
      },
      {
        guidanceRequestId: completedReq4.id,
        reviewerId: mentorRahul.id,
        receiverId: mentorKabir.id,
        communicationScore: 4,
        knowledgeScore: 5,
        helpfulnessScore: 5,
        comment: "Thorough review of HttpOnly flags and middleware redirects.",
      },
    ],
  });

  console.log("Seeded Peer Ratings.");

  // 9. Seed Sample Moderation Reports
  await prisma.report.createMany({
    data: [
      {
        reporterId: learnerPriya.id,
        reportedUserId: suspendedUser.id,
        reason: "Spam or off-topic solicitation",
        description: "Repeatedly sent off-topic promotional links in guidance request messages.",
        status: ReportStatus.RESOLVED,
        resolvedAt: new Date(),
      },
      {
        reporterId: mentorKabir.id,
        reportedUserId: learnerRohan.id,
        reason: "Unverified profile claims",
        description: "Profile bio lists unverified competition claims; please review.",
        status: ReportStatus.PENDING,
      },
    ],
  });

  // Keep references used so lint stays clean
  void adminUser;
  void pendingReq;

  console.log("Seeded Moderation Reports.");
  console.log("Connect Tech Database Seed Complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
