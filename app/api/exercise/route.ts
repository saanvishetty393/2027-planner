import { NextResponse } from "next/server"
import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { exerciseSchema } from "@/lib/validations"

export async function GET(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const dayOfWeek = searchParams.get("dayOfWeek")
  const where: any = { userId: session.user.id }
  if (dayOfWeek !== null) where.dayOfWeek = Number(dayOfWeek)
  const plans = await prisma.exercisePlan.findMany({ where, orderBy: [{ dayOfWeek: "asc" }, { time: "asc" }] })
  return NextResponse.json(plans)
}

export async function POST(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const parsed = exerciseSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
  }
  const plan = await prisma.exercisePlan.create({ data: { ...parsed.data, userId: session.user.id } })
  return NextResponse.json(plan, { status: 201 })
}

export async function PATCH(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const body = await req.json()
  const { id, ...rest } = body
  const plan = await prisma.exercisePlan.update({
    where: { id, userId: session.user.id },
    data: rest,
  })
  return NextResponse.json(plan)
}

export async function DELETE(req: Request) {
  const session = await getAuthSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await prisma.exercisePlan.delete({ where: { id, userId: session.user.id } })
  return NextResponse.json({ ok: true })
}
