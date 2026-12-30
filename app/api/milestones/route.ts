import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { milestoneSchema } from "@/lib/validations"

export async function GET(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const goalId = searchParams.get("goalId")
  const milestones = await prisma.milestone.findMany({
    where: { goal: { userId: session.user.id }, ...(goalId ? { goalId } : {}) },
    orderBy: { createdAt: "asc" },
  })
  return NextResponse.json(milestones)
}

export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const parsed = milestoneSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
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
}

export async function PATCH(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const { id, completed, ...rest } = body
  const milestone = await prisma.milestone.update({
    where: { id, goal: { userId: session.user.id } },
    data: { completed, ...rest },
  })
  await recalcGoalProgress(milestone.goalId)
  return NextResponse.json(milestone)
}

async function recalcGoalProgress(goalId: string) {
  const milestones = await prisma.milestone.findMany({ where: { goalId } })
  const total = milestones.length
  const completed = milestones.filter((m) => m.completed).length
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100)
  await prisma.goal.update({ where: { id: goalId }, data: { progressPercentage: progress } })
}
