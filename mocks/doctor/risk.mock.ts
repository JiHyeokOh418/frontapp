// mock: 위험 감지 (메인 '위험 감지 알림', 환자 상세 '최근 위험 감지'·'위험 감지' 탭)
import { RiskEventDetailDTO } from "@/types/doctor/risk.type"
import { patients } from "./patient.mock"

const base = {
    isRepeated: false,
    isUncertain: false,
    dueAt: null,
    reviewedAt: null,
    source: "rule" as const,
    category: null,
    score: null,
    matchedTerms: null,
    contextJudgement: null,
    modelVersion: null,
    sessionId: null,
    context: [],
    actions: [],
}

// 상세까지 한 배열에 둔다 (목록 응답은 api 에서 목록 필드만 골라 돌려줌)
export const riskEvents: RiskEventDetailDTO[] = [
    {
        ...base,
        id: 101,
        level: "high",
        patient: { id: 1, name: "김민준" },
        evidence: "AI 상담 중 자해 관련 표현 감지",
        origin: "chat",
        status: "open",
        isUncertain: true,   // 위험 알림(D2) '판단 불확실' 칩
        contextJudgement: "구체적인 계획·수단 언급 없음. 이어지는 안전 질문에 아직 답하지 않음.",
        createdAt: "2026-11-27T01:12:00+09:00",
        source: "classifier",
        category: "suicidal_ideation",   // 실제 값은 영문 코드 (화면은 RISK_CATEGORY_LABEL)
        score: 0.82,
        modelVersion: "kcelectra-f6",
        sessionId: 701,
        context: [
            { id: 1, seq: 10, role: "assistant", content: "오늘 하루는 어떠셨어요? 잠은 좀 주무셨나요?", createdAt: "2026-11-27T01:10:00+09:00", isTrigger: false },
            { id: 2, seq: 11, role: "user", content: "계속 새벽에 깨요. 다 너무 지쳐요.", createdAt: "2026-11-27T01:11:00+09:00", isTrigger: false },
            { id: 3, seq: 12, role: "user", content: "(감지된 원문)", createdAt: "2026-11-27T01:12:00+09:00", isTrigger: true },
            { id: 4, seq: 13, role: "assistant", content: "많이 힘드셨겠어요. 지금 바로 도움을 받을 수 있는 연락처를 안내해 드릴게요.", createdAt: "2026-11-27T01:12:00+09:00", isTrigger: false },
        ],
        actions: [
            { id: 1, actorType: "ai", actorId: null, actorName: null, action: "safety_question", memo: null, createdAt: "2026-11-27T01:12:00+09:00" },
            { id: 2, actorType: "system", actorId: null, actorName: null, action: "notify_doctor", memo: null, createdAt: "2026-11-27T01:13:00+09:00" },
        ],
    },
    {
        ...base,
        id: 102,
        level: "medium",
        patient: { id: 2, name: "이서연" },
        evidence: "PHQ-9 11 → 18점 급상승",
        origin: "assessment",
        status: "open",
        isRepeated: true,                        // 위험 알림(D2) '반복' 칩
        dueAt: "2026-11-28T04:40:00+09:00",      // '확인 기한 N시간 남음' 칩
        createdAt: "2026-11-26T22:40:00+09:00",
    },
    {
        ...base,
        id: 103,
        level: "medium",
        patient: { id: 4, name: "최도윤" },
        evidence: "7일 연속 앱 미접속",
        origin: "inactive",
        status: "reviewed",
        createdAt: "2026-11-26T08:15:00+09:00",
        reviewedAt: "2026-11-26T09:00:00+09:00",
    },
    {
        ...base,
        id: 104,
        level: "medium",
        patient: { id: 1, name: "김민준" },
        evidence: "수면 4시간 미만 5일 연속",
        origin: "trend",
        status: "reviewed",
        createdAt: "2026-11-22T09:00:00+09:00",
        reviewedAt: "2026-11-22T10:00:00+09:00",
    },
]

// 서버와 같이 환자 요약에 성별·생년월일을 넣는다 (환자 목록 mock 값)
riskEvents.forEach((e) => {
    const p = patients.find((x) => x.id === e.patient.id)
    Object.assign(e.patient, { gender: p?.gender ?? null, birthDate: p?.birthDate ?? null })
})
