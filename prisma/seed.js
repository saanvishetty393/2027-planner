const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

/**
 * Seed script for 2027 Planner.
 *
 * Usage (after you sign in once and know your user ID):
 *   node prisma/seed.js <your-user-id>
 *
 * Creates:
 *  - DSA goal with 200 problem milestones
 *  - Skills goals: DevOps, System Design, Backend
 *  - Books Read goal with 12 monthly milestones (1 book/month)
 *  - Projects goal with 2 milestones (1 project every 6 months)
 *
 * Attendance subjects are intentionally left empty — add your own via the UI.
 */

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

async function main() {
  const userId = process.argv[2];

  if (!userId) {
    console.error("Usage: node prisma/seed.js <your-user-id>");
    console.error(
      "Sign in once, then find your user ID in the database (User table) or from Settings."
    );
    process.exit(1);
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    console.error(`User "${userId}" not found. Sign in with Google first.`);
    process.exit(1);
  }

  console.log(`Seeding data for user: ${user.name ?? user.email} (${userId})`);

  const now = new Date();
  const year = 2027;

  // ---------- DSA: 200 problems ----------
  const dsaGoal = await prisma.goal.create({
    data: {
      userId,
      category: "DSA",
      title: "DSA - 200 Problems",
      description: "Solve 200 Data Structures & Algorithms problems in 2027",
      targetDate: new Date(year, 11, 31),
      progressPercentage: 0,
      completed: false,
      milestones: {
        create: Array.from({ length: 200 }, (_, i) => ({
          title: `Problem ${i + 1}`,
          completed: false,
          dueDate: addMonths(now, Math.min(Math.floor(i / 20), 11)),
        })),
      },
    },
    include: { milestones: true },
  });

  // ---------- Skills: DevOps, System Design, Backend ----------
  const skills = ["DevOps", "System Design", "Backend"];
  for (const skill of skills) {
    await prisma.goal.create({
      data: {
        userId,
        category: "Skills",
        title: skill,
        description: `Master ${skill} in 2027`,
        targetDate: addMonths(now, 3),
        progressPercentage: 0,
        completed: false,
      },
    });
  }

  // ---------- Books Read: 12 books (one per month) ----------
  await prisma.goal.create({
    data: {
      userId,
      category: "Books Read",
      title: "Books Read - 12 Books in 2027",
      description: "Read one book per month (12 books total)",
      targetDate: new Date(year, 11, 31),
      progressPercentage: 0,
      completed: false,
      milestones: {
        create: Array.from({ length: 12 }, (_, i) => ({
          title: `Book ${i + 1} - ${new Date(
            year,
            i,
            1
          ).toLocaleString("default", { month: "long" })}`,
          completed: false,
          dueDate: new Date(year, i, 1),
        })),
      },
    },
  });

  // ---------- Projects: 2 projects (one every 6 months) ----------
  await prisma.goal.create({
    data: {
      userId,
      category: "Projects",
      title: "Projects - 2 Projects in 2027",
      description: "One project every 6 months",
      targetDate: new Date(year, 11, 31),
      progressPercentage: 0,
      completed: false,
      milestones: {
        create: [
          {
            title: "Project 1 (H1 2027)",
            completed: false,
            dueDate: new Date(year, 5, 30),
          },
          {
            title: "Project 2 (H2 2027)",
            completed: false,
            dueDate: new Date(year, 11, 31),
          },
        ],
      },
    },
  });

  console.log("\nSeed completed!");
  console.log(`- DSA: ${dsaGoal.milestones.length} problem milestones`);
  console.log(`- Skills: ${skills.join(", ")} goals`);
  console.log("- Books Read: 12 monthly milestones");
  console.log("- Projects: 2 milestones (one every 6 months)");
  console.log("- Attendance: empty (add your subjects via the UI)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
