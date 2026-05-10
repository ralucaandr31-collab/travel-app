import { getServerSession } from 'next-auth'
import { connectDB } from '@/lib/mongodb'
import Moodboard from '@/lib/models/Moodboard'
import { NextResponse } from 'next/server'

export async function DELETE(req, { params }) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Neautentificat' }, { status: 401 })

  const { id } = await params

  await connectDB()
  await Moodboard.deleteOne({ _id: id, userEmail: session.user.email })
  return NextResponse.json({ success: true })
}