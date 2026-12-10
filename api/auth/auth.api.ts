import { backendFetch, mockResponse, requestRefresh, USE_MOCK } from "@/api/client"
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


// 토큰 재발급: POST /auth/refresh (실제 요청은 api/client.ts 의 requestRefresh)
export const refreshApi = async (): Promise<ApiResponseDTO> => {
    if (USE_MOCK) return mockResponse({ success: true, message: "Access Token 재발급 성공", data: null })
    return requestRefresh()
}


// 로그아웃 함수 (access_token 이 만료됐으면 재발급한 뒤 로그아웃한다. 그냥 401 로 끝나면 쿠키가 남아 다시 로그인된다)
export const logoutApi = async (): Promise<ApiResponseDTO> => {
    if (USE_MOCK) return mockResponse({ success: true, message: "로그아웃 성공", data: null })
    const response = await backendFetch("/auth/logout", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        }
    })

    if(!response.ok) {
        throw new Error("logoutApi fetching Error")
    }
    const datas: ApiResponseDTO = await response.json();
    return datas
}
