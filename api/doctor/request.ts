import { backendFetch } from "@/api/client"
import { ApiResponseDTO } from "@/types/common/common.type"

type Query = Record<string, string | number | undefined | null>

// 의사 API 공통 요청 (api/client.ts 의 backendFetch + ApiResponseDTO)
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
