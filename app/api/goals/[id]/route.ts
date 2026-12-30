import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { goalSchema } from "@/lib/validations"

export async function PATCH(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await _req.json()
  const parsed = goalSchema.partial().safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  const goal = await prisma.goal.update({
    where: { id: params.id, userId: session.user.id },
    data: parsed.data,
    include: { milestones: true },
  })
  return NextResponse.json(goal)
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  await prisma.goal.delete({ where: { id: params.id, userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
