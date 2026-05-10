import { getServerSession } from 'next-auth'
import { connectDB } from '@/lib/mongodb'
import Moodboard from '@/lib/models/Moodboard'
import { NextResponse } from 'next/server'

export async function POST(req) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })

  await connectDB()
  const body = await req.json()
  const moodboard = await Moodboard.create({
    ...body,
    userId: session.user.id,
    userEmail: session.user.email
  })
  return NextResponse.json(moodboard)
}

export async function GET() {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })

  await connectDB()
  const moodboards = await Moodboard.find({ userEmail: session.user.email })
    .sort({ createdAt: -1 })
  return NextResponse.json(moodboards)
}