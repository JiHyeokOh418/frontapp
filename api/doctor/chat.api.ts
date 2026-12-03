// AI 상담 (D-13 ~ D-14)
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { chatSessionDetail, chatSessions, chatSessionTotal, chatWeeklySummary } from "@/mocks/doctor/chat.mock"
import { PageResponseDTO } from "@/types/common/common.type"
import { ChatSessionDetailDTO, ChatSessionDTO, ChatWeeklySummaryDTO } from "@/types/doctor/chat.type"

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

// [API 없음] 개요 'AI 상담 요약 (최근 7일)'. 실제 모드에서는 null (화면은 빈 상태)
export const getChatWeeklySummaryApi = async (): Promise<ChatWeeklySummaryDTO | null> =>
    mockResponse(USE_MOCK ? chatWeeklySummary : null)
