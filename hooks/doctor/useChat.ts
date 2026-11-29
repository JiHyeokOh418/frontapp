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

// [API 없음] mock
export const useChatWeeklySummary = (patientId: number) =>
    useQuery({ queryKey: ["doctor", "chat", "weekly", patientId], queryFn: getChatWeeklySummaryApi })
