import Link from 'next/link'
import { signup } from './actions'

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const errorMessage = params.error && params.error !== 'true' ? decodeURIComponent(params.error) : null;
  const hasError = params.error === 'true' || !!errorMessage;

  return (
    <main className="min-h-[100dvh] bg-gradient-to-b from-sky-400 to-sky-200 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-xl flex flex-col items-center border border-white/50">
        
        <h1 className="text-3xl font-black text-slate-800 tracking-tighter mb-2">Join us</h1>
        <p className="text-slate-500 mb-6 text-center text-sm">
          Create an account to start tracking your personalized UV exposure.
        </p>

        {hasError && (
          <div className="w-full bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-200">
            {errorMessage ? `Error: ${errorMessage}` : "An error occurred during signup."}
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
              minLength={6}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              placeholder="••••••••"
            />
          </div>

          <button
            formAction={signup}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 rounded-xl transition-colors mt-2 shadow-lg shadow-sky-600/30"
          >
            Sign Up
          </button>
        </form>

        <div className="mt-6 text-sm text-slate-500">
          Already have an account?{' '}
          <Link href="/login" className="text-sky-700 font-semibold hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </main>
  )
}
