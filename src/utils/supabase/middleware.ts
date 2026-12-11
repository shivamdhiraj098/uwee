import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  const obCookie = request.cookies.get('ob_completed')?.value;

  if (
    !user &&
    !pathname.startsWith('/login') &&
    !pathname.startsWith('/auth') &&
    pathname !== '/signup'
  ) {
    if (obCookie) {
      supabaseResponse.cookies.delete('ob_completed')
    }
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Also clear if they are exactly on login/signup and not logged in
  if (!user && (pathname === '/login' || pathname === '/signup')) {
    if (obCookie) {
      supabaseResponse.cookies.delete('ob_completed')
    }
  }

  // If user is authenticated, check if they have completed onboarding
  if (user && !pathname.startsWith('/onboarding') && pathname !== '/logout' && !pathname.startsWith('/auth')) {
    if (obCookie !== 'true') {
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_completed')
        .eq('id', user.id)
        .single()

      if (!profile?.onboarding_completed) {
        const url = request.nextUrl.clone()
        url.pathname = '/onboarding'
        return NextResponse.redirect(url)
      } else {
        supabaseResponse.cookies.set('ob_completed', 'true', { maxAge: 60 * 60 * 24 * 365, path: '/' })
      }
    }
  }

  // If user is on login/signup and has completed onboarding, redirect to home
  if (user && (pathname === '/login' || pathname === '/signup')) {
    if (obCookie === 'true') {
      const url = request.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    } else {
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_completed')
        .eq('id', user.id)
        .single()
        
      if (profile?.onboarding_completed) {
        supabaseResponse.cookies.set('ob_completed', 'true', { maxAge: 60 * 60 * 24 * 365, path: '/' })
        const url = request.nextUrl.clone()
        url.pathname = '/'
        return NextResponse.redirect(url)
      } else {
        const url = request.nextUrl.clone()
        url.pathname = '/onboarding'
        return NextResponse.redirect(url)
      }
    }
  }

  return supabaseResponse
}
