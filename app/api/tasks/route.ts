import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { taskSchema } from "@/lib/validations"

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
  const date = searchParams.get("date")
  const where: any = { userId: result.session.user.id }
  if (date) {
    const d = new Date(date)
    where.date = { gte: new Date(d.setHours(0, 0, 0, 0)), lt: new Date(d.setHours(23, 59, 59, 999)) }
  }
  const tasks = await prisma.dailyTask.findMany({ where, orderBy: { date: "asc" } })
  return NextResponse.json(tasks)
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
  const parsed = taskSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  try {
    const task = await prisma.dailyTask.create({ data: { ...parsed.data, userId: result.session.user.id } })
    return NextResponse.json(task, { status: 201 })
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
  const { id, ...rest } = body
  try {
    const task = await prisma.dailyTask.update({
      where: { id, userId: result.session.user.id },
      data: rest,
    })
    return NextResponse.json(task)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const result = await requireUser()
  if ("error" in result) return result.error
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  try {
    await prisma.dailyTask.delete({ where: { id, userId: result.session.user.id } })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
