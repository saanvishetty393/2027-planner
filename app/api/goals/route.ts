import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { goalSchema } from "@/lib/validations"

export async function GET() {
  let session
  try {
    session = await getAuthSession()
  } catch {
    return NextResponse.json({ error: "Session invalid. Please sign in again." }, { status: 401 })
  }
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Verify the user actually exists (session may be stale after DB resets)
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) {
    return NextResponse.json({ error: "User not found. Please sign in again." }, { status: 401 })
  }

  let goals
  try {
    goals = await prisma.goal.findMany({
      where: { userId: session.user.id },
      include: { milestones: true },
      orderBy: { createdAt: "desc" },
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
  return NextResponse.json(goals)
}

export async function POST(req: Request) {
  let session
  try {
    session = await getAuthSession()
  } catch {
    return NextResponse.json({ error: "Session invalid. Please sign in again." }, { status: 401 })
  }
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Verify the user actually exists (session may be stale after DB resets)
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) {
    return NextResponse.json({ error: "User not found. Please sign in again." }, { status: 401 })
  }

  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
  const parsed = goalSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  let goal
  try {
    goal = await prisma.goal.create({
      data: {
        ...parsed.data,
        userId: session.user.id,
        progressPercentage: 0,
      },
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
  return NextResponse.json(goal, { status: 201 })
}
