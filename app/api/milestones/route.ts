import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { milestoneSchema } from "@/lib/validations"

async function requireUser() {
  let session
  try {
    session = await getAuthSession()
  } catch {
    return { error: NextResponse.json({ error: "Session invalid. Please sign in again." }, { status: 401 }) }
  }
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  }
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) {
    return { error: NextResponse.json({ error: "User not found. Please sign in again." }, { status: 401 }) }
  }
  return { session, user }
}

export async function GET(req: Request) {
  const result = await requireUser()
  if ("error" in result) return result.error
  const { searchParams } = new URL(req.url)
  const goalId = searchParams.get("goalId")
  const milestones = await prisma.milestone.findMany({
    where: { goal: { userId: result.session.user.id }, ...(goalId ? { goalId } : {}) },
    orderBy: { createdAt: "asc" },
  })
  return NextResponse.json(milestones)
}

export async function POST(req: Request) {
  const result = await requireUser()
  if ("error" in result) return result.error
  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
  const parsed = milestoneSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  try {
    const milestone = await prisma.milestone.create({
      data: {
        title: parsed.data.title,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
        goal: { connect: { id: parsed.data.goalId } },
      },
    })
    // Recalculate goal progress
    await recalcGoalProgress(parsed.data.goalId)
    return NextResponse.json(milestone, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  const result = await requireUser()
  if ("error" in result) return result.error
  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
  const { id, completed, ...rest } = body
  try {
    const milestone = await prisma.milestone.update({
      where: { id, goal: { userId: result.session.user.id } },
      data: { completed, ...rest },
    })
    await recalcGoalProgress(milestone.goalId)
    return NextResponse.json(milestone)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

async function recalcGoalProgress(goalId: string) {
  const milestones = await prisma.milestone.findMany({ where: { goalId } })
  const total = milestones.length
  const completed = milestones.filter((m) => m.completed).length
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100)
  await prisma.goal.update({ where: { id: goalId }, data: { progressPercentage: progress } })
}
