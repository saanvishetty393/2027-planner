import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { JournalShell } from "./JournalShell"

export default async function JournalPage() {
  const session = await getAuthSession()
  const userId = session?.user?.id

  const entries = userId
    ? await prisma.journalEntry.findMany({
        where: { userId },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      })
    : []

  return (
    <JournalShell
      initialEntries={entries.map((e) => ({
        ...e,
        date: e.date.toISOString(),
        createdAt: e.createdAt.toISOString(),
        updatedAt: e.updatedAt.toISOString(),
      }))}
    />
  )
}
