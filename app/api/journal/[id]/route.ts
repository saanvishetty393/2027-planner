import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { journalEntrySchema } from "@/lib/validations"

export async function PATCH(
  _req: Request,
  { params }: { params: { id: string } }
) {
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
    body = await _req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
  const parsed = journalEntrySchema.partial().safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  let entry
  try {
    entry = await prisma.journalEntry.update({
      where: { id: params.id, userId: session.user.id },
      data: parsed.data,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
  return NextResponse.json(entry)
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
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

  await prisma.journalEntry.delete({ where: { id: params.id, userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
