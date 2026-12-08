// AI 상담 조회 훅
import { useQuery } from "@tanstack/react-query"
import { getChatSessionDetailApi, getChatSessionsApi, getChatWeeklySummaryApi } from "@/api/doctor/chat.api"

export const useChatSessions = (patientId: number, page: { offset?: number; limit?: number } = {}) =>
    useQuery({ queryKey: ["doctor", "chat", "sessions", patientId, page], queryFn: () => getChatSessionsApi(patientId, page) })

export const useChatSessionDetail = (sessionId: number | undefined) =>
    useQuery({
        queryKey: ["doctor", "chat", "detail", sessionId],
        queryFn: () => getChatSessionDetailApi(sessionId as number),
        enabled: sessionId !== undefined,
    })

// 개요 AI 상담 요약 (최근 7일): GET /doctor/patients/{id}/chat-sessions 로 계산
export const useChatWeeklySummary = (patientId: number) =>
    useQuery({ queryKey: ["doctor", "chat", "weekly", patientId], queryFn: () => getChatWeeklySummaryApi(patientId) })
