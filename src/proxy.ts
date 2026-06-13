import { NextResponse, type NextRequest } from 'next/server'
import { createProxyClient } from '@/lib/supabase/middleware'

// Routes that require an active session
const PROTECTED_PREFIXES = ['/dashboard', '/clientes', '/orcamentos', '/agenda', '/financeiro', '/estoque', '/configuracoes', '/os', '/pedidos-fabrica', '/pendencias']

// Routes that should redirect to /dashboard when already authenticated.
// NOTE: /nova-senha is intentionally excluded — authenticated users need it
// to complete the password-reset flow after clicking the recovery email link.
const AUTH_ROUTES = ['/login', '/recuperar-senha']

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

function isAuthRoute(pathname: string) {
  return AUTH_ROUTES.some((route) => pathname.startsWith(route))
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const response = NextResponse.next({ request })
  // Forward pathname to Server Components so they can do permission checks
  response.headers.set('x-pathname', pathname)

  const supabase = createProxyClient(request, response)
  const { data: { user } } = await supabase.auth.getUser()

  // Unauthenticated user trying to access a protected route
  if (!user && isProtected(pathname)) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Authenticated user trying to access an auth route
  if (user && isAuthRoute(pathname)) {
    const dashboardUrl = request.nextUrl.clone()
    dashboardUrl.pathname = '/dashboard'
    dashboardUrl.search = ''
    return NextResponse.redirect(dashboardUrl)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
