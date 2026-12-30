import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { TasksShell } from "./TasksShell"

export default async function TasksPage() {
  const session = await getAuthSession()
  const userId = session?.user?.id

  const tasks = userId
    ? await prisma.dailyTask.findMany({
        where: { userId },
        orderBy: { date: "asc" },
      })
    : []

  return (
    <TasksShell
      initialTasks={tasks.map((t) => ({
        ...t,
        date: t.date.toISOString(),
      }))}
    />
  )
}
