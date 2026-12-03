import StatusChip from "@/components/doctor/StatusChip"
import { REQUEST_TYPE_LABEL, VERIFICATION_STATUS_LABEL } from "@/lib/admin"
import { VerificationStatus } from "@/types/doctor/verification.type"
import { VerificationRequestType } from "@/types/admin/verification.type"

// 관리자 칩: 의사 웹 StatusChip 을 그대로 쓰고 글자 크기(10.5px)와 '대기' 색만 덮어 쓴다
const SIZE = "text-micro"

export function VerificationStatusChip({ status }: { status: VerificationStatus }) {
    const label = VERIFICATION_STATUS_LABEL[status]
    if (status === "approved") return <StatusChip tone="done" className={SIZE}>{label}</StatusChip>
    if (status === "rejected") return <StatusChip tone="danger" className={SIZE}>{label}</StatusChip>
    return <StatusChip tone="wait" className={`${SIZE} bg-risk-medium-bg text-risk-medium-text`}>{label}</StatusChip>
}

export function RequestTypeChip({ type }: { type: VerificationRequestType }) {
    return <StatusChip tone={type === "owner" ? "plan" : "wait"} className={SIZE}>{REQUEST_TYPE_LABEL[type]}</StatusChip>
}

/** 병원·의사 상태: 정상 / 정지 */
export function SuspendChip({ suspended }: { suspended: boolean }) {
    return <StatusChip tone={suspended ? "danger" : "done"} className={SIZE}>{suspended ? "정지" : "정상"}</StatusChip>
}

/** 오너 표시 (소속 의사 표, 오너 바꾸기 목록) */
export function OwnerChip({ children = "오너" }: { children?: string }) {
    return <StatusChip tone="plan" className={SIZE}>{children}</StatusChip>
}
