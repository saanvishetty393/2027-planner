import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ExerciseShell } from "./ExerciseShell"

export default async function ExercisePage() {
  const session = await getAuthSession()
  const userId = session?.user?.id

  const plans = userId
    ? await prisma.exercisePlan.findMany({
        where: { userId },
        orderBy: [{ dayOfWeek: "asc" }, { time: "asc" }],
      })
    : []

  return <ExerciseShell initialPlans={plans} />
}
