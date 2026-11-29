// mock: AI 상담 (환자 상세 'AI 상담' 탭, 개요 'AI 상담 요약')
import { ChatSessionDTO, ChatSessionDetailDTO, ChatWeeklySummaryDTO } from "@/types/doctor/chat.type"

const session = (id: number, start: string, minutes: number, preview: string, topics: string[]): ChatSessionDTO => ({
    id,
    sessionType: "counseling",
    status: "ended",
    startedAt: `${start}:00+09:00`,
    // KST 문자열로 맞춤 (서버 응답 형식과 같게)
    endedAt: new Date(Date.parse(`${start}:00+09:00`) + (minutes + 9 * 60) * 60000).toISOString().slice(0, 16) + ":00+09:00",
    summaryStatus: "ready",
    preview,
    topics,
    hasRisk: id === 701,
})

// 디자인 '상담 목록 · 최근 7일 6회' 중 보이는 4건
export const chatSessions: ChatSessionDTO[] = [
    session(701, "2026-11-27T00:48", 24, "새벽에 또 깼는데 내일 회의 생각이 계속 나요.", ["수면", "불안"]),
    session(702, "2026-11-25T23:10", 18, "잠들기 전에 호흡법을 해봤는데 조금 나았어요.", ["수면"]),
    session(703, "2026-11-23T07:55", 12, "아침에 출근 준비하는 게 너무 버거웠어요.", ["직장", "무기력"]),
    session(704, "2026-11-21T15:20", 15, "오후에 산책을 30분 정도 했어요.", ["일상"]),
]
export const chatSessionTotal = 6

const SESSION_701_MESSAGES: [ChatSessionDetailDTO["messages"][number]["role"], string][] = [
    ["assistant", "지금 잠이 안 오시는군요. 어떤 생각이 가장 많이 드세요?"],
    ["user", "내일 회의에서 발표하는데 실수할까 봐 걱정돼요."],
    ["assistant", "걱정이 많이 되셨겠어요. 지난번에 해보신 호흡법을 같이 해볼까요?"],
    ["user", "네, 해볼게요. 근데 요즘 계속 이렇게 새벽에 깨요."],
    ["assistant", "반복되는 새벽 각성은 다음 진료 때 선생님께 꼭 말씀드려 보세요."],
]

export const chatSessionDetail = (s: ChatSessionDTO): ChatSessionDetailDTO => ({
    id: s.id,
    patient: { id: 1, name: "김민준" },
    sessionType: s.sessionType,
    status: s.status,
    endReason: "user",
    startedAt: s.startedAt,
    endedAt: s.endedAt,
    summaryStatus: s.summaryStatus,
    summary: {
        contextSummary: s.id === 701
            ? "새벽 각성 후 다음 날 회의에 대한 불안을 반복적으로 호소. 최근 호흡법을 시도했으며 수면 시간이 4시간 내외로 짧다고 보고함."
            : s.preview,
        moodSummary: null,
        topics: s.topics,
        chiefComplaint: null,
        findings: null,
    },
    messages: (s.id === 701 ? SESSION_701_MESSAGES : [["user", s.preview ?? ""]] as typeof SESSION_701_MESSAGES)
        .map(([role, content], i) => ({
            id: s.id * 100 + i, seq: i + 1, role, content, createdAt: s.startedAt ?? "", emotion: null, riskLevel: null,
        })),
})

// [API 없음] 개요 'AI 상담 요약 (최근 7일)'
export const chatWeeklySummary: ChatWeeklySummaryDTO = {
    points: [
        "새벽 각성과 회의 불안이 반복적으로 나타남",
        "호흡법·산책을 시도했다고 언급함",
        "수면 관련 호소가 가장 많음",
    ],
    topics: ["수면", "직장", "불안"],
}
