// 의사 웹 공통: 날짜 표시와 화면 라벨
// 시각 문자열은 서버가 KST(+09:00)로 내려주므로(backapp doctor_schema KstDateTime) 글자를 잘라 쓴다.
// Date 객체의 지역 시간대를 쓰지 않아 서버 렌더링과 브라우저 결과가 같다.
import { use } from "react"
import { io } from "next/cache"
import { useParams } from "next/navigation"
import { USE_MOCK } from "@/api/client"
import { AppointmentStatus } from "@/types/doctor/appointment.type"
import { EmotionType, Gender, IntakeAnswerDTO, RiskGrade, RiskLevel } from "@/types/doctor/patient.type"
import { RiskEventActionDTO, RiskOrigin, RiskStatus } from "@/types/doctor/risk.type"

/** mock 모드의 '오늘' = 디자인 날짜 */
export const MOCK_TODAY = "2026-11-27"

/** mock 모드의 지금 시각 (MOCK_TODAY + 지금 시:분, KST) */
export const mockNow = () => `${MOCK_TODAY}T${new Date().toTimeString().slice(0, 5)}:00+09:00`

/** 오늘 날짜 (YYYY-MM-DD, KST). 실제 모드는 현재 시각을 읽으므로 Suspense 안에서 쓴다 */
export const useToday = (): string => {
    if (USE_MOCK) return MOCK_TODAY
    use(io()) // cacheComponents: 현재 시각을 읽기 전에 호출 (docs: functions/io)
    return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

/** 환자 상세 주소의 [patientId] (ID는 숫자) */
export const usePatientId = () => Number(useParams<{ patientId: string }>().patientId)

/** AI 상담 전체 대화 기록 주소 (AI 상담 탭, 위험 감지 '대화 맥락'에서 연결) */
export const chatHistoryHref = (patientId: number, sessionId: number) => `/dashboard/patients/${patientId}/counsel/${sessionId}`

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"]
const pad = (n: number) => String(n).padStart(2, "0")

const parts = (iso: string) => ({ y: iso.slice(0, 4), m: iso.slice(5, 7), d: iso.slice(8, 10), time: iso.slice(11, 16) })

export const weekday = (iso: string) => {
    const { y, m, d } = parts(iso)
    return WEEKDAYS[new Date(Date.UTC(+y, +m - 1, +d)).getUTCDay()]
}

/** 11.27 */
export const formatMD = (iso: string) => `${parts(iso).m}.${parts(iso).d}`
/** 01:12 */
export const formatTime = (iso: string) => parts(iso).time
/** 11.27 01:12 */
export const formatMDTime = (iso: string) => `${formatMD(iso)} ${formatTime(iso)}`
/** 11.27 (금) 00:48 */
export const formatMDWeekTime = (iso: string) => `${formatMD(iso)} (${weekday(iso)}) ${formatTime(iso)}`
/** 2026.11.28 (토) 09:00 */
export const formatFullDateTime = (iso: string) => {
    const { y, m, d, time } = parts(iso)
    return `${y}.${m}.${d} (${weekday(iso)}) ${time}`
}
/** 2026-11-27 (금) */
export const formatDateWeek = (date: string) => `${date} (${weekday(date)})`
/** 2026.08.21 */
export const formatDotDate = (iso: string) => `${parts(iso).y}.${parts(iso).m}.${parts(iso).d}`

/** 오늘 01:12 / 어제 22:40 / 11.24 09:00 */
export const formatRelative = (iso: string, today: string) => {
    const day = iso.slice(0, 10)
    if (day === today) return `오늘 ${formatTime(iso)}`
    if (day === addDays(today, -1)) return `어제 ${formatTime(iso)}`
    return formatMDTime(iso)
}

/** 날짜 더하기 (YYYY-MM-DD) */
export const addDays = (date: string, days: number) => {
    const { y, m, d } = parts(date)
    const t = new Date(Date.UTC(+y, +m - 1, +d + days))
    return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`
}

/** "2026-12" 에서 diff 달 이동 → "2027-01" */
export const shiftMonth = (month: string, diff: number) => {
    const t = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7) - 1 + diff, 1))
    return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}`
}

/** 두 시각 사이 분 */
export const minutesBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 60000)

/** 상담 시간 'N분' (진행 중이면 빈 문자열) */
export const sessionDuration = (s: { startedAt: string | null; endedAt: string | null }) =>
    s.startedAt && s.endedAt ? `${minutesBetween(s.startedAt, s.endedAt)}분` : ""

/** 만 나이 */
export const ageOf = (birthDate: string | null | undefined, today: string) => {
    if (!birthDate) return null
    const age = +today.slice(0, 4) - +birthDate.slice(0, 4)
    return today.slice(5) < birthDate.slice(5) ? age - 1 : age
}

export const GENDER_LABEL: Record<Gender, string> = { male: "남", female: "여" }

/** '남·23세' (없는 값은 빠진다) */
export const genderAge = (p: { gender?: Gender | null; birthDate?: string | null }, today: string) => {
    const age = ageOf(p.birthDate, today)
    return [p.gender && GENDER_LABEL[p.gender], age !== null && `${age}세`].filter(Boolean).join("·")
}

/** RiskLevel | null → 화면 4단계 [가정: null = 안정] */
export const riskGrade = (level: RiskLevel | null | undefined): RiskGrade => level ?? "none"

export const RISK_GRADE_LABEL: Record<RiskGrade, string> = { high: "높음", medium: "주의", low: "관찰", none: "안정" }

export const EMOTION_LABEL: Record<EmotionType, string> = {
    anger: "분노", joy: "기쁨", anxiety: "불안", embarrassment: "당황", sadness: "슬픔", hurt: "상처"
}

export const RISK_ORIGIN_LABEL: Record<RiskOrigin, string> = {
    chat: "AI 상담", assessment: "자가검사", trend: "추세", inactive: "미접속"
}

/** risk_events.category 값 → 화면 표기 (F6 판단·위험 감지 배치). 모르는 값은 원래 값 그대로 [가정: 한글 표기] */
export const RISK_CATEGORY_LABEL: Record<string, string> = {
    suicidal_method: "자살 방법 언급", suicidal_ideation: "자살 생각", hopelessness: "절망감", distress: "고통 호소",
    classifier: "모델 판단", assessment_jump: "자가검사 급상승", rising: "위험 추세 상승",
    medium_3days: "주의 3일 연속", inactive_7days: "7일 미접속",
}

export const RISK_STATUS_LABEL: Record<RiskStatus, string> = {
    open: "확인 대기", reviewed: "확인 완료", on_hold: "보류", escalated: "위기 대응"
}

/** 위험 감지 처리 기록 표기 (환자 상세 위험 탭, 위험 알림 화면) */
export const RISK_ACTION_LABEL: Record<RiskEventActionDTO["action"], string> = {
    safety_question: "위기 안내 자동 발송", notify_doctor: "담당의 알림", review: "확인 완료",
    hold: "보류", escalate: "위기 대응 요청", note: "메모",
}

export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
    booked: "예정", completed: "완료", cancelled: "취소", no_show: "노쇼", waiting: "대기", in_progress: "진료 중"
}

/** assessment_results.severity 값 → 화면 표기 (AI 권장 값, 임의결정 D-10) */
export const SEVERITY_LABEL: Record<string, string> = {
    minimal: "정상", mild: "경도", moderate: "중등도", moderately_severe: "중등도", severe: "중증"
}

export const INSTRUMENT_LABEL = { phq9: "PHQ-9", gad7: "GAD-7", isi: "ISI", bdi2: "BDI-II" } as const
export const INSTRUMENT_MAX = { phq9: 27, gad7: 21, isi: 28, bdi2: 63 } as const

/** session_checklist.skip_reason → 화면 표기 */
export const SKIP_REASON_LABEL: Record<string, string> = {
    user_declined: "환자가 답변을 원하지 않음", not_applicable: "해당 없음", unclear: "답변이 불분명함"
}

/** 체크리스트 답 → 화면 문구. 상담에서 저장한 값은 {message_id, answer}, 시드 값은 답 그대로다. 보여 줄 답이 없으면 null */
export const checklistAnswerText = ({ answerType, options, value }: Pick<IntakeAnswerDTO, "answerType" | "options" | "value">): string | null => {
    const answer = value && typeof value === "object" && "answer" in value ? value.answer : value
    if (typeof answer === "boolean") return answer ? "예" : "아니오"
    if (typeof answer === "number") {
        const max = answerType === "scale" && options && typeof options === "object" && "max" in options ? options.max : null
        return typeof max === "number" ? `${answer} / ${max}점` : `${answer}`
    }
    return typeof answer === "string" && answer ? answer : null
}

/** 오류 문구: doctorRequest 오류 메시지 끝의 상태 코드로 고른다 (백엔드 오류는 {detail} 이라 문구를 그대로 쓰지 않는다) */
const ERROR_BY_STATUS: Record<string, string> = {
    "400": "입력한 값을 확인해 주세요. (지난 시각이거나 시간 순서가 맞지 않을 수 있어요)",
    "403": "권한이 없습니다.",
    "404": "대상을 찾을 수 없습니다.",
    "409": "이미 처리됐거나 지금 상태에서는 할 수 없습니다. 목록을 새로 불러옵니다.",
}
export const errorStatus = (error: unknown) => error instanceof Error ? (error.message.split(" ").pop() ?? "") : ""
export const apiErrorMessage = (error: unknown) =>
    ERROR_BY_STATUS[errorStatus(error)] ?? (error instanceof Error && !/\d{3}$/.test(error.message) && !error.message.startsWith("backendFetch")
        ? error.message      // mock 오류 문구
        : "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.")

/** 'YYYY-MM-DD' + 'HH:MM' → 서버로 보낼 KST 시각 */
export const toKstIso = (date: string, time: string) => `${date}T${time}:00+09:00`

/** 12월 7일 (월) */
export const formatKoreanDate = (date: string) => `${+date.slice(5, 7)}월 ${+date.slice(8, 10)}일 (${weekday(date)})`
/** 2026-12-03 10:20 */
export const formatDateTime = (iso: string) => `${iso.slice(0, 10)} ${formatTime(iso)}`

/** <input type="datetime-local"> 값 ↔ 서버 KST 시각 */
/** KST 시각에서 minutes 분 앞 KST 시각 (알림 프리셋) */
export const kstMinusMinutes = (iso: string, minutes: number) =>
    new Date(Date.parse(iso) - (minutes - 9 * 60) * 60000).toISOString().slice(0, 19) + "+09:00"
