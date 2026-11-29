// 의사 웹 공통: 날짜 표시와 화면 라벨
// 시각 문자열은 서버가 KST(+09:00)로 내려주므로(backapp doctor_schema KstDateTime) 글자를 잘라 쓴다.
// Date 객체의 지역 시간대를 쓰지 않아 서버 렌더링과 브라우저 결과가 같다.
import { use } from "react"
import { io } from "next/cache"
import { useParams } from "next/navigation"
import { USE_MOCK } from "@/api/doctor/request"
import { AppointmentStatus } from "@/types/doctor/appointment.type"
import { Gender, RiskGrade, RiskLevel } from "@/types/doctor/patient.type"
import { RiskOrigin, RiskStatus } from "@/types/doctor/risk.type"
import { MemoCategory } from "@/types/doctor/memo.type"

/** mock 모드의 '오늘' = 디자인 날짜 */
export const MOCK_TODAY = "2026-11-27"

/** 오늘 날짜 (YYYY-MM-DD, KST). 실제 모드는 현재 시각을 읽으므로 Suspense 안에서 쓴다 */
export const useToday = (): string => {
    if (USE_MOCK) return MOCK_TODAY
    use(io()) // cacheComponents: 현재 시각을 읽기 전에 호출 (docs: functions/io)
    return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

/** 환자 상세 주소의 [patientId] (ID는 숫자) */
export const usePatientId = () => Number(useParams<{ patientId: string }>().patientId)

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

/** 두 시각 사이 분 */
export const minutesBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 60000)

/** 만 나이 */
export const ageOf = (birthDate: string | null | undefined, today: string) => {
    if (!birthDate) return null
    const age = +today.slice(0, 4) - +birthDate.slice(0, 4)
    return today.slice(5) < birthDate.slice(5) ? age - 1 : age
}

export const GENDER_LABEL: Record<Gender, string> = { male: "남", female: "여" }

/** RiskLevel | null → 화면 4단계 [가정: null = 안정] */
export const riskGrade = (level: RiskLevel | null | undefined): RiskGrade => level ?? "none"

export const RISK_GRADE_LABEL: Record<RiskGrade, string> = { high: "높음", medium: "주의", low: "관찰", none: "안정" }

export const RISK_ORIGIN_LABEL: Record<RiskOrigin, string> = {
    chat: "AI 상담", assessment: "자가검사", trend: "추세", inactive: "미접속"
}

export const RISK_STATUS_LABEL: Record<RiskStatus, string> = {
    open: "확인 대기", reviewed: "확인 완료", on_hold: "보류", escalated: "위기 대응"
}

export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
    booked: "예정", completed: "완료", cancelled: "취소", no_show: "노쇼", waiting: "대기", in_progress: "진료 중"
}

/** 디자인 표기 [가정]: clinic = 처방 */
export const MEMO_CATEGORY_LABEL: Record<MemoCategory, string> = { counsel: "상담", clinic: "처방" }

/** assessment_results.severity 값 → 화면 표기 (AI 권장 값, 임의결정 D-10) */
export const SEVERITY_LABEL: Record<string, string> = {
    minimal: "정상", mild: "경도", moderate: "중등도", moderately_severe: "중등도", severe: "중증"
}

export const INSTRUMENT_LABEL = { phq9: "PHQ-9", gad7: "GAD-7", isi: "ISI", bdi2: "BDI-II" } as const
export const INSTRUMENT_MAX = { phq9: 27, gad7: 21, isi: 28, bdi2: 63 } as const
