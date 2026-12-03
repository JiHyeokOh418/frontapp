// 관리자 병원 관리 A6·A7 (backapp admin_api.py, prefix="/admin")
import { mockResponse, USE_MOCK } from "@/api/client"
import { AdminApiError, adminRequest } from "./request"
import { adminHospitals, hospitalDoctors } from "@/mocks/admin/admin.mock"
import { ADMIN_MOCK_TODAY } from "@/lib/admin"
import { PageResponseDTO } from "@/types/common/common.type"
import { SuspendRequestDTO, SuspensionDTO, SuspensionTargetType } from "@/types/admin/admin.type"
import {
    AdminHospitalDTO, HospitalDoctorDTO, HospitalListQuery, OwnerAssignDTO, OwnerAssignRequestDTO
} from "@/types/admin/hospital.type"

/** mock 처리 시각 (디자인 날짜 + 지금 시각) */
export const mockNow = () => `${ADMIN_MOCK_TODAY}T${new Date().toTimeString().slice(0, 8)}+09:00`

const mockPage = <T>(all: T[], offset = 0, limit = 20): PageResponseDTO<T> => ({
    totalCount: all.length,
    totalPages: Math.ceil(all.length / limit),
    offset,
    limit,
    items: all.slice(offset, offset + limit),
})

// 병원 목록: GET /admin/hospitals?q=&suspended=&offset=&limit= (병원 이름순)
export const getHospitalsApi = async ({ q, suspended, offset, limit }: HospitalListQuery): Promise<PageResponseDTO<AdminHospitalDTO>> => {
    if (USE_MOCK) {
        return mockResponse(mockPage(adminHospitals
            .filter((h) => !q || h.name.includes(q))
            .filter((h) => suspended === undefined || h.isSuspended === suspended)
            .sort((a, b) => a.name.localeCompare(b.name)), offset, limit))
    }
    return adminRequest<PageResponseDTO<AdminHospitalDTO>>("/hospitals", { query: { q, suspended, offset, limit } })
}

const findHospital = (id: number) => {
    const found = adminHospitals.find((h) => h.hospitalId === id)
    if (!found) throw new AdminApiError(404, "병원이 존재하지 않습니다.")
    return found
}

// 병원 정보: GET /admin/hospitals/{id}
// [백엔드 병합 대기] C12. 응답은 목록 1행(AdminHospitalResponseDTO)과 같다고 가정
export const getHospitalApi = async (id: number): Promise<AdminHospitalDTO> => {
    if (USE_MOCK) return mockResponse(findHospital(id))
    return adminRequest<AdminHospitalDTO>(`/hospitals/${id}`)
}

// 소속 의사 목록: GET /admin/hospitals/{id}/doctors?offset=&limit=
// [백엔드 병합 대기] C13. 항목: doctorId, name, email, specialty, isOwner, isSuspended, joinedAt
export const getHospitalDoctorsApi = async (id: number, offset = 0, limit = 100): Promise<PageResponseDTO<HospitalDoctorDTO>> => {
    if (USE_MOCK) {
        findHospital(id)
        return mockResponse(mockPage(hospitalDoctors[id] ?? [], offset, limit))
    }
    return adminRequest<PageResponseDTO<HospitalDoctorDTO>>(`/hospitals/${id}/doctors`, { query: { offset, limit } })
}

const findDoctor = (doctorId: number) => {
    const found = Object.values(hospitalDoctors).flat().find((d) => d.doctorId === doctorId)
    if (!found) throw new AdminApiError(404, "의사가 존재하지 않습니다.")
    return found
}

// mock 정지·해제: 상태가 맞지 않으면 409 (이미 정지 중 / 정지 중이 아님)
const toggleMock = (targetType: SuspensionTargetType, targetId: number, target: { isSuspended: boolean }, suspend: boolean, reason = "") => {
    if (target.isSuspended === suspend) throw new AdminApiError(409, suspend ? "이미 정지 중입니다." : "정지 중이 아닙니다.")
    target.isSuspended = suspend
    return mockResponse<SuspensionDTO>({
        suspensionId: Date.now(), targetType, targetId, reason, createdAt: mockNow(), liftedAt: suspend ? null : mockNow(),
    })
}

// 병원 정지: POST /admin/hospitals/{id}/suspend { reason }
export const suspendHospitalApi = async (id: number, body: SuspendRequestDTO): Promise<SuspensionDTO> => {
    if (USE_MOCK) return toggleMock("hospital", id, findHospital(id), true, body.reason)
    return adminRequest<SuspensionDTO>(`/hospitals/${id}/suspend`, { method: "POST", body })
}

// 병원 정지 해제: POST /admin/hospitals/{id}/resume
export const resumeHospitalApi = async (id: number): Promise<SuspensionDTO> => {
    if (USE_MOCK) return toggleMock("hospital", id, findHospital(id), false)
    return adminRequest<SuspensionDTO>(`/hospitals/${id}/resume`, { method: "POST" })
}

// 의사 정지: POST /admin/doctors/{doctorId}/suspend { reason } (doctorId = 의사 회원 id)
export const suspendDoctorApi = async (doctorId: number, body: SuspendRequestDTO): Promise<SuspensionDTO> => {
    if (USE_MOCK) return toggleMock("doctor", doctorId, findDoctor(doctorId), true, body.reason)
    return adminRequest<SuspensionDTO>(`/doctors/${doctorId}/suspend`, { method: "POST", body })
}

// 의사 정지 해제: POST /admin/doctors/{doctorId}/resume
export const resumeDoctorApi = async (doctorId: number): Promise<SuspensionDTO> => {
    if (USE_MOCK) return toggleMock("doctor", doctorId, findDoctor(doctorId), false)
    return adminRequest<SuspensionDTO>(`/doctors/${doctorId}/resume`, { method: "POST" })
}

// 오너 바꾸기: PUT /admin/hospitals/{id}/owner { doctorId }
// 그 병원 소속이 아니거나 정지된 의사 → 400, 다른 병원의 오너 → 409
export const assignOwnerApi = async (id: number, body: OwnerAssignRequestDTO): Promise<OwnerAssignDTO> => {
    if (USE_MOCK) {
        const hospital = findHospital(id)
        const doctors = hospitalDoctors[id] ?? []
        const next = doctors.find((d) => d.doctorId === body.doctorId)
        if (!next) throw new AdminApiError(400, "그 병원 소속 의사가 아닙니다.")
        if (next.isSuspended) throw new AdminApiError(400, "정지된 의사는 오너로 지정할 수 없습니다.")
        doctors.forEach((d) => { d.isOwner = d.doctorId === body.doctorId })
        Object.assign(hospital, { ownerId: next.doctorId, ownerName: next.name })
        return mockResponse({ hospitalId: id, ownerId: next.doctorId, assignedAt: mockNow() })
    }
    return adminRequest<OwnerAssignDTO>(`/hospitals/${id}/owner`, { method: "PUT", body })
}
