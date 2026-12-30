import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { attendanceSchema } from "@/lib/validations"

export async function GET() {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const records = await prisma.attendance.findMany({
    where: { userId: session.user.id },
    orderBy: { subject: "asc" },
  })
  return NextResponse.json(records)
}

export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const parsed = attendanceSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  const { subject, totalClasses, attendedClasses } = parsed.data
  const percentage = totalClasses === 0 ? 0 : (attendedClasses / totalClasses) * 100
  const record = await prisma.attendance.upsert({
    where: { userId_subject: { userId: session.user.id, subject } },
    update: { totalClasses, attendedClasses, percentage, flagged: percentage < 85 },
    create: {
      userId: session.user.id,
      subject,
      totalClasses,
      attendedClasses,
      percentage,
      flagged: percentage < 85,
    },
  })
  return NextResponse.json(record, { status: 201 })
}

export async function PATCH(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const { id, ...rest } = body
  const record = await prisma.attendance.update({
    where: { id, userId: session.user.id },
    data: rest,
  })
  return NextResponse.json(record)
}

export async function DELETE(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await prisma.attendance.delete({ where: { id, userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
