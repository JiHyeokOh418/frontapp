import { NextResponse } from "next/server";
import { NextRequest } from "next/server";

// Next 16: middleware.ts → proxy.ts (함수 이름도 proxy)
// 서버에서는 HttpOnly 쿠키를 읽을 수 있으므로 refresh_token 유무로 주소를 막는다.
// 로그인 후 어느 화면으로 갈지(의사·신청 전·승인 대기)는 '/'(app/_component/AuthRedirect)에서 정한다.
export function proxy(request: NextRequest) {
    // [가정] mock 모드는 쿠키 없이 화면을 확인하므로 막지 않는다
    if (process.env.NEXT_PUBLIC_USE_MOCK === "true") return NextResponse.next()

    const refreshToken = request.cookies.get("refresh_token")
    const { pathname } = request.nextUrl;

    // [로그인 전용 경로 차단]
    if(!refreshToken && (
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/join/info") ||
        pathname.startsWith("/join/pending")
        )
    ){
        return NextResponse.redirect(new URL("/login", request.url))
    }

    // [관리자 웹] 로그인 전에는 /admin/login 만, 로그인 후에는 /admin/login 대신 /admin
    // (관리자인지는 /admin 레이아웃의 GET /admin/me 가 판단한다. 아니면 A2)
    const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/")
    if (isAdmin && !refreshToken && pathname !== "/admin/login") {
        return NextResponse.redirect(new URL("/admin/login", request.url))
    }
    if (refreshToken && pathname === "/admin/login") {
        return NextResponse.redirect(new URL("/admin", request.url))
    }

    // [비로그인 전용 경로 차단] /join 은 D-02 주소만 (가입 2·3단계는 로그인 상태에서 본다)
    if(refreshToken && (
        pathname === "/login" ||
        pathname === "/join"
    )){
        return NextResponse.redirect(new URL("/", request.url))
    }

    return NextResponse.next()
}

// proxy 라우트 추가
export const config = {
    matcher: ["/login", "/join/:path*", "/dashboard/:path*", "/admin/:path*"]
}
