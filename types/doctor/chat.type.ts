// 의사 웹 - AI 상담 (chat_sessions, messages, session_summaries)
import { EmotionType, IntakeAnswerDTO, PatientBriefDTO, RiskLevel } from "./patient.type"

/** GET /doctor/patients/{id}/chat-sessions 1건 (ChatRecordResponseDTO) */
export interface ChatSessionDTO {
    id: number
    sessionType: "counseling" | "intake"
    status: string
    startedAt: string | null
    endedAt: string | null
    summaryStatus: string | null
    preview: string | null      // session_summaries.context_summary 앞부분
    topics: string[] | null     // session_summaries.topics (백엔드는 dict | list 가능. 배열일 때만 쓴다)
    hasRisk: boolean
}

/** 대화 1줄 (ChatMessageResponseDTO) */
export interface ChatMessageDTO {
    id: number
    seq: number
    role: "user" | "assistant"
    content: string
    createdAt: string
    emotion: ({ dominant: EmotionType } & Partial<Record<EmotionType, number>>) | null
    riskLevel: RiskLevel | null
}

/** GET /doctor/chat-sessions/{sessionId} (ChatSessionDetailResponseDTO) */
export interface ChatSessionDetailDTO {
    id: number
    patient: PatientBriefDTO
    sessionType: "counseling" | "intake"
    status: string
    endReason: string | null
    startedAt: string | null
    endedAt: string | null
    summaryStatus: string | null
    summary: {
        contextSummary: string | null
        moodSummary: unknown
        topics: string[] | null
        chiefComplaint: string | null
        findings: unknown
    } | null
    messages: ChatMessageDTO[]
}

/** GET /doctor/chat-sessions/{sessionId}/checklist 1건 (ChatChecklistResponseDTO) */
export interface ChatChecklistItemDTO extends IntakeAnswerDTO {
    id: number
    itemId: number
    evidenceMessageId: number | null    // 답의 근거가 된 환자 메시지 (messages[].id)
    askCount: number
}

/** 개요 탭 'AI 상담 요약 (최근 7일)': 상담 목록(chat-sessions)의 preview·topics 를 화면에서 묶은 값 */
export interface ChatWeeklySummaryDTO {
    points: string[]
    topics: string[]
}
