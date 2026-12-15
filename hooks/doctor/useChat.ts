// AI 상담 조회 훅
import { useQuery } from "@tanstack/react-query"
import { getChatChecklistApi, getChatSessionDetailApi, getChatSessionsApi, getChatWeeklySummaryApi } from "@/api/doctor/chat.api"
import { errorStatus } from "@/lib/doctor"

export const useChatSessions = (patientId: number, page: { offset?: number; limit?: number } = {}) =>
    useQuery({ queryKey: ["doctor", "chat", "sessions", patientId, page], queryFn: () => getChatSessionsApi(patientId, page) })

export const useChatSessionDetail = (sessionId: number | undefined) =>
    useQuery({
        queryKey: ["doctor", "chat", "detail", sessionId],
        queryFn: () => getChatSessionDetailApi(sessionId as number),
        enabled: sessionId !== undefined,
    })

// 상담 체크리스트. 403·404는 다시 시도해도 같으므로 바로 오류를 보여 준다
export const useChatChecklist = (sessionId: number) =>
    useQuery({
        queryKey: ["doctor", "chat", "checklist", sessionId],
        queryFn: () => getChatChecklistApi(sessionId),
        retry: (count, error) => !["403", "404"].includes(errorStatus(error)) && count < 3,
    })

// 개요 AI 상담 요약 (최근 7일): GET /doctor/patients/{id}/chat-sessions 로 계산
export const useChatWeeklySummary = (patientId: number) =>
    useQuery({ queryKey: ["doctor", "chat", "weekly", patientId], queryFn: () => getChatWeeklySummaryApi(patientId) })
