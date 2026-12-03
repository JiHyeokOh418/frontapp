// 의사 회원가입(승인 신청) D-03·D-04
// 승인 전에는 role 이 patient 라서 /doctor/hospitals, /doctor/verifications 는 로그인만 있으면 된다
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { hospitals, myVerification } from "@/mocks/doctor/verification.mock"
import { me } from "@/mocks/auth/me.mock"
import { HospitalDTO, MyVerificationDTO, VerificationCreateDTO, VerificationDTO } from "@/types/doctor/verification.type"

// 병원 검색: GET /doctor/hospitals?q=&limit=20
export const searchHospitalsApi = async (q: string, limit = 20): Promise<HospitalDTO[]> => {
    if (USE_MOCK) return mockResponse(hospitals.filter((h) => h.name.includes(q)).slice(0, limit))
    return doctorRequest<HospitalDTO[]>("/hospitals", { query: { q, limit } })
}

// 승인 신청 실패 문구 (doctorRequest 오류 메시지 끝의 상태 코드로 고른다)
const APPLY_ERROR: Record<string, string> = {
    "400": "면허 정보 수집·이용 동의가 필요해요.",
    "403": "필수 동의를 먼저 완료해 주세요.",
    "404": "선택한 병원을 찾을 수 없어요. 다시 검색해 주세요.",
    "409": "이미 의사 계정이거나 승인 대기 중인 신청이 있어요.",
}

// 승인 신청: POST /doctor/verifications
export const applyVerificationApi = async (body: VerificationCreateDTO): Promise<VerificationDTO> => {
    if (USE_MOCK) {
        const created: VerificationDTO = {
            id: Date.now(), userId: me.id, userName: me.name, userEmail: me.email,
            hospitalId: body.hospitalId, hospitalName: hospitals.find((h) => h.hospitalId === body.hospitalId)?.name ?? null,
            licenseNumber: body.licenseNumber, specialty: body.specialty, licenseFileUrl: body.licenseFileUrl,
            status: "pending", rejectReason: null, reviewedAt: null, createdAt: new Date().toISOString(),
        }
        myVerification.verification = created
        return mockResponse(created)
    }
    try {
        return await doctorRequest<VerificationDTO>("/verifications", { method: "POST", body })
    } catch (error) {
        const status = (error as Error).message.split(" ").pop() ?? ""
        throw new Error(APPLY_ERROR[status] ?? "가입 신청에 실패했어요. 잠시 후 다시 시도해 주세요.")
    }
}

// 내 신청 상태: GET /doctor/verifications/me
export const getMyVerificationApi = async (): Promise<MyVerificationDTO> => {
    if (USE_MOCK) return mockResponse(myVerification)
    return doctorRequest<MyVerificationDTO>("/verifications/me")
}
