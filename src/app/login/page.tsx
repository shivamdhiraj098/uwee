import Link from 'next/link'
import { login } from './actions'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const hasError = params.error === 'true';

  return (
    <main className="min-h-[100dvh] bg-gradient-to-b from-sky-300 to-sky-100 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-xl flex flex-col items-center border border-white/50">
        
        <div className="w-16 h-16 bg-yellow-300 rounded-full shadow-[0_0_30px_rgba(253,224,71,0.8)] mb-6"></div>
        
        <h1 className="text-3xl font-black text-slate-800 tracking-tighter mb-2">Welcome back</h1>
        <p className="text-slate-500 mb-6 text-center text-sm">
          Log in to continue your personalized UV experience.
        </p>

        {hasError && (
          <div className="w-full bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-200">
            Invalid email or password.
          </div>
        )}

        <form className="w-full space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              placeholder="••••••••"
            />
          </div>

          <button
            formAction={login}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-xl transition-colors mt-2"
          >
            Log In
          </button>
        </form>

        <div className="mt-6 text-sm text-slate-500">
          Don't have an account?{' '}
          <Link href="/signup" className="text-sky-600 font-semibold hover:underline">
            Sign up
          </Link>
        </div>
      </div>
    </main>
  )
}
