// 의사 웹 - AI 상담 (chat_sessions, messages, session_summaries)
import { EmotionType, PatientBriefDTO, RiskLevel } from "./patient.type";

/** GET /doctor/patients/{id}/chat-sessions 1건 (ChatRecordResponseDTO) */
export interface ChatSessionDTO {
    id: number;
    sessionType: "counseling" | "intake";
    status: string;
    startedAt: string | null;
    endedAt: string | null;
    summaryStatus: string | null;
    preview: string | null;      // session_summaries.context_summary 앞부분
    topics: string[] | null;     // session_summaries.topics (JSON 형식 미정, 문자열 배열로 가정)
    hasRisk: boolean;
}

/** 대화 1줄 (ChatMessageResponseDTO) */
export interface ChatMessageDTO {
    id: number;
    seq: number;
    role: "user" | "assistant";
    content: string;
    createdAt: string;
    emotion: ({ dominant: EmotionType } & Partial<Record<EmotionType, number>>) | null;
    riskLevel: RiskLevel | null;
}

/** GET /doctor/chat-sessions/{sessionId} (ChatSessionDetailResponseDTO) */
export interface ChatSessionDetailDTO {
    id: number;
    patient: PatientBriefDTO;
    sessionType: "counseling" | "intake";
    status: string;
    endReason: string | null;
    startedAt: string | null;
    endedAt: string | null;
    summaryStatus: string | null;
    summary: {
        contextSummary: string | null;
        moodSummary: unknown;
        topics: string[] | null;
        chiefComplaint: string | null;
        findings: unknown;
    } | null;
    messages: ChatMessageDTO[];
}

/** 개요 탭 'AI 상담 요약 (최근 7일)' [API 없음]: 여러 세션을 묶은 요약 */
export interface ChatWeeklySummaryDTO {
    points: string[];
    topics: string[];
}
