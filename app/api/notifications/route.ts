import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { notificationSchema } from "@/lib/validations"
import { sendReminderEmail } from "@/lib/resend"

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
  const notifications = await prisma.notification.findMany({
    where: { userId: result.session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  })
  return NextResponse.json(notifications)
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
  const parsed = notificationSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  try {
    const notification = await prisma.notification.create({
      data: { ...parsed.data, userId: result.session.user.id },
    })

    // If email channel and scheduled for now, send immediately
    if (parsed.data.channel === "EMAIL") {
      if (result.user.email) {
        void sendReminderEmail({
          to: result.user.email,
          subject: notification.title,
          body: `<p>${notification.message || ""}</p>`,
        })
      }
    }

    return NextResponse.json(notification, { status: 201 })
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
  const { id, read } = body
  try {
    const notification = await prisma.notification.update({
      where: { id, userId: result.session.user.id },
      data: { read },
    })
    return NextResponse.json(notification)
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
    await prisma.notification.delete({ where: { id, userId: result.session.user.id } })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
