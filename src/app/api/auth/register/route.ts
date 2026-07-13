import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role, inviteCode } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Ad, email ve şifre gerekli' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Şifre en az 6 karakter olmalı' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Bu email zaten kayıtlı' }, { status: 400 })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    if (role === 'child') {
      if (!inviteCode) {
        return NextResponse.json({ error: 'Davet kodu gerekli' }, { status: 400 })
      }

      const family = await prisma.family.findUnique({ where: { inviteCode } })
      if (!family) {
        return NextResponse.json({ error: 'Geçersiz davet kodu' }, { status: 400 })
      }

      await prisma.user.create({
        data: { name, email, passwordHash, role: 'child', familyId: family.id },
      })

      return NextResponse.json({ success: true })
    }

    // Parent: create family + user
    const family = await prisma.family.create({
      data: {
        name: `${name}'nin Ailesi`,
        inviteCode: generateInviteCode(),
      },
    })

    await prisma.user.create({
      data: { name, email, passwordHash, role: 'parent', familyId: family.id },
    })

    return NextResponse.json({ success: true, inviteCode: family.inviteCode })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Bir hata oluştu' }, { status: 500 })
  }
}

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}
