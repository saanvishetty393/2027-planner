import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { attendanceSchema } from "@/lib/validations"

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

export async function GET() {
  const result = await requireUser()
  if ("error" in result) return result.error
  const records = await prisma.attendance.findMany({
    where: { userId: result.session.user.id },
    orderBy: { subject: "asc" },
  })
  return NextResponse.json(records)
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
  const parsed = attendanceSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  const { subject, totalClasses, attendedClasses } = parsed.data
  const percentage = totalClasses === 0 ? 0 : (attendedClasses / totalClasses) * 100
  try {
    const record = await prisma.attendance.upsert({
      where: { userId_subject: { userId: result.session.user.id, subject } },
      update: { totalClasses, attendedClasses, percentage, flagged: percentage < 85 },
      create: {
        userId: result.session.user.id,
        subject,
        totalClasses,
        attendedClasses,
        percentage,
        flagged: percentage < 85,
      },
    })
    return NextResponse.json(record, { status: 201 })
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
    const record = await prisma.attendance.update({
      where: { id, userId: result.session.user.id },
      data: rest,
    })
    return NextResponse.json(record)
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
    await prisma.attendance.delete({ where: { id, userId: result.session.user.id } })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
