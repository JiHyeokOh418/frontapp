"use client"

import { useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import Avatar from "@/components/doctor/Avatar"
import Card from "@/components/doctor/Card"
import PageHeader from "@/components/doctor/PageHeader"
import Skeleton from "@/components/doctor/Skeleton"
import { AppointmentStatusChip } from "@/components/doctor/StatusChip"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { addDays, apiErrorMessage, formatKoreanDate, formatTime, genderAge, useToday, weekday } from "@/lib/doctor"
import { useAppointments, useMonthAppointments, useRooms } from "@/hooks/doctor/useAppointment"
import { DoctorAppointmentDTO } from "@/types/doctor/appointment.type"
import AppointmentDetailDialog from "./AppointmentDetailDialog"
import AppointmentFormDialog from "./AppointmentFormDialog"

const WEEK = ["일", "월", "화", "수", "목", "금", "토"]
const VISIT_LABEL = { first: "초진", return: "재진" } as const
const MAX_CHIPS = 3   // 칸에 보이는 칩 수, 넘으면 '외 N건'
const NAV_BUTTON = "flex h-[30px] items-center justify-center rounded-r8 border border-line-strong bg-white text-text-body hover:bg-page"

const shiftMonth = (month: string, diff: number) => {
    const d = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7) - 1 + diff, 1))
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

/** 달력 칸: 그 달 1일이 든 주의 일요일부터, 말일이 든 주의 토요일까지 */
const monthCells = (month: string) => {
    const first = `${month}-01`
    const start = addDays(first, -WEEK.indexOf(weekday(first)))
    const last = addDays(`${shiftMonth(month, 1)}-01`, -1)
    const end = addDays(last, 6 - WEEK.indexOf(weekday(last)))
    const cells: string[] = []
    for (let d = start; d <= end; d = addDays(d, 1)) cells.push(d)
    return cells
}

type Dialog =
    | { type: "create" }
    | { type: "detail"; id: number }
    | { type: "reschedule"; appointment: DoctorAppointmentDTO }

// D1 일정 관리: 월 달력 + 고른 날짜의 예약 목록
// 주소: /dashboard/schedule?month=YYYY-MM&date=YYYY-MM-DD (새로고침·뒤로 가기에도 유지)
export default function ScheduleContainer() {
    const today = useToday()
    const router = useRouter()
    const pathname = usePathname()
    const params = useSearchParams()
    const month = params.get("month") ?? today.slice(0, 7)
    const date = params.get("date") ?? (today.startsWith(month) ? today : `${month}-01`)
    const [dialog, setDialog] = useState<Dialog | null>(null)

    const go = (nextMonth: string, nextDate: string) => router.replace(`${pathname}?month=${nextMonth}&date=${nextDate}`, { scroll: false })
    const moveMonth = (diff: number) => {
        const m = shiftMonth(month, diff)
        go(m, today.startsWith(m) ? today : `${m}-01`)
    }

    return (
        <div className="flex flex-col gap-4">
            <PageHeader title="일정 관리" description="한 달 예약을 보고 예약을 등록하거나 고칩니다." />
            <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4">
                <Card className="flex flex-col gap-3.5 rounded-r16 border border-line">
                    <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2">
                            <button type="button" aria-label="이전 달" onClick={() => moveMonth(-1)} className={cn(NAV_BUTTON, "w-[30px] text-heading-3")}>‹</button>
                            <h2 className="text-heading-3 text-text-strong">{+month.slice(0, 4)}년 {+month.slice(5, 7)}월</h2>
                            <button type="button" aria-label="다음 달" onClick={() => moveMonth(1)} className={cn(NAV_BUTTON, "w-[30px] text-heading-3")}>›</button>
                            <button type="button" onClick={() => go(today.slice(0, 7), today)} className={cn(NAV_BUTTON, "px-3 text-caption")}>오늘</button>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <div role="radiogroup" aria-label="보기" className="flex gap-1 rounded-full bg-page p-[3px]">
                                <button type="button" role="radio" aria-checked="true" className="h-[26px] rounded-full bg-text-strong px-3.5 text-caption font-semibold text-white">월</button>
                                {/* '주' 보기는 이번 범위가 아니다 → 비활성 */}
                                <button type="button" role="radio" aria-checked="false" disabled title="준비 중" className="h-[26px] cursor-not-allowed rounded-full px-3.5 text-caption text-text-sub">주</button>
                            </div>
                            <Button size="md" className="h-8 rounded-r10" onClick={() => setDialog({ type: "create" })}>+ 예약 등록</Button>
                        </div>
                    </div>
                    <MonthCalendar month={month} today={today} selected={date} onSelect={(d) => go(month, d)} onCreate={() => setDialog({ type: "create" })} />
                </Card>

                <DayList date={date} onOpen={(id) => setDialog({ type: "detail", id })} onCreate={() => setDialog({ type: "create" })} />
            </div>

            {dialog?.type === "create" && <AppointmentFormDialog mode="create" date={date < today ? today : date} onClose={() => setDialog(null)} />}
            {dialog?.type === "reschedule" && <AppointmentFormDialog mode="reschedule" appointment={dialog.appointment} onClose={() => setDialog(null)} />}
            {dialog?.type === "detail" && <DetailOpener date={date} id={dialog.id} setDialog={setDialog} />}
        </div>
    )
}

/** 상세 팝업: 목록의 최신 값(상태)을 넘긴다. 취소돼 목록에서 빠지면 닫힌다 */
function DetailOpener({ date, id, setDialog }: { date: string; id: number; setDialog: (d: Dialog | null) => void }) {
    const { data } = useAppointments(date)
    const appointment = data?.find((a) => a.appointmentId === id)
    if (!appointment) return null
    return (
        <AppointmentDetailDialog
            appointment={appointment}
            onReschedule={() => setDialog({ type: "reschedule", appointment })}
            onClose={() => setDialog(null)}
        />
    )
}

// 칸마다 'HH:MM 이름' 칩 (GET /doctor/appointments?month=, 취소 포함). 취소는 회색 줄그은 칩
function MonthCalendar({ month, today, selected, onSelect, onCreate }: {
    month: string; today: string; selected: string; onSelect: (d: string) => void; onCreate: () => void
}) {
    const { data, isPending, isError, error } = useMonthAppointments(month)

    return (
        <>
            {data?.length === 0 && (
                <div className="flex items-center justify-between rounded-r12 border border-dashed border-line-strong bg-surface-sub px-3.5 py-3">
                    <span className="text-body-s text-text-sub">이번 달에 등록된 예약이 없습니다.</span>
                    <button type="button" onClick={onCreate} className="text-body-s font-semibold text-brand-strong hover:underline">예약 등록하기</button>
                </div>
            )}
            {isError && <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(error)}</p>}
            <div aria-busy={isPending} aria-label={isPending ? "불러오는 중" : undefined}>
                <div className="grid grid-cols-7 border-b border-line">
                    {WEEK.map((w) => <div key={w} className="px-2 py-1.5 text-caption text-text-weak">{w}</div>)}
                </div>
                <div className="grid grid-cols-7">
                    {monthCells(month).map((d, i) => {
                        const day = data?.filter((a) => a.scheduledAt.startsWith(d)) ?? []
                        const inMonth = d.startsWith(month)
                        const isSelected = d === selected
                        return (
                            <button
                                key={d} type="button" onClick={() => onSelect(d)} aria-pressed={isSelected}
                                aria-label={`${formatKoreanDate(d)} ${day.length ? `예약 ${day.length}건` : "예약 없음"}`}
                                className={cn(
                                    "flex min-h-28 flex-col items-stretch gap-1 border-b border-line p-1.5 text-left",
                                    i % 7 !== 6 && "border-r border-r-tag-bg",
                                    isSelected ? "bg-brand-soft/60" : "hover:bg-surface-sub"
                                )}
                            >
                                <span className={cn(
                                    "flex h-6 items-center text-caption",
                                    d === today ? "w-6 justify-center rounded-full bg-brand font-bold text-white"
                                        : inMonth ? "pl-1 text-text-body" : "pl-1 text-text-weak/70"
                                )}>
                                    {+d.slice(8, 10)}
                                </span>
                                {isPending && inMonth && +d.slice(8, 10) % 3 === 1 && <Skeleton className="h-4 rounded-r6" />}
                                {day.slice(0, MAX_CHIPS).map((a) => (
                                    <span key={a.appointmentId} className={cn(
                                        "truncate rounded-r6 px-1.5 py-0.5 text-caption-s",
                                        a.status === "cancelled" ? "bg-tag-bg text-text-weak line-through"
                                            : a.kind === "psych_test" ? "bg-exam-bg text-exam-text" : "bg-brand-soft text-brand-strong"
                                    )}>
                                        {formatTime(a.scheduledAt)} {a.patient.name}
                                    </span>
                                ))}
                                {day.length > MAX_CHIPS && <span className="px-1.5 text-caption-s text-text-weak">외 {day.length - MAX_CHIPS}건</span>}
                            </button>
                        )
                    })}
                </div>
            </div>
            <div className="flex gap-3.5 text-caption text-text-sub">
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] border border-brand-tint bg-brand-soft" />진료</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] border border-exam-text/30 bg-exam-bg" />심리검사</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] border border-line-strong bg-tag-bg" />취소</span>
            </div>
        </>
    )
}

// 고른 날짜의 예약 (GET /doctor/appointments?date=, 취소 제외). 줄을 누르면 예약 상세
function DayList({ date, onOpen, onCreate }: { date: string; onOpen: (id: number) => void; onCreate: () => void }) {
    const today = useToday()
    const { data, isPending, isError, error } = useAppointments(date)
    const { data: rooms = [] } = useRooms()
    const roomName = (a: DoctorAppointmentDTO) => rooms.find((r) => r.id === a.roomId)?.name ?? a.roomName

    return (
        <Card className="flex flex-col gap-3 rounded-r16 border border-line">
            <div className="flex items-baseline justify-between">
                <h2 className="text-title text-text-strong">{formatKoreanDate(date)} 예약</h2>
                <span className="text-caption text-text-weak">{data ? `${data.length}건` : ""}</span>
            </div>
            {isPending && (
                <div aria-label="불러오는 중" aria-busy="true" className="flex flex-col gap-2.5">
                    {Array.from({ length: 5 }, (_, i) => (
                        <div key={i} className="flex items-center gap-2.5 px-1 py-2">
                            <Skeleton className="w-10" /><Skeleton className="size-8 rounded-full" /><Skeleton className="flex-1" />
                            <Skeleton className="h-[18px] w-[38px] rounded-full" />
                        </div>
                    ))}
                </div>
            )}
            {isError && <p role="alert" className="py-4 text-caption text-risk-high">{apiErrorMessage(error)}</p>}
            {data?.length === 0 && (
                <div className="flex flex-col items-center gap-2.5 py-10">
                    <p className="text-body-l text-text-sub">이 날짜에 예약이 없습니다.</p>
                    <Button size="md" variant="outline" className="h-8 rounded-r10 border-line-strong" onClick={onCreate}>+ 예약 등록</Button>
                </div>
            )}
            {!!data?.length && (
                <>
                    <ul>
                        {data.map((a) => (
                            <li key={a.appointmentId}>
                                <button type="button" onClick={() => onOpen(a.appointmentId)}
                                    className="flex w-full items-center gap-2.5 border-b border-line px-1 py-[11px] text-left hover:bg-surface-sub">
                                    <span className="w-11 text-body-m-bold text-text-strong">{formatTime(a.scheduledAt)}</span>
                                    <Avatar name={a.patient.name} className="size-8 text-caption-s" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-body-l font-semibold text-text-strong">
                                            {a.patient.name} <span className="text-caption font-normal text-text-weak">{genderAge(a.patient, today)}</span>
                                        </span>
                                        <span className="block truncate text-caption text-text-weak">
                                            {[a.visitType && VISIT_LABEL[a.visitType], a.kind === "psych_test" && "심리검사", roomName(a)].filter(Boolean).join(" · ")}
                                        </span>
                                    </span>
                                    <AppointmentStatusChip status={a.status} />
                                </button>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-1 text-caption text-text-weak">줄을 누르면 예약 상세가 열립니다.</p>
                </>
            )}
        </Card>
    )
}
