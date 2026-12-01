// 내 정보 (D-03 연결된 계정·이름, 로그인 후 분기)
// 기존 api/user/user.api.ts 는 jsonplaceholder 예제라 따로 둔다
import { mockResponse, USE_MOCK } from "@/api/doctor/request"
import { me } from "@/mocks/auth/me.mock"
import { UserResponseDTO, UserUpdateDTO } from "@/types/auth/auth.type"
import { ApiResponseDTO } from "@/types/common/common.type"

// 내 정보: GET /users/me (401 = 토큰 만료 → refreshApi 후 다시 호출)
export const getMeApi = async (): Promise<UserResponseDTO> => {
    if (USE_MOCK) return mockResponse(me)
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users/me`, {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(`getMeApi ${response.status}`)
    }
    const datas: ApiResponseDTO<UserResponseDTO> = await response.json()
    return datas.data as UserResponseDTO
}

// 내 정보 수정: PUT /users/me (D-03 에서는 이름만 보낸다)
export const updateMeApi = async (body: UserUpdateDTO): Promise<UserResponseDTO> => {
    if (USE_MOCK) {
        Object.assign(me, body)
        return mockResponse(me)
    }
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/users/me`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(body)
    })

    if (!response.ok) {
        throw new Error("이름을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.")
    }
    const datas: ApiResponseDTO<UserResponseDTO> = await response.json()
    return datas.data as UserResponseDTO
}
