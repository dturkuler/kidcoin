"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'parent' | 'child'>('parent')
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role, inviteCode: role === 'child' ? inviteCode : undefined }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      toast.error(data.error || 'Bir hata oluştu')
      return
    }

    toast.success('Kayıt başarılı! Giriş yapabilirsin.')
    router.push('/auth/login')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-violet-600">Kidcoin</h1>
          <p className="text-gray-500 mt-2">Hesap oluştur</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <div>
            <label className="text-xs text-gray-400 font-medium uppercase tracking-wide">Adın</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              placeholder="Adın Soyadın"
              required
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 font-medium uppercase tracking-wide">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              placeholder="ornek@email.com"
              required
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 font-medium uppercase tracking-wide">Şifre</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              placeholder="•••••••• (min 6 karakter)"
              minLength={6}
              required
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-2 block">Rolün</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('parent')}
                className={`py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                  role === 'parent'
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-gray-50 text-gray-600 border-gray-200'
                }`}
              >
                Ebeveyn
              </button>
              <button
                type="button"
                onClick={() => setRole('child')}
                className={`py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                  role === 'child'
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-gray-50 text-gray-600 border-gray-200'
                }`}
              >
                Çocuk
              </button>
            </div>
          </div>

          {role === 'child' && (
            <div>
              <label className="text-xs text-gray-400 font-medium uppercase tracking-wide">Davet Kodu</label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-center tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                placeholder="ABC123"
                maxLength={6}
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-violet-600 text-white rounded-xl font-medium text-sm hover:bg-violet-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Kaydediliyor...' : 'Kaydol'}
          </button>

          <p className="text-center text-xs text-gray-400">
            Zaten hesabın var mı?{' '}
            <a href="/auth/login" className="text-violet-600 font-medium">Giriş Yap</a>
          </p>
        </form>
      </div>
    </div>
  )
}
