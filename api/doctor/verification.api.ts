// 의사 회원가입(승인 신청) D-03·D-04
// 승인 전에는 role 이 patient 라서 /doctor/hospitals, /doctor/verifications 는 로그인만 있으면 된다
import { backendFetch, mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { hospitals, myVerification } from "@/mocks/doctor/verification.mock"
import { me } from "@/mocks/auth/me.mock"
import { ApiResponseDTO } from "@/types/common/common.type"
import {
    HospitalDTO, MyVerificationDTO, VerificationCreateDTO, VerificationDTO, VerificationFileKind, VerificationFileUploadDTO,
} from "@/types/doctor/verification.type"

// 병원 검색: GET /doctor/hospitals?q=&limit=20
export const searchHospitalsApi = async (q: string, limit = 20): Promise<HospitalDTO[]> => {
    if (USE_MOCK) return mockResponse(hospitals.filter((h) => h.name.includes(q)).slice(0, limit))
    return doctorRequest<HospitalDTO[]>("/hospitals", { query: { q, limit } })
}

// 서류 업로드 실패 문구 (상태 코드로 고른다)
const UPLOAD_ERROR: Record<number, string> = {
    400: "파일이 비어 있어요.",
    403: "필수 동의를 먼저 완료해 주세요.",
    413: "10MB 이하 파일만 올릴 수 있어요.",
    415: "JPG·PNG·PDF 파일만 올릴 수 있어요.",
}

// 서류 업로드: POST /doctor/verifications/files (multipart: file, kind)
// backendRequest 는 JSON Content-Type 을 붙이므로 backendFetch 를 직접 쓴다 (401 재발급은 그대로).
// Content-Type 은 브라우저가 boundary 를 붙여 넣도록 비워 둔다
export const uploadVerificationFileApi = async (file: File, kind: VerificationFileKind): Promise<VerificationFileUploadDTO> => {
    if (USE_MOCK) return mockResponse({ fileKey: `verifications/${me.id}/${kind}/mock.png`, fileUrl: null, originalFilename: file.name })

    const form = new FormData()
    form.append("file", file)
    form.append("kind", kind)
    const response = await backendFetch("/doctor/verifications/files", { method: "POST", body: form })
    if (!response.ok) throw new Error(UPLOAD_ERROR[response.status] ?? "파일을 올리지 못했어요. 잠시 후 다시 시도해 주세요.")

    const datas: ApiResponseDTO<VerificationFileUploadDTO> = await response.json()
    if (!datas.success || !datas.data) throw new Error("파일을 올리지 못했어요. 잠시 후 다시 시도해 주세요.")
    return datas.data
}

// 승인 신청 실패 문구 (doctorRequest 오류 메시지 끝의 상태 코드로 고른다)
// 400 은 원인이 여럿(동의 없음·파일 키 오류)이라 서버 문구를 먼저 쓴다
const APPLY_ERROR: Record<string, string> = {
    "400": "입력한 내용을 다시 확인해 주세요.",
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
            requestType: body.requestType ?? "doctor", employmentFileUrl: body.employmentFileUrl ?? null,
            status: "pending", rejectReason: null, reviewedAt: null, createdAt: new Date().toISOString(),
        }
        myVerification.verification = created
        myVerification.hospitalHasOwner = hospitals.find((h) => h.hospitalId === body.hospitalId)?.hasOwner ?? false
        return mockResponse(created)
    }
    try {
        return await doctorRequest<VerificationDTO>("/verifications", { method: "POST", body })
    } catch (error) {
        const { message, cause } = error as Error
        const status = message.split(" ").pop() ?? ""
        // 400·409 는 원인이 여럿(409: 이미 신청함 / 이미 오너가 있는 병원)이라 서버 문구를 먼저 쓴다
        const serverMessage = (status === "400" || status === "409") && typeof cause === "string" ? cause : undefined
        throw new Error(serverMessage ?? APPLY_ERROR[status] ?? "가입 신청에 실패했어요. 잠시 후 다시 시도해 주세요.")
    }
}

// 승인 대기 중인 신청 수정: PUT /doctor/verifications/me (본문은 신청과 같음. 종류 변경 400, 대기 아님 409)
// 오류 문구는 화면에서 apiErrorMessage 로 고른다
export const updateVerificationApi = async (body: VerificationCreateDTO): Promise<VerificationDTO> => {
    if (USE_MOCK) {
        const current = myVerification.verification
        if (current?.status !== "pending") throw new Error("doctorRequest PUT /doctor/verifications/me 409")
        Object.assign(current, {
            hospitalId: body.hospitalId, hospitalName: hospitals.find((h) => h.hospitalId === body.hospitalId)?.name ?? null,
            licenseNumber: body.licenseNumber, specialty: body.specialty, licenseFileUrl: body.licenseFileUrl,
            requestType: body.requestType ?? "doctor", employmentFileUrl: body.employmentFileUrl ?? null,
        })
        return mockResponse(current)
    }
    return doctorRequest<VerificationDTO>("/verifications/me", { method: "PUT", body })
}

// 내 신청 상태: GET /doctor/verifications/me
export const getMyVerificationApi = async (): Promise<MyVerificationDTO> => {
    if (USE_MOCK) return mockResponse(myVerification)
    return doctorRequest<MyVerificationDTO>("/verifications/me")
}
