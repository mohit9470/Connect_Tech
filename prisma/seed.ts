import { PrismaClient, Role, ProficiencyLevel, AccountStatus, VerificationStatus, RequestStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Connect Tech database seed...");

  // 1. Clean existing data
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

  console.log("🧹 Cleaned old data.");

  // 2. Seed Official Skills Catalog
  const skillsData = [
    {
      name: "Python",
      category: "Programming",
      description: "Core Python syntax, data structures, algorithms, and automation scripting.",
    },
    {
      name: "Cybersecurity",
      category: "Security",
      description: "Network security, web security fundamentals, ethical hacking, and vulnerability analysis.",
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
      name: "UI/UX Design",
      category: "Design",
      description: "Figma wireframing, component design systems, usability testing, and visual prototyping.",
    },
    {
      name: "Video Editing",
      category: "Media",
      description: "Timeline editing, color grading, motion graphics, audio mixing, and video production.",
    },
  ];

  const createdSkills: Record<string, any> = {};
  for (const s of skillsData) {
    const skill = await prisma.skill.create({ data: s });
    createdSkills[skill.name] = skill;
  }
  console.log(`✅ Seeded ${skillsData.length} core skills.`);

  // 3. Seed Users (Admin + Student Mentors + Student Learners)
  const adminUser = await prisma.user.create({
    data: {
      name: "ConnectTech Admin",
      email: "admin@connecttech.edu",
      passwordHash: "hashed_admin_password_123", // In Step 3 we use bcrypt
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
      passwordHash: "hashed_rahul_password_123",
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Computer Science",
      year: "3rd Year",
      bio: "Passionate full-stack developer & Python enthusiast. Happy to mentor juniors!",
    },
  });

  const mentorAnanya = await prisma.user.create({
    data: {
      name: "Ananya Gupta",
      email: "ananya@college.edu",
      passwordHash: "hashed_ananya_password_123",
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Information Technology",
      year: "4th Year",
      bio: "AI & ML researcher. Experienced in building machine learning models and data pipelines.",
    },
  });

  const learnerPriya = await prisma.user.create({
    data: {
      name: "Priya Patel",
      email: "priya@college.edu",
      passwordHash: "hashed_priya_password_123",
      role: Role.STUDENT,
      accountStatus: AccountStatus.ACTIVE,
      verificationStatus: VerificationStatus.VERIFIED,
      branch: "Electronics Engineering",
      year: "2nd Year",
      bio: "Exploring Web Development and Python. Eager to connect with peer mentors.",
    },
  });

  console.log("✅ Seeded Admin and 3 Student users.");

  // 4. Seed UserSkills (With Unique Constraint Enforcement)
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
    ],
  });

  console.log("✅ Seeded UserSkills mapping.");

  // 5. Seed Quizzes & Questions
  const pythonAssessment = await prisma.assessment.create({
    data: {
      skillId: createdSkills["Python"].id,
      title: "Python Programming Proficiency Quiz",
      description: "Evaluate your understanding of Python variables, data structures, functions, and OOP.",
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
            question: "What is the time complexity of looking up a key in a Python dictionary on average?",
            optionA: "O(n)",
            optionB: "O(log n)",
            optionC: "O(1)",
            optionD: "O(n^2)",
            correctAnswer: "C",
          },
        ],
      },
    },
  });

  const webAssessment = await prisma.assessment.create({
    data: {
      skillId: createdSkills["Web Development"].id,
      title: "Full-Stack Web Development Fundamentals",
      description: "Test your knowledge of HTML5, CSS Grid/Flexbox, JavaScript async/await, and Next.js.",
      passScore: 70,
      questions: {
        create: [
          {
            question: "Which HTML5 element is used for the top navigation section of a document?",
            optionA: "<header>",
            optionB: "<nav>",
            optionC: "<section>",
            optionD: "<aside>",
            correctAnswer: "B",
          },
          {
            question: "In Next.js App Router, which file name defines the main page component for a route?",
            optionA: "index.tsx",
            optionB: "route.tsx",
            optionC: "page.tsx",
            optionD: "layout.tsx",
            correctAnswer: "C",
          },
        ],
      },
    },
  });

  console.log("✅ Seeded Skill Assessments & Questions.");

  // 6. Seed Sample Guidance Request
  await prisma.guidanceRequest.create({
    data: {
      senderId: learnerPriya.id,
      receiverId: mentorRahul.id,
      skillId: createdSkills["Web Development"].id,
      message: "Hi Rahul! I am working on my first React project and need guidance on state management with Next.js App Router.",
      status: RequestStatus.PENDING,
    },
  });

  console.log("✅ Seeded sample Guidance Request.");
  console.log("🚀 Connect Tech Database Seed Complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
