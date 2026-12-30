import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CalendarShell } from "./CalendarShell"

export default async function CalendarPage() {
  const session = await getAuthSession()
  const userId = session?.user?.id

  const focusDate = new Date()
  // Load a window around the current month so the initial render already has data
  const start = new Date(focusDate)
  start.setDate(1)
  start.setMonth(start.getMonth() - 1)
  const end = new Date(focusDate)
  end.setMonth(end.getMonth() + 2)

  const events = userId
    ? await prisma.event.findMany({
        where: {
          userId,
          startDateTime: { gte: start, lte: end },
        },
        orderBy: { startDateTime: "asc" },
      })
    : []

  return (
    <CalendarShell
      initialEvents={events.map((e) => ({
        ...e,
        startDateTime: e.startDateTime.toISOString(),
        endDateTime: e.endDateTime.toISOString(),
      }))}
      initialFocusDate={focusDate.toISOString()}
    />
  )
}
