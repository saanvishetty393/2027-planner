import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { taskSchema } from "@/lib/validations"

export async function GET(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const date = searchParams.get("date")
  const where: any = { userId: session.user.id }
  if (date) {
    const d = new Date(date)
    where.date = { gte: new Date(d.setHours(0, 0, 0, 0)), lt: new Date(d.setHours(23, 59, 59, 999)) }
  }
  const tasks = await prisma.dailyTask.findMany({ where, orderBy: { date: "asc" } })
  return NextResponse.json(tasks)
}

export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const parsed = taskSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  const task = await prisma.dailyTask.create({ data: { ...parsed.data, userId: session.user.id } })
  return NextResponse.json(task, { status: 201 })
}

export async function PATCH(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const { id, ...rest } = body
  const task = await prisma.dailyTask.update({
    where: { id, userId: session.user.id },
    data: rest,
  })
  return NextResponse.json(task)
}

export async function DELETE(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await prisma.dailyTask.delete({ where: { id, userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
