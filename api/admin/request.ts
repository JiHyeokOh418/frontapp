import { backendFetch } from "@/api/client"
import { ApiResponseDTO } from "@/types/common/common.type"

type Query = Record<string, string | number | boolean | undefined | null>

// 관리자 API 실패: 화면이 상태 코드로 문구를 고른다 (403 권한 없음, 404 없음, 409 상태 충돌 …)
// status 0 = 서버 응답 없음(네트워크 오류) 또는 mock 오류
export class AdminApiError extends Error {
    constructor(public status: number, message: string) {
        super(message)
        this.name = "AdminApiError"
    }
}

// 관리자 API 공통 요청 (doctorRequest 와 같은 방식, 주소 앞에 /admin)
// 401 이면 backendFetch 가 토큰을 재발급하고 다시 보낸다. 재발급 실패면 onSessionExpired → /admin/login
export const adminRequest = async <T>(
    path: string,
    { method = "GET", query, body }: { method?: string; query?: Query; body?: unknown } = {}
): Promise<T> => {
    const params = new URLSearchParams()
    Object.entries(query ?? {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") params.set(key, String(value))
    })
    const search = params.size ? `?${params}` : ""

    const response = await backendFetch(`/admin${path}${search}`, {
        method,
        headers: {
            "Content-Type": "application/json"
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    })

    if (!response.ok) {
        throw new AdminApiError(response.status, `adminRequest ${method} ${path} ${response.status}`)
    }
    const datas: ApiResponseDTO<T> = await response.json()
    if (!datas.success) throw new AdminApiError(response.status, datas.message)
    return datas.data as T
}
