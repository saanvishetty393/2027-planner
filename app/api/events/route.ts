import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { eventSchema } from "@/lib/validations"

export async function GET(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const start = searchParams.get("start")
  const end = searchParams.get("end")
  const where: any = { userId: session.user.id }
  if (start && end) {
    where.startDateTime = { gte: new Date(start), lte: new Date(end) }
  }
  const events = await prisma.event.findMany({ where, orderBy: { startDateTime: "asc" } })
  return NextResponse.json(events)
}

export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const parsed = eventSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  const event = await prisma.event.create({ data: { ...parsed.data, userId: session.user.id } })
  return NextResponse.json(event, { status: 201 })
}

export async function PATCH(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const { id, ...rest } = body
  const event = await prisma.event.update({
    where: { id, userId: session.user.id },
    data: rest,
  })
  return NextResponse.json(event)
}

export async function DELETE(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await prisma.event.delete({ where: { id, userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
