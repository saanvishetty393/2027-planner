import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { journalEntrySchema } from "@/lib/validations"

export async function GET() {
  let session
  try {
    session = await getAuthSession()
  } catch {
    return NextResponse.json({ error: "Session invalid. Please sign in again." }, { status: 401 })
  }
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Verify the user actually exists (session may be stale after DB resets)
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) {
    return NextResponse.json({ error: "User not found. Please sign in again." }, { status: 401 })
  }

  let entries
  try {
    entries = await prisma.journalEntry.findMany({
      where: { userId: session.user.id },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
  return NextResponse.json(entries)
}

export async function POST(req: Request) {
  let session
  try {
    session = await getAuthSession()
  } catch {
    return NextResponse.json({ error: "Session invalid. Please sign in again." }, { status: 401 })
  }
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Verify the user actually exists (session may be stale after DB resets)
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) {
    return NextResponse.json({ error: "User not found. Please sign in again." }, { status: 401 })
  }

  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
  const parsed = journalEntrySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  let entry
  try {
    entry = await prisma.journalEntry.create({
      data: {
        ...parsed.data,
        userId: session.user.id,
      },
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
  return NextResponse.json(entry, { status: 201 })
}
