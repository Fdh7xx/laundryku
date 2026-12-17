import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
    const pathname = request.nextUrl.pathname;
    
    // Redirect root to dashboard
    if (pathname === "/") {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Protect dashboard routes
    if (pathname.startsWith("/dashboard")) {
        const authCookie = request.cookies.get("laundry_session")?.value || request.cookies.get("better-auth.session_token")?.value;
        
        // If no valid session cookie, redirect to login
        if (!authCookie) {
            return NextResponse.redirect(new URL("/login", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/"],
};

