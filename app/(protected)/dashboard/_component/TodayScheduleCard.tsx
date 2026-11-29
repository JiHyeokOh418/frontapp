"use client"

import Card from "@/components/doctor/Card"
import { AppointmentStatusChip } from "@/components/doctor/StatusChip"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ageOf, formatTime, GENDER_LABEL } from "@/lib/doctor"
import { useAppointments } from "@/hooks/doctor/useAppointment"
import { useDashboardSummary } from "@/hooks/doctor/useDashboard"

const VISIT_LABEL = { first: "초진", return: "재진" } as const

// 오늘 예약 일정: GET /doctor/appointments?date= (진료 중인 줄 강조)
export default function TodayScheduleCard({ today }: { today: string }) {
    const { data: appointments = [] } = useAppointments(today)
    const { data: summary } = useDashboardSummary(today)

    return (
        <Card className="flex flex-col">
            <div className="mb-2.5 flex items-baseline justify-between">
                <h3 className="text-title">오늘 예약 일정</h3>
                <span className="text-micro text-text-weak">{summary?.todayCount ?? appointments.length}건</span>
            </div>
            <div className="flex flex-col gap-[3px]">
                {appointments.map((a) => {
                    const now = a.status === "in_progress"
                    const age = ageOf(a.patient.birthDate, today)
                    const who = [a.patient.gender && GENDER_LABEL[a.patient.gender], age !== null && `${age}세`].filter(Boolean).join("·")
                    const sub = [a.visitType && VISIT_LABEL[a.visitType], a.kind === "psych_test" && "심리검사", a.roomName]
                        .filter(Boolean).join("·")
                    return (
                        <div key={a.appointmentId} className={cn("flex h-11 items-center gap-3 rounded-r8 px-2.5", now && "bg-brand-soft")}>
                            <span className={cn("w-[38px] text-caption font-bold", now ? "text-brand-strong" : "text-text-strong")}>
                                {formatTime(a.scheduledAt)}
                            </span>
                            <span className={cn("h-[30px] w-0.5", now && "bg-brand")} />
                            <div className="min-w-0 flex-1">
                                <div className="truncate text-body-s font-bold">
                                    {a.patient.name} {who && <span className="text-micro-s font-normal text-text-weak">{who}</span>}
                                </div>
                                {sub && <div className="mt-px text-micro-s text-text-weak">{sub}</div>}
                            </div>
                            <AppointmentStatusChip status={a.status} />
                        </div>
                    )
                })}
            </div>
            {/* 전체 예약 보기: 일정 관리 화면 없음 → 준비 중 */}
            <Button size="md" variant="outline" disabled title="준비 중" className="mt-3.5 w-full border-border-input disabled:opacity-100">
                전체 예약 보기
            </Button>
        </Card>
    )
}
