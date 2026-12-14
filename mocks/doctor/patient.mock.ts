// mock: 환자 목록·헤더·척도·사전 문진·감정 리포트 (디자인 '환자 목록', '환자 상세' 샘플 값)
// 김민준(id 1) 외 환자의 상세 탭은 같은 샘플을 쓴다.
import {
    AssessmentTrendDTO, CareStatus, DoctorPatientDTO, EmotionReportDTO, Gender,
    Instrument, IntakeResultDTO, RiskLevel
} from "@/types/doctor/patient.type"

type Row = [
    name: string, gender: Gender, age: number, chartNo: string, risk: RiskLevel | null,
    phq9: number, change: number | null, openRisk: number, lastVisit: string | null,
    next: string | null, chat7d: number, status: CareStatus
]

// 디자인 1쪽에 보이는 10명 (디자인 순서 그대로)
const DESIGN_ROWS: Row[] = [
    ["김민준", "male", 23, "C-24-0112", "high", 13, -3, 1, "2026-11-12", "2026-11-28T09:00:00+09:00", 6, "active"],
    ["이서연", "female", 31, "C-24-0087", "medium", 18, 7, 1, "2026-11-20", "2026-11-27T10:00:00+09:00", 4, "active"],
    ["정하린", "female", 19, "C-25-0031", "high", 21, 2, 0, "2026-11-24", "2026-11-27T15:30:00+09:00", 9, "active"],
    ["최도윤", "male", 37, "C-24-0140", "medium", 12, 0, 0, "2026-11-13", "2026-11-27T11:00:00+09:00", 0, "active"],
    ["박지우", "female", 35, "C-25-0102", "low", 9, null, 0, null, "2026-11-27T14:00:00+09:00", 2, "first_scheduled"],
    ["한지호", "male", 45, "C-23-0219", "low", 8, -4, 0, "2026-11-27", "2026-12-11T08:30:00+09:00", 3, "active"],
    ["오유진", "female", 52, "C-23-0175", null, 5, -2, 0, "2026-11-27", "2026-12-18T08:00:00+09:00", 1, "active"],
    ["윤가은", "female", 28, "C-25-0044", "medium", 15, 3, 0, "2026-11-19", "2026-12-03T13:00:00+09:00", 5, "active"],
    ["서준혁", "male", 41, "C-24-0061", null, 4, -5, 0, "2026-11-06", null, 0, "active"],
    ["강다은", "female", 26, "C-25-0090", "low", 10, -1, 0, "2026-11-21", "2026-12-05T16:00:00+09:00", 3, "active"],
]

// 디자인 '전체 42 · 높음 3 · 주의 8 · 관찰 12 · 안정 19'에 맞춘 나머지 32명 (자동 생성)
const FAMILY = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오"]
const GIVEN = ["서준", "하윤", "도현", "지아", "예준", "수아", "시우", "지유", "주원", "서아", "건우", "하은", "우진", "민서", "선우", "채원"]
const EXTRA_RISK: (RiskLevel | null)[] = [
    "high", ...Array<RiskLevel>(5).fill("medium"), ...Array<RiskLevel>(9).fill("low"), ...Array<null>(17).fill(null)
]
const EXTRA_ROWS: Row[] = EXTRA_RISK.map((risk, i) => [
    FAMILY[i % FAMILY.length] + GIVEN[(i * 5) % GIVEN.length],
    i % 2 ? "male" : "female",
    20 + ((i * 7) % 45),
    `C-25-${String(110 + i).padStart(4, "0")}`,
    risk,
    risk === "high" ? 20 : risk === "medium" ? 14 : risk === "low" ? 9 : 4,
    (i % 3) - 1,
    0,
    `2026-11-${String(1 + (i % 20)).padStart(2, "0")}`,
    i % 4 ? `2026-12-${String(1 + (i % 25)).padStart(2, "0")}T10:00:00+09:00` : null,
    i % 5,
    "active",
])

export const patients: DoctorPatientDTO[] = [...DESIGN_ROWS, ...EXTRA_ROWS].map(
    ([name, gender, age, chartNo, riskLevel, latestPhq9, phq9Change, openRiskCount, lastVisitAt, nextAppointmentAt, chatCount7d, careStatus], i) => ({
        id: i + 1,
        name,
        gender,
        birthDate: `${2026 - age}-01-15`,
        riskLevel,
        appointment: nextAppointmentAt?.startsWith("2026-11-27")
            ? { appointmentId: 900 + i, scheduledAt: nextAppointmentAt, status: "waiting" }
            : null,
        chartNo,
        latestPhq9,
        phq9Change,
        openRiskCount,
        lastVisitAt,
        nextAppointmentAt,
        chatCount7d,
        careStatus,
    })
)

// 헤더 '재진 6회차 · 첫 진료 2026.08.21' [API 없음]
export const profileExtra: Record<number, { visitCount: number; firstVisitAt: string }> = {
    1: { visitCount: 6, firstVisitAt: "2026-08-21T11:00:00+09:00" },
}

// 척도 경과 (헤더 PHQ-9 13 ▼3 · GAD-7 12 · ISI 18, 개요 PHQ-9 경과 19 → 16 → 13)
export const assessments: Record<Instrument, AssessmentTrendDTO["points"]> = {
    phq9: [
        { assessedAt: "2026-10-14T09:12:00+09:00", totalScore: 19, severity: "moderately_severe" },
        { assessedAt: "2026-10-28T10:00:00+09:00", totalScore: 16, severity: "moderately_severe" },
        { assessedAt: "2026-11-11T10:30:00+09:00", totalScore: 13, severity: "moderate" },
    ],
    gad7: [{ assessedAt: "2026-11-11T10:30:00+09:00", totalScore: 12, severity: "moderate" }],
    isi: [{ assessedAt: "2026-11-11T10:30:00+09:00", totalScore: 18, severity: "moderate" }],
    bdi2: [],
}

const PHQ9_ITEMS = [
    "흥미나 즐거움 감소", "우울하거나 절망적인 기분", "잠들기 어렵거나 자주 깸", "피곤하고 기운이 없음", "식욕 변화",
    "자신이 실패자라는 느낌", "집중하기 어려움", "느려지거나 안절부절못함", "죽음이나 자해에 대한 생각",
]
const PHQ9_VALUES = [2, 3, 3, 2, 2, 2, 2, 2, 1]

export const intake: Omit<IntakeResultDTO, "patient"> = {
    sessionId: 501,
    status: "ended",
    startedAt: "2026-10-14T09:12:00+09:00",
    endedAt: "2026-10-14T09:26:00+09:00",
    scores: [
        { instrument: "phq9", totalScore: 19, severity: "moderate", assessedAt: "2026-10-14T09:26:00+09:00" },
        { instrument: "gad7", totalScore: 12, severity: "moderate", assessedAt: "2026-10-14T09:26:00+09:00" },
        { instrument: "isi", totalScore: 18, severity: "moderate", assessedAt: "2026-10-14T09:26:00+09:00" },
    ],
    answers: PHQ9_ITEMS.map((label, i) => ({
        itemKey: `phq9_${i + 1}`,
        label,
        instrument: "phq9",
        itemNo: i + 1,
        answerType: "scale",
        options: null,
        required: true,
        status: "done",
        skipReason: null,
        value: PHQ9_VALUES[i],
        score: PHQ9_VALUES[i],
    })),
    chiefComplaint: null,
    findings: null,
    contextSummary: null,
    history: [{ id: 501, status: "ended", startedAt: "2026-10-14T09:12:00+09:00" }],
}

// 감정 그래프: 10.15 ~ 11.11 (28일), 기록 14일, 평균 2.8, 부정 감정 64%(= 1 - joy), 새벽 16회
const MOODS = [3, 3, 2, 3, 2, 3, 4, 3, 2, 3, 2, 3, 3, 3]
const dayOf = (offset: number) => {
    const t = new Date(Date.UTC(2026, 9, 15 + offset))
    return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`
}

export const emotionReport: Omit<EmotionReportDTO, "patientId" | "period"> = {
    startDate: "2026-10-15",
    endDate: "2026-11-11",
    summary: { avgMoodScore: 2.8, moodChange: -0.3, recordedDays: 14, totalDays: 28, topEmotion: "anxiety" },
    dailyMoods: MOODS.map((moodScore, i) => ({ date: dayOf(i * 2), moodScore, moodTag: null })),
    weeklyEmotions: [0, 7, 14, 21].map((offset) => ({
        weekStart: dayOf(offset),
        total: 20,
        ratios: { joy: 0.36, anxiety: 0.3, sadness: 0.2, anger: 0.06, hurt: 0.05, embarrassment: 0.03 },
    })),
    keywords: [
        { keyword: "불안", count: 11 },
        { keyword: "피곤", count: 9 },
        { keyword: "무기력", count: 6 },
        { keyword: "평온", count: 4 },
    ],
    timeSlots: [
        { slot: "dawn", count: 16 },
        { slot: "morning", count: 4 },
        { slot: "afternoon", count: 3 },
        { slot: "evening", count: 5 },
    ],
}
