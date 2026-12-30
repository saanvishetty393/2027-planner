import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NotificationsShell } from "./NotificationsShell"

export default async function NotificationsPage() {
  const session = await getAuthSession()
  const userId = session?.user?.id

  const notifications = userId
    ? await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50,
      })
    : []

  return (
    <NotificationsShell
      initialNotifications={notifications.map((n) => ({
        ...n,
        scheduledFor: n.scheduledFor.toISOString(),
      }))}
    />
  )
}
