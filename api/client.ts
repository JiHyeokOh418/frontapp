// 모든 백엔드 요청의 공통 부분 (인증·동의·내 정보·의사 API가 함께 쓴다)
// 다른 api/* 파일을 import하지 않는다. 상태 저장소·화면 이동도 모른다 (재발급 실패 처리는 바깥에서 등록)
import { ApiResponseDTO } from "@/types/common/common.type"

// mock 스위치: .env 에 NEXT_PUBLIC_USE_MOCK=true 이면 api/* 함수가 mocks/* 값을 돌려준다.
// 화면·훅 코드는 이 차이를 모른다. 끄면(또는 값이 없으면) 실제 서버로 요청한다.
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true"

// mock 응답: 원본 배열을 화면이 직접 바꾸지 않도록 복사해서 돌려준다
export const mockResponse = <T>(data: T): Promise<T> => Promise.resolve(structuredClone(data))

// 로그인이 끝났다 (재발급이 401). 서버 오류·네트워크 오류로 재발급하지 못한 경우와 구분한다
export class SessionExpiredError extends Error {}

// 토큰 재발급: POST /auth/refresh (refresh_token 쿠키로 access_token 을 새로 받는다)
export const requestRefresh = async (): Promise<ApiResponseDTO> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include"
    })

    if (response.status === 401) {
        throw new SessionExpiredError("refreshApi 401")
    }
    if (!response.ok) {
        throw new Error(`refreshApi ${response.status}`)
    }
    const datas: ApiResponseDTO = await response.json()
    return datas
}

// 로그인이 끝났을 때(재발급 401) 부를 함수 (앱 시작 시 providers/ReactQueryProvider 에서 등록)
let onSessionExpired: () => void = () => {}
export const setSessionExpiredHandler = (handler: () => void) => {
    onSessionExpired = handler
}

// 진행 중인 토큰 재발급. 동시에 여러 요청이 401을 받아도 /auth/refresh 는 한 번만 부른다
let refreshing: Promise<unknown> | null = null

// 백엔드 공통 요청: 401 이면 토큰을 한 번 재발급하고 원래 요청을 한 번 다시 보낸다
// /auth/refresh 는 이 함수를 쓰지 않는다 (재발급 무한 반복 방지)
export const backendFetch = async (path: string, init: RequestInit = {}): Promise<Response> => {
    const send = () => fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}${path}`, { ...init, credentials: "include" })

    const response = await send()
    if (response.status !== 401) return response

    refreshing ??= requestRefresh().finally(() => { refreshing = null })
    try {
        await refreshing
    } catch (error) {
        // 서버 오류(500·429·네트워크)면 쿠키가 남아 있어 로그인 화면으로 보내지 않는다 (proxy 가 되돌려 무한 이동이 된다)
        if (error instanceof SessionExpiredError) onSessionExpired()
        throw error
    }
    return send()
}
