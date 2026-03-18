import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(request: NextRequest) {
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

    // Authenticated user
    const { data: { user } } = await supabase.auth.getUser()
    const url = request.nextUrl.clone()

    // 1. Proteger rotas que exigem login
    const publicPaths = ['/login', '/auth', '/api/webhooks']
    const isPublicPath = publicPaths.some(path => url.pathname.startsWith(path))

    if (!user && !isPublicPath) {
        url.pathname = '/login'
        return NextResponse.redirect(url)
    }

    // 2. Proteção exclusiva para /admin (Apenas MASTER_ADMIN)
    if (url.pathname.startsWith('/admin')) {
        const role = user?.user_metadata?.role
        if (role !== 'MASTER_ADMIN') {
            console.warn(`[🛡️ Middleware] Acesso negado a /admin para ${user?.email} (Role: ${role})`)
            url.pathname = '/agents' // Redireciona para o dashboard padrão
            return NextResponse.redirect(url)
        }
    }

    // 3. Garantir que usuários logados não entrem no /login
    if (user && isPublicPath && url.pathname === '/login') {
        url.pathname = '/agents'
        return NextResponse.redirect(url)
    }

    return supabaseResponse
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
