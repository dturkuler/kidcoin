import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/auth/login')

  const { user } = session

  if (user.role === 'parent') {
    return <ParentDashboard user={user} />
  }

  return <ChildDashboard user={user} />
}

async function ParentDashboard({ user }: { user: any }) {
  return (
    <div className="min-h-screen bg-violet-50">
      <div className="gradient-brand text-white p-4 pt-6 pb-8 rounded-b-3xl">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-white/70 text-sm">Hoş geldin 👋</p>
            <h1 className="text-xl font-bold">{user.name}</h1>
          </div>
        </div>
        <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4">
          <p className="text-white/70 text-xs">Aile Panosu</p>
          <div className="flex gap-4 mt-2">
            <div>
              <p className="text-2xl font-bold">0</p>
              <p className="text-white/70 text-xs">Bekleyen Onay</p>
            </div>
            <div>
              <p className="text-2xl font-bold">₺0</p>
              <p className="text-white/70 text-xs">Toplam Bakiye</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <Link
          href="/tasks/new"
          className="block bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
        >
          <p className="font-semibold text-gray-800">➕ Yeni Görev Oluştur</p>
          <p className="text-xs text-gray-400 mt-1">Çocuklarına yeni bir görev ver</p>
        </Link>

        <Link
          href="/family"
          className="block bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
        >
          <p className="font-semibold text-gray-800">👨‍👩‍👧‍👧 Ailem</p>
          <p className="text-xs text-gray-400 mt-1">Aile üyelerini yönet, davet kodu oluştur</p>
        </Link>
      </div>

      <BottomNav role="parent" />
    </div>
  )
}

async function ChildDashboard({ user }: { user: any }) {
  return (
    <div className="min-h-screen bg-violet-50">
      <div className="gradient-brand text-white p-4 pt-6 pb-8 rounded-b-3xl">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-white/70 text-sm">Hoş geldin 👋</p>
            <h1 className="text-xl font-bold">{user.name}</h1>
          </div>
          <div className="flex gap-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-sm flex items-center gap-1">🔥 0</span>
            <span className="bg-white/20 px-3 py-1 rounded-full text-sm">⭐ 0</span>
          </div>
        </div>
        <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 flex justify-between items-center">
          <div>
            <p className="text-white/70 text-xs">Bakiyen</p>
            <p className="text-3xl font-bold">₺0</p>
          </div>
          <Link
            href="/rewards"
            className="bg-white text-violet-600 px-4 py-2 rounded-xl font-semibold text-sm"
          >
            Harca 🎮
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 -mt-4 px-4">
        <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
          <p className="text-2xl">📋</p>
          <p className="text-xs text-gray-500">Bekleyen</p>
          <p className="text-lg font-bold text-gray-800">0</p>
        </div>
        <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
          <p className="text-2xl">🏆</p>
          <p className="text-xs text-gray-500">Bu Hafta</p>
          <p className="text-lg font-bold text-gray-800">0</p>
        </div>
        <div className="bg-white rounded-2xl p-3 shadow-sm text-center">
          <p className="text-2xl">🔥</p>
          <p className="text-xs text-gray-500">Seri</p>
          <p className="text-lg font-bold text-amber-500">0</p>
        </div>
      </div>

      <div className="p-4">
        <p className="text-gray-400 text-sm text-center mt-8">Henüz görevin yok 📭</p>
      </div>

      <BottomNav role="child" />
    </div>
  )
}

function BottomNav({ role }: { role: string }) {
  const items = role === 'parent'
    ? [{ href: '/dashboard', label: 'Pano', icon: '🏠' },
       { href: '/tasks', label: 'Görevler', icon: '📋' },
       { href: '/family', label: 'Aile', icon: '👨‍👩‍👧‍👧' },
       { href: '/rewards', label: 'Ödüller', icon: '🎁' }]
    : [{ href: '/dashboard', label: 'Pano', icon: '🏠' },
       { href: '/tasks', label: 'Görevler', icon: '📋' },
       { href: '/balance', label: 'Bakiye', icon: '🪙' },
       { href: '/rewards', label: 'Ödüller', icon: '🎁' }]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-2 flex justify-around">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="flex flex-col items-center text-gray-400"
        >
          <span className="text-xl">{item.icon}</span>
          <span className="text-xs">{item.label}</span>
        </Link>
      ))}
    </div>
  )
}
