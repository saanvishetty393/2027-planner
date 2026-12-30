import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AttendanceShell } from "./AttendanceShell"

export default async function AttendancePage() {
  const session = await getAuthSession()
  const userId = session?.user?.id

  const records = userId
    ? await prisma.attendance.findMany({
        where: { userId },
        orderBy: { subject: "asc" },
      })
    : []

  return <AttendanceShell initialRecords={records} />
}
