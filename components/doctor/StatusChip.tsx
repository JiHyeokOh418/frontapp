import { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { APPOINTMENT_STATUS_LABEL } from "@/lib/doctor"
import { AppointmentStatus } from "@/types/doctor/appointment.type"

export type ChipTone = "done" | "active" | "plan" | "wait" | "danger"

const TONE: Record<ChipTone, string> = {
    done: "bg-safe-bg text-safe",              // 완료, 진료 중(목록)
    active: "bg-brand text-white",             // 진료 중(오늘 예약)
    plan: "bg-brand-soft text-brand-strong",   // 예정, 초진 예정
    wait: "bg-tag-bg text-text-sub",           // 대기, 취소, 종결
    danger: "bg-risk-high-bg text-risk-high",  // 확인 대기
}

// 상태 칩 (완료·진료 중·대기·예정·취소·종결·확인 대기)
export default function StatusChip({ tone, children, className }: { tone: ChipTone; children: ReactNode; className?: string }) {
    return (
        <span className={cn("inline-block shrink-0 whitespace-nowrap rounded-r6 px-2 py-0.5 text-micro-s font-semibold", TONE[tone], className)}>
            {children}
        </span>
    )
}

const APPOINTMENT_TONE: Record<AppointmentStatus, ChipTone> = {
    booked: "plan", completed: "done", cancelled: "wait", no_show: "wait", waiting: "wait", in_progress: "active",
}

export function AppointmentStatusChip({ status, className }: { status: AppointmentStatus; className?: string }) {
    return <StatusChip tone={APPOINTMENT_TONE[status]} className={className}>{APPOINTMENT_STATUS_LABEL[status]}</StatusChip>
}
