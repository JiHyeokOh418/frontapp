// 의사 웹 - 위험 감지 (risk_events, risk_event_actions). ERD 11-24 기준 (on_hold, hold 포함)
import { PatientBriefDTO, RiskLevel } from "./patient.type";

/** risk_events.status: open 확인 대기 / reviewed 확인 완료 / on_hold 보류 / escalated 위기 대응 */
export type RiskStatus = "open" | "reviewed" | "on_hold" | "escalated";

/** risk_events.origin: chat AI 상담 / assessment 자가검사 / trend 추세 / inactive 미접속 */
export type RiskOrigin = "chat" | "assessment" | "trend" | "inactive";

/** GET /doctor/risk-events?status=, GET /doctor/patients/{id}/risk-events?days= 1건 (RiskEventResponseDTO) */
export interface RiskEventDTO {
    id: number;
    level: RiskLevel;
    patient: PatientBriefDTO;
    evidence: string | null;
    origin: RiskOrigin;
    status: RiskStatus;
    isRepeated: boolean;
    isUncertain: boolean;
    dueAt: string | null;
    createdAt: string;
    reviewedAt: string | null;
}

/** 조치 이력 1건 (RiskEventActionResponseDTO) */
export interface RiskEventActionDTO {
    id: number;
    actorType: "ai" | "system" | "doctor";
    actorId: number | null;
    actorName: string | null;
    action: "safety_question" | "notify_doctor" | "review" | "hold" | "escalate" | "note";
    memo: string | null;
    createdAt: string;
}

/** 감지된 메시지 앞뒤 대화 (RiskContextMessageDTO) */
export interface RiskContextMessageDTO {
    id: number;
    seq: number;
    role: "user" | "assistant";
    content: string;
    createdAt: string;
    isTrigger: boolean;
}

/** GET /doctor/risk-events/{eventId} (RiskEventDetailResponseDTO) */
export interface RiskEventDetailDTO extends RiskEventDTO {
    source: "rule" | "classifier" | "guard";
    category: string | null;
    score: number | null;
    matchedTerms: unknown;
    contextJudgement: string | null;
    modelVersion: string | null;
    sessionId: number | null;
    context: RiskContextMessageDTO[];
    actions: RiskEventActionDTO[];   // 오래된 순
}

/** POST /doctor/risk-events/{eventId}/actions (RiskEventActionCreateDTO) */
export interface RiskActionCreateDTO {
    action: "note" | "hold" | "escalate";
    memo?: string;
}
