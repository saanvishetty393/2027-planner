import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { GoalsShell } from "./GoalsShell"

export default async function GoalsPage() {
  const session = await getAuthSession()
  const userId = session?.user?.id

  const goals = userId
    ? await prisma.goal.findMany({
        where: { userId },
        include: { milestones: true },
        orderBy: { createdAt: "desc" },
      })
    : []

  return (
    <GoalsShell
      initialGoals={goals.map((g) => ({
        ...g,
        targetDate: g.targetDate.toISOString(),
        milestones: g.milestones.map((m) => ({
          ...m,
          dueDate: m.dueDate ? m.dueDate.toISOString() : null,
        })),
      }))}
    />
  )
}
