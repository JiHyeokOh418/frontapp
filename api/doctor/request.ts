import { refreshApi } from "@/api/auth/auth.api"
import useAuthStore from "@/stores/useAuthStore"
import { ApiResponseDTO } from "@/types/common/common.type"

// mock 스위치: .env 에 NEXT_PUBLIC_USE_MOCK=true 이면 api/doctor/* 함수가 mocks/doctor/* 값을 돌려준다.
// 화면·훅 코드는 이 차이를 모른다. 끄면(또는 값이 없으면) 실제 서버로 요청한다.
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true"

// 진행 중인 토큰 재발급. 동시에 여러 요청이 401을 받아도 /auth/refresh 는 한 번만 부른다
let refreshing: Promise<unknown> | null = null

// 재발급 실패: 저장된 로그인 정보를 지우고 /login 으로 보낸다 (이미 /login·/join 화면이면 그대로 둔다)
const handleRefreshFailure = () => {
    useAuthStore.getState().setUser(null)
    useAuthStore.getState().setIsAuthenticated(false)
    if (typeof window === "undefined") return
    const { pathname } = window.location
    if (pathname.startsWith("/login") || pathname.startsWith("/join")) return
    // 페이지를 새로 불러오므로 React Query 캐시도 함께 비워진다
    window.location.replace("/login")
}

// 백엔드 공통 요청: 401 이면 토큰을 한 번 재발급하고 원래 요청을 한 번 다시 보낸다
// /auth/refresh·/auth/logout 은 이 함수를 쓰지 않는다 (재발급 무한 반복 방지)
export const backendFetch = async (path: string, init: RequestInit = {}): Promise<Response> => {
    const send = () => fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}${path}`, { ...init, credentials: "include" })

    const response = await send()
    if (response.status !== 401) return response

    refreshing ??= refreshApi().finally(() => { refreshing = null })
    try {
        await refreshing
    } catch {
        handleRefreshFailure()
        throw new Error(`backendFetch ${path} 토큰 재발급 실패`)
    }
    return send()
}

type Query = Record<string, string | number | undefined | null>

// 의사 API 공통 요청 (기존 api/auth/auth.api.ts 형식: fetch + credentials include + ApiResponseDTO)
// 주소는 11-22 의사웹 API 명세의 가정 + backapp feat/doctor-main 라우터 기준 (main.py prefix="/doctor")
export const doctorRequest = async <T>(
    path: string,
    { method = "GET", query, body }: { method?: string; query?: Query; body?: unknown } = {}
): Promise<T> => {
    const params = new URLSearchParams()
    Object.entries(query ?? {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") params.set(key, String(value))
    })
    const search = params.size ? `?${params}` : ""

    const response = await backendFetch(`/doctor${path}${search}`, {
        method,
        headers: {
            "Content-Type": "application/json"
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    })

    if (!response.ok) {
        throw new Error(`doctorRequest ${method} ${path} ${response.status}`)
    }
    const datas: ApiResponseDTO<T> = await response.json()
    if (!datas.success) throw new Error(datas.message)
    return datas.data as T
}

// mock 응답: 원본 배열을 화면이 직접 바꾸지 않도록 복사해서 돌려준다
export const mockResponse = <T>(data: T): Promise<T> => Promise.resolve(structuredClone(data))
