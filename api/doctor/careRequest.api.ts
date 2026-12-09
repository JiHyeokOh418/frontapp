// 진료 요청 확인 (병원 측). backapp care_request_api.py
import { mockResponse, USE_MOCK } from "@/api/client"
import { backendRequest, doctorRequest } from "./request"
import { careRequests, kstAfter, requestMessages } from "@/mocks/doctor/careRequest.mock"
import { patientAppointments, rooms } from "@/mocks/doctor/appointment.mock"
import { AppointmentDetailDTO } from "@/types/doctor/appointment.type"
import {
    CareAppointmentCreateDTO, CareRequestDTO, CareRequestTab, RequestMessageDTO
} from "@/types/doctor/careRequest.type"

// 서버 탭 기준: 응답 대기 = 아직 답하지 않았고 마감 전 / 연결됨 = connected·예약 진행 중인 booked / 종료 = 그 밖 (12-09 결정 D1)
const mockTab = (r: CareRequestDTO): CareRequestTab => {
    if (r.patient && (r.requestStatus === "connected"
        || (r.requestStatus === "booked" && ["booked", "waiting", "in_progress"].includes(r.appointment?.status ?? "")))) return "connected"
    if (r.contactStatus === "sent" && r.expiresAt > kstAfter(0)) return "pending"
    return "closed"
}

// 요청 목록: GET /doctor/care-requests?tab=
export const getCareRequestsApi = async (tab: CareRequestTab): Promise<CareRequestDTO[]> => {
    if (USE_MOCK) {
        careRequests.forEach((r) => {
            if (mockTab(r) === "closed" && r.requestStatus === "contacting") {
                r.requestStatus = "expired"
                r.contactStatus = "no_response"
            }
        })
        return mockResponse(careRequests.filter((r) => mockTab(r) === tab))
    }
    return doctorRequest<CareRequestDTO[]>("/care-requests", { query: { tab } })
}

const findMock = (requestId: number) => {
    const found = careRequests.find((r) => r.requestId === requestId)
    if (!found) throw new Error("진료 요청을 찾을 수 없습니다.")
    return found
}

// 가능·어려움 응답: POST /doctor/care-requests/{id}/respond. 가능이면 요청이 바로 connected 가 된다
export const respondCareRequestApi = async (requestId: number, response: "available" | "declined"): Promise<CareRequestDTO> => {
    if (USE_MOCK) {
        const target = findMock(requestId)
        if (mockTab(target) !== "pending") throw new Error("doctorRequest POST /respond 409")
        target.contactStatus = response
        target.respondedAt = kstAfter(0)
        if (response === "available") {
            target.requestStatus = "connected"
            target.patient = { id: 44, name: "정하은" }   // 연결되면 환자 이름·신규 여부가 온다 (mock 값)
            target.isNewPatient = true
        } else {
            target.requestStatus = "expired"
        }
        return mockResponse(target)
    }
    return doctorRequest<CareRequestDTO>(`/care-requests/${requestId}/respond`, { method: "POST", body: { response } })
}

// 예약 채팅 조회: GET /care-requests/{id}/messages (/doctor 가 붙지 않는 공용 주소. 조회하면 읽음 처리)
export const getRequestMessagesApi = async (requestId: number): Promise<RequestMessageDTO[]> => {
    if (USE_MOCK) return mockResponse(requestMessages.filter((m) => m.requestId === requestId))
    return backendRequest<RequestMessageDTO[]>(`/care-requests/${requestId}/messages`)
}

// 예약 채팅 보내기: POST /care-requests/{id}/messages (1~1000자, 분당 30회)
export const sendRequestMessageApi = async (requestId: number, content: string): Promise<RequestMessageDTO> => {
    if (USE_MOCK) {
        const created = {
            requestId, messageId: Date.now(), senderId: 137, senderRole: "doctor" as const, senderName: "이은솔",
            content: content.trim(), createdAt: kstAfter(0), readAt: null,
        }
        requestMessages.push(created)
        return mockResponse(created)
    }
    return backendRequest<RequestMessageDTO>(`/care-requests/${requestId}/messages`, { method: "POST", body: { content } })
}

// 예약 확정: POST /doctor/care-requests/{id}/appointment (요청이 booked 가 된다)
export const confirmCareAppointmentApi = async (requestId: number, body: CareAppointmentCreateDTO): Promise<AppointmentDetailDTO> => {
    if (USE_MOCK) {
        const target = findMock(requestId)
        if (target.requestStatus !== "connected" || !target.patient) throw new Error("doctorRequest POST /appointment 409")
        target.requestStatus = "booked"
        const created: AppointmentDetailDTO = {
            appointmentId: Date.now(), scheduledAt: body.scheduledAt, endAt: body.endAt ?? null,
            patient: { ...target.patient, gender: null, birthDate: null }, visitType: null, kind: body.kind ?? "treatment",
            contactMethod: body.contactMethod, roomId: body.roomId ?? null, roomName: rooms.find((r) => r.id === body.roomId)?.name ?? null,
            status: "booked", tests: null, patientNote: null, completedAt: null, changes: [],
        }
        patientAppointments.push(created)
        target.appointment = { appointmentId: created.appointmentId, scheduledAt: created.scheduledAt, endAt: created.endAt, contactMethod: body.contactMethod, status: "booked", createdAt: kstAfter(0) }
        return mockResponse(created)
    }
    return doctorRequest<AppointmentDetailDTO>(`/care-requests/${requestId}/appointment`, { method: "POST", body })
}
