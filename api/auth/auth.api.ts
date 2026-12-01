import { mockResponse, USE_MOCK } from "@/api/doctor/request"
import { SocialProvider } from "@/types/auth/auth.type"
import { ApiResponseDTO } from "@/types/common/common.type"

// 소셜 로그인 시작 주소: GET /auth/{naver|kakao|google}
// fetch 가 아니라 window.location.href 로 페이지를 옮긴다.
// 백엔드가 쿠키(access_token, refresh_token)를 심고 FRONTEND_URL('/')로 돌려보낸다 → app/page.tsx 에서 분기
// [가정] mock 모드는 백엔드 없이 바로 '/' 로 보내 분기 화면을 확인한다
export const socialLoginUrl = (provider: SocialProvider): string => {
    if (USE_MOCK) return "/"
    return `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/${provider}`
}


// 토큰 재발급: POST /auth/refresh (refresh_token 쿠키로 access_token 을 새로 받는다)
export const refreshApi = async (): Promise<ApiResponseDTO> => {
    if (USE_MOCK) return mockResponse({ success: true, message: "Access Token 재발급 성공", data: null })
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include"
    })

    if(!response.ok) {
        throw new Error(`refreshApi ${response.status}`)
    }
    const datas: ApiResponseDTO = await response.json();
    return datas
}


// 로그아웃 함수
export const logoutApi = async (): Promise<ApiResponseDTO> => {
    if (USE_MOCK) return mockResponse({ success: true, message: "로그아웃 성공", data: null })
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/logout`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include"
    })

    if(!response.ok) {
        throw new Error("logoutApi fetching Error")
    }
    const datas: ApiResponseDTO = await response.json();
    return datas
}
