import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'

async function main() {
  console.log('🌱 Seeding database...')

  // Clean existing data
  await prisma.achievement.deleteMany()
  await prisma.redemption.deleteMany()
  await prisma.reward.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.task.deleteMany()
  await prisma.user.deleteMany()
  await prisma.family.deleteMany()

  // Create families
  const family1 = await prisma.family.create({
    data: {
      name: 'Yılmaz Ailesi',
      inviteCode: 'ABC123',
    },
  })

  const family2 = await prisma.family.create({
    data: {
      name: 'Demir Ailesi',
      inviteCode: 'DEF456',
    },
  })

  // Create parents
  const parentHash = await bcrypt.hash('parent123', 10)
  const parent1 = await prisma.user.create({
    data: {
      email: 'veli@kidcoin.app',
      name: 'Ali Yılmaz',
      passwordHash: parentHash,
      role: 'parent',
      familyId: family1.id,
    },
  })

  // Create children
  const childHash = await bcrypt.hash('child123', 10)
  const child1 = await prisma.user.create({
    data: {
      email: 'efe@kidcoin.app',
      name: 'Efe Yılmaz',
      passwordHash: childHash,
      role: 'child',
      familyId: family1.id,
    },
  })

  const child2 = await prisma.user.create({
    data: {
      email: 'ada@kidcoin.app',
      name: 'Ada Yılmaz',
      passwordHash: childHash,
      role: 'child',
      familyId: family1.id,
    },
  })

  // Create sample rewards
  await prisma.reward.createMany({
    data: [
      {
        title: '1 Saat Tablet',
        description: 'Tablet ile 1 saat oyun',
        cost: 30,
        emoji: '📱',
        familyId: family1.id,
      },
      {
        title: 'Pizza Gecesi',
        description: 'Cumartesi akşamı pizza sözü',
        cost: 50,
        emoji: '🍕',
        familyId: family1.id,
      },
      {
        title: 'Parka Gitmek',
        description: 'Hafta sonu park gezisi',
        cost: 20,
        emoji: '🌳',
        familyId: family1.id,
      },
    ],
  })

  // Create sample tasks
  await prisma.task.createMany({
    data: [
      {
        title: 'Odanı Topla',
        description: 'Yatağını düzelt, oyuncaklarını topla',
        rewardAmount: 10,
        isPaid: true,
        periodType: 'daily',
        status: 'pending',
        createdById: parent1.id,
        assigneeId: child1.id,
      },
      {
        title: 'Diş Fırçala',
        description: 'Sabah ve akşam dişlerini fırçala',
        rewardAmount: 5,
        isPaid: true,
        periodType: 'daily',
        status: 'pending',
        createdById: parent1.id,
        assigneeId: child1.id,
      },
      {
        title: 'Sofraya Yardım Et',
        description: 'Yemekten önce sofrayı kur, sonra topla',
        rewardAmount: 8,
        isPaid: true,
        periodType: 'daily',
        status: 'pending',
        createdById: parent1.id,
        assigneeId: child2.id,
      },
      {
        title: 'Kitaplığı Düzenle',
        description: 'Kitaplarını türüne göre düzenle',
        rewardAmount: 0,
        isPaid: false,
        periodType: 'once',
        status: 'pending',
        createdById: parent1.id,
        assigneeId: child1.id,
      },
    ],
  })

  // Create sample transaction
  await prisma.transaction.create({
    data: {
      amount: 10,
      type: 'earned',
      note: 'Odanı Topla (onaylandı)',
      userId: child1.id,
    },
  })

  console.log('✅ Seed complete!')
  console.log('📧 Ebeveyn: veli@kidcoin.app / parent123')
  console.log('📧 Çocuk: efe@kidcoin.app / child123')
  console.log('📧 Çocuk: ada@kidcoin.app / child123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
