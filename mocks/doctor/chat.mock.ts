// mock: AI 상담 (환자 상세 'AI 상담' 탭, 개요 'AI 상담 요약')
import { ChatChecklistItemDTO, ChatSessionDTO, ChatSessionDetailDTO, ChatWeeklySummaryDTO } from "@/types/doctor/chat.type"
import { EmotionType, RiskLevel } from "@/types/doctor/patient.type"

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

// 상담 6건 (4개씩 페이지: 2페이지에 705·706)
export const chatSessions: ChatSessionDTO[] = [
    session(701, "2026-11-27T00:48", 24, "새벽에 또 깼는데 내일 회의 생각이 계속 나요.", ["수면", "불안"]),
    session(702, "2026-11-25T23:10", 18, "잠들기 전에 호흡법을 해봤는데 조금 나았어요.", ["수면"]),
    session(703, "2026-11-23T07:55", 12, "아침에 출근 준비하는 게 너무 버거웠어요.", ["직장", "무기력"]),
    session(704, "2026-11-21T15:20", 15, "오후에 산책을 30분 정도 했어요.", ["일상"]),
    session(705, "2026-11-18T22:40", 20, "요즘 주말에도 일 생각이 떠나질 않아요.", ["직장", "불안"]),
    session(706, "2026-11-15T21:05", 10, "처음이라 뭘 말해야 할지 모르겠어요.", ["일상"]),
]
export const chatSessionTotal = chatSessions.length

type Message = ChatSessionDetailDTO["messages"][number]

// [역할, 시각, 내용, 환자 발화 감정, 위험 표시] — 전체 대화 기록 화면용
const SESSION_701_MESSAGES: [Message["role"], string, string, EmotionType | null, RiskLevel | null][] = [
    ["assistant", "00:48", "지금 잠이 안 오시는군요. 어떤 생각이 가장 많이 드세요?", null, null],
    ["user", "00:49", "내일 회의에서 발표하는데 실수할까 봐 걱정돼요.", "anxiety", null],
    ["assistant", "00:50", "걱정이 많이 되셨겠어요. 지난번에 해보신 호흡법을 같이 해볼까요?", null, null],
    ["user", "00:52", "네, 해볼게요. 근데 요즘 계속 이렇게 새벽에 깨요.", "sadness", null],
    ["assistant", "00:53", "요즘 몇 시쯤 깨시고, 다시 잠들기까지 얼마나 걸리세요?", null, null],
    ["user", "00:55", "보통 2시쯤 깨서 4시는 넘어야 다시 자요. 아침엔 머리가 멍해요.", "anxiety", null],
    ["assistant", "00:57", "수면이 많이 부족하셨겠어요. 그럴 때 어떤 생각이 드세요?", null, null],
    ["user", "01:00", "이렇게 계속 가면 다 망칠 것 같고, 그냥 다 놓아버리고 싶다는 생각도 들어요.", "sadness", "medium"],
    ["assistant", "01:01", "그런 마음이 드실 만큼 지치셨군요. 지금 스스로를 해칠 생각이 있으신가요?", null, null],
    ["user", "01:03", "그런 건 아니에요. 그냥 너무 피곤해서요.", "hurt", null],
    ["assistant", "01:05", "말씀해 주셔서 고마워요. 반복되는 새벽 각성은 다음 진료 때 선생님께 꼭 말씀드려 보세요.", null, null],
    ["user", "01:08", "네, 호흡법 하니까 조금 나아졌어요. 다시 자볼게요.", "joy", null],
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
        chiefComplaint: s.id === 701 ? "새벽 각성, 발표 불안" : null,
        findings: null,
    },
    messages: (s.id === 701 ? SESSION_701_MESSAGES : [["user", (s.startedAt ?? "").slice(11, 16), s.preview ?? "", null, null]] as typeof SESSION_701_MESSAGES)
        .map(([role, time, content, emotion, riskLevel], i) => ({
            id: s.id * 100 + i, seq: i + 1, role, content,
            createdAt: `${(s.startedAt ?? "").slice(0, 10)}T${time}:00+09:00`,
            emotion: emotion && { dominant: emotion },
            riskLevel,
        })),
})

// 상담 체크리스트 (701만 있음. 나머지는 체크리스트가 없는 예전 상담)
const checklistItem = (id: number, label: string, answerType: string, rest: Partial<ChatChecklistItemDTO>): ChatChecklistItemDTO => ({
    id, itemId: id, itemKey: `mock_${id}`, label, answerType,
    instrument: null, itemNo: null, options: null, required: false, status: "pending", skipReason: null,
    value: null, score: null, evidenceMessageId: null, askCount: 0, ...rest,
})
const CHECKLIST_701 = [
    checklistItem(1, "잠들기 어려움", "boolean", { required: true, status: "done", value: { message_id: 70103, answer: true }, evidenceMessageId: 70103, askCount: 1 }),
    checklistItem(2, "기분 점수", "scale", { required: true, status: "done", options: { min: 0, max: 10 }, value: { message_id: 70107, answer: 3 }, evidenceMessageId: 70107, askCount: 1 }),
    checklistItem(3, "잠 못 들게 하는 마음", "text", { status: "done", value: { message_id: 70101, answer: "내일 회의 발표에서 실수할까 걱정" }, evidenceMessageId: 70101 }),
    checklistItem(4, "외로움", "boolean", { status: "skipped", skipReason: "user_declined", askCount: 1 }),
    checklistItem(5, "몸이 아픈 곳", "text", {}),
]
export const chatChecklist = (sessionId: number): ChatChecklistItemDTO[] => (sessionId === 701 ? CHECKLIST_701 : [])

// 개요 'AI 상담 요약 (최근 7일)' (mock 은 계산하지 않고 이 값을 돌려준다)
export const chatWeeklySummary: ChatWeeklySummaryDTO = {
    points: [
        "새벽 각성과 회의 불안이 반복적으로 나타남",
        "호흡법·산책을 시도했다고 언급함",
        "수면 관련 호소가 가장 많음",
    ],
    topics: ["수면", "직장", "불안"],
}
