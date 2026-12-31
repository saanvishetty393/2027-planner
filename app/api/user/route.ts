import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { userProfileSchema } from "@/lib/validations"

export async function PATCH(req: Request) {
  let session
  try {
    session = await getAuthSession()
  } catch {
    return NextResponse.json(
      { error: "Session invalid. Please sign in again." },
      { status: 401 }
    )
  }
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Verify the user actually exists (session may be stale after DB resets)
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) {
    return NextResponse.json(
      { error: "User not found. Please sign in again." },
      { status: 401 }
    )
  }

  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
  const parsed = userProfileSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: parsed.data.name ?? null,
      image: parsed.data.image || null,
    },
    select: { id: true, name: true, email: true, image: true },
  })

  return NextResponse.json(updated)
}
