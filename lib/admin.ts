// 관리자 웹 공통: 로그인 표시, 날짜 표시, 라벨, 오류 문구
import { use } from "react"
import { io } from "next/cache"
import { USE_MOCK } from "@/api/client"
import { AdminApiError } from "@/api/admin/request"
import { VerificationStatus } from "@/types/doctor/verification.type"
import { VerificationRequestType } from "@/types/admin/verification.type"

/**
 * 관리자 로그인 표시 (sessionStorage).
 * A1 소셜 버튼을 누를 때 저장 → 백엔드가 '/'로 돌려보내면 AuthRedirect 가 보고 /admin 으로 보낸다.
 * 의사 로그인·가입 버튼(SocialButtons)을 누르면 지운다.
 */
export const ADMIN_LOGIN_FLAG = "mindbridge:admin-login"

/** mock 모드의 '오늘' = 관리자 디자인 날짜 */
export const ADMIN_MOCK_TODAY = "2026-12-02"

/** 오늘 날짜 (YYYY-MM-DD, KST). 실제 모드는 현재 시각을 읽으므로 Suspense 안에서 쓴다 */
export const useAdminToday = (): string => {
    if (USE_MOCK) return ADMIN_MOCK_TODAY
    use(io()) // cacheComponents: 현재 시각을 읽기 전에 호출 (docs: functions/io)
    return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

const HAS_ZONE = /(Z|[+-]\d{2}:?\d{2})$/i

/**
 * 2026.12.01 (한국 시간)
 * admin 스키마는 KstDateTime 이 아니라 시간대가 붙어 올 수 있다 → 붙어 있으면 KST 로 바꾼다.
 * [가정] 시간대가 없는 문자열은 이미 KST 로 본다.
 */
export const formatKstDate = (iso: string | null | undefined) => {
    if (!iso) return "—"
    const kst = HAS_ZONE.test(iso) ? new Date(Date.parse(iso) + 9 * 3600 * 1000).toISOString() : iso
    return `${kst.slice(0, 4)}.${kst.slice(5, 7)}.${kst.slice(8, 10)}`
}

export const VERIFICATION_STATUS_LABEL: Record<VerificationStatus, string> = {
    pending: "대기", approved: "승인", rejected: "반려",
}

export const REQUEST_TYPE_LABEL: Record<VerificationRequestType, string> = {
    doctor: "일반 의사", owner: "오너",
}

/** 상태 코드 → 문구. 화면마다 409·404 등을 덮어 쓴다 */
const DEFAULT_ERROR: Record<number, string> = {
    403: "관리자 권한이 없어요. 다시 로그인해 주세요.",
}
const FALLBACK_ERROR = "처리하지 못했어요. 잠시 후 다시 시도해 주세요."

export const adminErrorMessage = (error: unknown, messages: Record<number, string> = {}) => {
    const status = error instanceof AdminApiError ? error.status : 0
    return messages[status] ?? DEFAULT_ERROR[status] ?? FALLBACK_ERROR
}

/** 조회 실패가 403 인지 (관리자 아님 → A2) */
export const isForbidden = (error: unknown) => error instanceof AdminApiError && error.status === 403
