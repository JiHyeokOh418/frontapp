import { backendFetch } from "@/api/client"
import { ApiResponseDTO } from "@/types/common/common.type"

type Query = Record<string, string | number | undefined | null>

type Options = { method?: string; query?: Query; body?: unknown }

// 의사 API 공통 요청 (api/client.ts 의 backendFetch + ApiResponseDTO)
// 주소는 11-22 의사웹 API 명세의 가정 + backapp feat/doctor-main 라우터 기준 (main.py prefix="/doctor")
export const doctorRequest = <T>(path: string, options: Options = {}): Promise<T> =>
    backendRequest<T>(`/doctor${path}`, options)

// /doctor 가 붙지 않는 의사·환자 공용 주소 (예: /care-requests/{id}/messages)
export const backendRequest = async <T>(
    path: string,
    { method = "GET", query, body }: Options = {}
): Promise<T> => {
    const params = new URLSearchParams()
    Object.entries(query ?? {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") params.set(key, String(value))
    })
    const search = params.size ? `?${params}` : ""

    const response = await backendFetch(`${path}${search}`, {
        method,
        headers: {
            "Content-Type": "application/json"
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    })

    if (!response.ok) {
        // 서버 문구는 cause 에 담는다 (ApiResponseDTO.message 또는 FastAPI HTTPException 의 detail 문자열). 없으면 비워 둔다
        const serverMessage = await response.json().then(
            (d) => (typeof d?.message === "string" ? d.message : typeof d?.detail === "string" ? d.detail : undefined),
            () => undefined
        )
        throw new Error(`doctorRequest ${method} ${path} ${response.status}`, { cause: serverMessage }) // 끝의 상태 코드로 문구를 고른다 (lib/doctor apiErrorMessage)
    }
    const datas: ApiResponseDTO<T> = await response.json()
    if (!datas.success) throw new Error(datas.message)
    return datas.data as T
}
