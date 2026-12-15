// AI 상담 (D-13 ~ D-14)
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { chatChecklist, chatSessionDetail, chatSessions, chatSessionTotal, chatWeeklySummary } from "@/mocks/doctor/chat.mock"
import { PageResponseDTO } from "@/types/common/common.type"
import { ChatChecklistItemDTO, ChatSessionDetailDTO, ChatSessionDTO, ChatWeeklySummaryDTO } from "@/types/doctor/chat.type"

// 상담 목록: GET /doctor/patients/{patientId}/chat-sessions?offset=&limit=
export const getChatSessionsApi = async (
    patientId: number, { offset = 0, limit = 20 }: { offset?: number; limit?: number } = {}
): Promise<PageResponseDTO<ChatSessionDTO>> => {
    if (USE_MOCK) {
        return mockResponse({
            totalCount: chatSessionTotal,
            totalPages: Math.ceil(chatSessionTotal / limit),
            offset,
            limit,
            items: chatSessions.slice(offset, offset + limit),
        })
    }
    return doctorRequest<PageResponseDTO<ChatSessionDTO>>(`/patients/${patientId}/chat-sessions`, { query: { offset, limit } })
}

// 상담 상세: GET /doctor/chat-sessions/{sessionId}
export const getChatSessionDetailApi = async (sessionId: number): Promise<ChatSessionDetailDTO> => {
    if (USE_MOCK) {
        const found = chatSessions.find((s) => s.id === sessionId)
        if (!found) throw new Error("상담을 찾을 수 없습니다.")
        return mockResponse(chatSessionDetail(found))
    }
    return doctorRequest<ChatSessionDetailDTO>(`/chat-sessions/${sessionId}`)
}

// 상담 체크리스트: GET /doctor/chat-sessions/{sessionId}/checklist (없는 세션은 빈 배열)
export const getChatChecklistApi = async (sessionId: number): Promise<ChatChecklistItemDTO[]> => {
    if (USE_MOCK) return mockResponse(chatChecklist(sessionId))
    return doctorRequest<ChatChecklistItemDTO[]>(`/chat-sessions/${sessionId}/checklist`)
}

// 개요 'AI 상담 요약 (최근 7일)': GET /doctor/patients/{id}/chat-sessions 최근 20건에서 7일 안 세션만 모은다
// - points: 요약 앞부분(preview, 80자) 최신 3개 / topics: 주제 태그 중복 없이 5개
// - 7일 안 세션이 없으면 null (화면은 '요약이 없습니다.')
export const getChatWeeklySummaryApi = async (patientId: number): Promise<ChatWeeklySummaryDTO | null> => {
    if (USE_MOCK) return mockResponse(chatWeeklySummary)
    const { items } = await getChatSessionsApi(patientId)
    const since = Date.now() - 7 * 24 * 60 * 60 * 1000
    const recent = (items ?? [])
        .filter((s) => s.startedAt && Date.parse(s.startedAt) >= since)
        .sort((a, b) => Date.parse(b.startedAt as string) - Date.parse(a.startedAt as string))
    const points = recent.flatMap((s) => (s.preview ? [s.preview] : [])).slice(0, 3)
    // topics 는 dict 로 올 수도 있어 배열일 때 문자열만 쓴다
    const topics = [...new Set(recent.flatMap((s) => (Array.isArray(s.topics) ? s.topics.filter((t) => typeof t === "string") : [])))].slice(0, 5)
    return points.length || topics.length ? { points, topics } : null
}
