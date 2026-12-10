// 환자 마음 일기
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { diaries } from "@/mocks/doctor/diary.mock"
import { PageResponseDTO } from "@/types/common/common.type"
import { DoctorDiaryDTO } from "@/types/doctor/diary.type"

// 일기 목록: GET /doctor/patients/{patientId}/diaries?offset=&limit= (최신 날짜순)
// 환자가 '의료진 제공'(마음 일기 내용 포함)에 동의하지 않았으면 403
export const getDiariesApi = async (
    patientId: number, { offset = 0, limit = 10 }: { offset?: number; limit?: number } = {}
): Promise<PageResponseDTO<DoctorDiaryDTO>> => {
    if (USE_MOCK) {
        return mockResponse({
            totalCount: diaries.length,
            totalPages: Math.ceil(diaries.length / limit),
            offset,
            limit,
            items: diaries.slice(offset, offset + limit),
        })
    }
    return doctorRequest<PageResponseDTO<DoctorDiaryDTO>>(`/patients/${patientId}/diaries`, { query: { offset, limit } })
}
