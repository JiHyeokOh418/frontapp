import { ApiResponseDTO } from "@/types/common/common.type"

// mock 스위치: .env 에 NEXT_PUBLIC_USE_MOCK=true 이면 api/doctor/* 함수가 mocks/doctor/* 값을 돌려준다.
// 화면·훅 코드는 이 차이를 모른다. 끄면(또는 값이 없으면) 실제 서버로 요청한다.
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true"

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

    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/doctor${path}${search}`, {
        method,
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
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
