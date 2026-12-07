// 병원 관리 (오너 의사 전용). backapp hospital_owner_api.py
// 오너가 아니면 모든 주소가 403 "병원 오너만 사용할 수 있습니다."
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { hospitalMembers, hospitalVerifications } from "@/mocks/doctor/hospital.mock"
import { PageResponseDTO } from "@/types/common/common.type"
import { VerificationDTO, VerificationStatus } from "@/types/doctor/verification.type"
import { HospitalMemberDTO, HospitalVerificationDetailDTO } from "@/types/doctor/hospital.type"

const page = <T>(items: T[], offset: number, limit: number): PageResponseDTO<T> => ({
    totalCount: items.length, totalPages: Math.ceil(items.length / limit), offset, limit,
    items: items.slice(offset, offset + limit),
})

// 승인 신청 목록: GET /doctor/hospital/verifications?status=&offset=&limit=
export const getHospitalVerificationsApi = async (
    status: VerificationStatus = "pending", offset = 0, limit = 20
): Promise<PageResponseDTO<VerificationDTO>> => {
    if (USE_MOCK) return mockResponse(page(hospitalVerifications.filter((v) => v.status === status), offset, limit))
    return doctorRequest<PageResponseDTO<VerificationDTO>>("/hospital/verifications", { query: { status, offset, limit } })
}

const findMock = (verificationId: number) => {
    const found = hospitalVerifications.find((v) => v.id === verificationId)
    if (!found) throw new Error("doctorRequest GET /hospital/verifications 404")
    return found
}

// 승인 신청 상세: GET /doctor/hospital/verifications/{id}
export const getHospitalVerificationApi = async (verificationId: number): Promise<HospitalVerificationDetailDTO> => {
    if (USE_MOCK) {
        const verification = findMock(verificationId)
        return mockResponse({
            verification,
            licenseFileViewUrl: verification.licenseFileUrl ? "about:blank" : null,   // mock: 실제 파일 없음 (새 창만 열림)
            employmentFileViewUrl: null,
        })
    }
    return doctorRequest<HospitalVerificationDetailDTO>(`/hospital/verifications/${verificationId}`)
}

const reviewMock = (verificationId: number, status: "approved" | "rejected", rejectReason: string | null) => {
    const target = findMock(verificationId)
    if (target.status !== "pending") throw new Error("doctorRequest POST /hospital/verifications 409")
    Object.assign(target, { status, rejectReason, reviewedAt: new Date().toISOString().slice(0, 19) })
    if (status === "approved") {
        hospitalMembers.push({
            doctorId: target.userId, name: target.userName, email: target.userEmail, specialty: target.specialty,
            isOwner: false, isSuspended: false, joinedAt: target.reviewedAt as string,
        })
    }
    return target
}

// 승인: POST /doctor/hospital/verifications/{id}/approve
export const approveHospitalVerificationApi = async (verificationId: number): Promise<VerificationDTO> => {
    if (USE_MOCK) return mockResponse(reviewMock(verificationId, "approved", null))
    return doctorRequest<VerificationDTO>(`/hospital/verifications/${verificationId}/approve`, { method: "POST" })
}

// 반려: POST /doctor/hospital/verifications/{id}/reject { rejectReason }
export const rejectHospitalVerificationApi = async (verificationId: number, rejectReason: string): Promise<VerificationDTO> => {
    if (USE_MOCK) return mockResponse(reviewMock(verificationId, "rejected", rejectReason))
    return doctorRequest<VerificationDTO>(`/hospital/verifications/${verificationId}/reject`, { method: "POST", body: { rejectReason } })
}

// 소속 의사: GET /doctor/hospital/doctors?offset=&limit=
export const getHospitalMembersApi = async (offset = 0, limit = 20): Promise<PageResponseDTO<HospitalMemberDTO>> => {
    if (USE_MOCK) return mockResponse(page(hospitalMembers, offset, limit))
    return doctorRequest<PageResponseDTO<HospitalMemberDTO>>("/hospital/doctors", { query: { offset, limit } })
}
