// 관리자 승인 신청 A4·A5 (backapp doctor_verification_api.admin_router, prefix="/admin")
import { mockResponse, USE_MOCK } from "@/api/client"
import { AdminApiError, adminRequest } from "./request"
import { adminHospitals, adminVerifications, hospitalDoctors } from "@/mocks/admin/admin.mock"
import { mockNow } from "./hospital.api"
import {
    AdminVerificationDTO, RejectRequestDTO, VerificationDetailDTO, VerificationListQuery
} from "@/types/admin/verification.type"

const byOldest = (a: AdminVerificationDTO, b: AdminVerificationDTO) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id

// 신청 목록: GET /admin/doctor-verifications?status=&requestType=&q= (배열, 페이지 없음, 오래된 신청부터)
export const getVerificationsApi = async ({ status, requestType, q }: VerificationListQuery): Promise<AdminVerificationDTO[]> => {
    if (USE_MOCK) {
        return mockResponse(adminVerifications
            .filter((v) => v.status === status)
            .filter((v) => !requestType || v.requestType === requestType)
            .filter((v) => !q || (v.hospitalName ?? "").includes(q))
            .sort(byOldest))
    }
    return adminRequest<AdminVerificationDTO[]>("/doctor-verifications", { query: { status, requestType, q } })
}

const findMock = (id: number) => {
    const found = adminVerifications.find((v) => v.id === id)
    if (!found) throw new AdminApiError(404, "신청이 존재하지 않습니다.")
    return found
}

// 신청 상세: GET /admin/doctor-verifications/{id}
export const getVerificationDetailApi = async (id: number): Promise<VerificationDetailDTO> => {
    if (USE_MOCK) {
        const verification = findMock(id)
        const hospital = adminHospitals.find((h) => h.hospitalId === verification.hospitalId)
        return mockResponse({
            verification,
            licenseFileViewUrl: null,
            employmentFileViewUrl: null,
            history: adminVerifications
                .filter((v) => v.userId === verification.userId && v.id !== id)
                .sort((a, b) => byOldest(b, a)),
            hospital: hospital
                ? { hospitalId: hospital.hospitalId, name: hospital.name, address: hospital.address, ownerId: hospital.ownerId }
                : null,
        })
    }
    return adminRequest<VerificationDetailDTO>(`/doctor-verifications/${id}`)
}

const pendingMock = (id: number) => {
    const target = findMock(id)
    if (target.status !== "pending") throw new AdminApiError(409, "이미 처리된 신청입니다.")
    return target
}

// 승인: POST /admin/doctor-verifications/{id}/approve (오너 신청인데 병원에 이미 오너가 있으면 409)
export const approveVerificationApi = async (id: number): Promise<AdminVerificationDTO> => {
    if (USE_MOCK) {
        const target = pendingMock(id)
        const hospital = adminHospitals.find((h) => h.hospitalId === target.hospitalId)
        if (!hospital) throw new AdminApiError(404, "병원이 존재하지 않습니다.")
        const isOwner = target.requestType === "owner"
        if (isOwner && hospital.ownerId) throw new AdminApiError(409, "이미 오너가 있는 병원입니다.")
        Object.assign(target, { status: "approved", reviewedAt: mockNow() })
        hospitalDoctors[hospital.hospitalId].push({
            doctorId: target.userId, name: target.userName, email: target.userEmail, specialty: target.specialty,
            isOwner, isSuspended: false, joinedAt: mockNow(),
        })
        hospital.doctorCount += 1
        if (isOwner) Object.assign(hospital, { ownerId: target.userId, ownerName: target.userName })
        return mockResponse(target)
    }
    return adminRequest<AdminVerificationDTO>(`/doctor-verifications/${id}/approve`, { method: "POST" })
}

// 반려: POST /admin/doctor-verifications/{id}/reject { rejectReason }
export const rejectVerificationApi = async (id: number, body: RejectRequestDTO): Promise<AdminVerificationDTO> => {
    if (USE_MOCK) {
        const target = pendingMock(id)
        Object.assign(target, { status: "rejected", rejectReason: body.rejectReason, reviewedAt: mockNow() })
        return mockResponse(target)
    }
    return adminRequest<AdminVerificationDTO>(`/doctor-verifications/${id}/reject`, { method: "POST", body })
}
