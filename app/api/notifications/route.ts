import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { notificationSchema } from "@/lib/validations"
import { sendReminderEmail } from "@/lib/resend"

export async function GET() {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const notifications = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  })
  return NextResponse.json(notifications)
}

export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const parsed = notificationSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  const notification = await prisma.notification.create({
    data: { ...parsed.data, userId: session.user.id },
  })

  // If email channel and scheduled for now, send immediately
  if (parsed.data.channel === "EMAIL") {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } })
    if (user?.email) {
      void sendReminderEmail({
        to: user.email,
        subject: notification.title,
        body: `<p>${notification.message || ""}</p>`,
      })
    }
  }

  return NextResponse.json(notification, { status: 201 })
}

export async function PATCH(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const { id, read } = body
  const notification = await prisma.notification.update({
    where: { id, userId: session.user.id },
    data: { read },
  })
  return NextResponse.json(notification)
}
