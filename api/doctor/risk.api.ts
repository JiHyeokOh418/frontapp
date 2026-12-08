// 위험 감지 (D-9 ~ D-12). 상태 전이는 임의결정 D-07·D-08 (11-24 ERD: on_hold, hold)
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { addDays, MOCK_TODAY } from "@/lib/doctor"
import { riskEvents } from "@/mocks/doctor/risk.mock"
import { RiskActionCreateDTO, RiskEventDetailDTO, RiskEventDTO, RiskStatus } from "@/types/doctor/risk.type"

const byNewest = (a: RiskEventDTO, b: RiskEventDTO) => b.createdAt.localeCompare(a.createdAt)

// 위험 감지 알림: GET /doctor/risk-events?status= (all = 전체 상태 한 번에)
export const getRiskEventsApi = async (status: RiskStatus | "all" = "open"): Promise<RiskEventDTO[]> => {
    if (USE_MOCK) return mockResponse(riskEvents.filter((e) => status === "all" || e.status === status).sort(byNewest))
    return doctorRequest<RiskEventDTO[]>("/risk-events", { query: { status } })
}

// 환자별 위험 감지: GET /doctor/patients/{patientId}/risk-events?days=
export const getPatientRiskEventsApi = async (patientId: number, days = 30): Promise<RiskEventDTO[]> => {
    if (USE_MOCK) {
        const from = addDays(MOCK_TODAY, -(days - 1))
        return mockResponse(riskEvents
            .filter((e) => e.patient.id === patientId && e.createdAt.slice(0, 10) >= from)
            .sort(byNewest))
    }
    return doctorRequest<RiskEventDTO[]>(`/patients/${patientId}/risk-events`, { query: { days } })
}

const findMock = (eventId: number) => {
    const found = riskEvents.find((e) => e.id === eventId)
    if (!found) throw new Error("위험 감지를 찾을 수 없습니다.")
    return found
}

// 위험 감지 상세: GET /doctor/risk-events/{eventId}
export const getRiskEventDetailApi = async (eventId: number): Promise<RiskEventDetailDTO> => {
    if (USE_MOCK) return mockResponse(findMock(eventId))
    return doctorRequest<RiskEventDetailDTO>(`/risk-events/${eventId}`)
}

const mockNow = () => `${MOCK_TODAY}T${new Date().toTimeString().slice(0, 5)}:00+09:00`

// 임의결정 D-08 상태 전이 (mock 에서만 검사. 서버는 409)
const NEXT_STATUS: Record<"review" | RiskActionCreateDTO["action"], { from: RiskStatus[]; to?: RiskStatus }> = {
    review: { from: ["open", "on_hold"], to: "reviewed" },
    hold: { from: ["open"], to: "on_hold" },
    escalate: { from: ["open", "reviewed", "on_hold"], to: "escalated" },
    note: { from: ["open", "reviewed", "on_hold", "escalated"] },
}

const applyMock = (eventId: number, action: keyof typeof NEXT_STATUS, memo?: string) => {
    const target = findMock(eventId)
    const rule = NEXT_STATUS[action]
    if (!rule.from.includes(target.status)) throw new Error("지금 상태에서는 할 수 없는 조치입니다.")
    const now = mockNow()
    if (rule.to) target.status = rule.to
    if (action === "review") target.reviewedAt = now
    target.actions.push({
        id: Date.now(), actorType: "doctor", actorId: 137, actorName: "이은솔", action, memo: memo ?? null, createdAt: now,
    })
    return target
}

// 위험 알림 '확인' / 위험 감지 '확인 완료': POST /doctor/risk-events/{eventId}/review
export const reviewRiskEventApi = async (eventId: number): Promise<RiskEventDTO> => {
    if (USE_MOCK) return mockResponse(applyMock(eventId, "review"))
    return doctorRequest<RiskEventDTO>(`/risk-events/${eventId}/review`, { method: "POST" })
}

// 위험 감지 조치 기록 ('보류' = hold, '위기 대응 요청' = escalate): POST /doctor/risk-events/{eventId}/actions
export const addRiskActionApi = async (eventId: number, body: RiskActionCreateDTO): Promise<RiskEventDetailDTO> => {
    if (USE_MOCK) return mockResponse(applyMock(eventId, body.action, body.memo))
    return doctorRequest<RiskEventDetailDTO>(`/risk-events/${eventId}/actions`, { method: "POST", body })
}
