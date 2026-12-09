"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ClipboardList } from "lucide-react"
import Avatar from "@/components/doctor/Avatar"
import Card from "@/components/doctor/Card"
import PageHeader from "@/components/doctor/PageHeader"
import Skeleton from "@/components/doctor/Skeleton"
import { AppointmentStatusChip } from "@/components/doctor/StatusChip"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { addDays, apiErrorMessage, formatKoreanDate, formatTime, genderAge, shiftMonth, useToday, weekday } from "@/lib/doctor"
import { useAppointment, useAppointments, useAppointmentsInRange } from "@/hooks/doctor/useAppointment"
import { DoctorAppointmentDTO } from "@/types/doctor/appointment.type"
import { AdminDialog } from "@/app/admin/(console)/_component/Dialog"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import AppointmentDetailDialog from "./AppointmentDetailDialog"
import AppointmentFormDialog from "./AppointmentFormDialog"

const WEEK = ["일", "월", "화", "수", "목", "금", "토"]
const VISIT_LABEL = { first: "초진", return: "재진" } as const
const NAV_BUTTON = "flex h-[30px] items-center justify-center rounded-r8 border border-line-strong bg-white text-text-body hover:bg-page"
const MONTH_CHIPS = 3   // 월 달력 칸에 보이는 예약 수 (넘으면 '+N건')

type View = "month" | "week"
const VIEW_LABEL: Record<View, string> = { month: "월", week: "주" }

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

/** 주 칸: date 가 든 주의 일요일부터 토요일까지 */
const weekCells = (date: string) => WEEK.map((_, i) => addDays(date, i - WEEK.indexOf(weekday(date))))

/** 12월 6일 */
const formatMonthDay = (date: string) => `${+date.slice(5, 7)}월 ${+date.slice(8, 10)}일`

/** 날짜별로 묶기 */
const groupByDate = (items: DoctorAppointmentDTO[]) => {
    const byDate = new Map<string, DoctorAppointmentDTO[]>()
    items.forEach((a) => byDate.set(a.scheduledAt.slice(0, 10), [...(byDate.get(a.scheduledAt.slice(0, 10)) ?? []), a]))
    return byDate
}

/**
 * 예약 칩: 왼쪽 색 막대로 종류(진료 / 심리검사 / 취소)를 나누고 글자는 진하게 (구글 캘린더식 이벤트 칩)
 * 취소는 회색 막대·흐린 글자·취소선
 */
const chipClass = (a: DoctorAppointmentDTO) => cn(
    "truncate rounded-r6 border-l-[3px] px-1.5 py-0.5 text-left text-caption",
    a.status === "cancelled" ? "border-line-strong bg-tag-bg text-text-weak line-through"
        : a.kind === "psych_test" ? "border-exam-text bg-exam-bg text-text-strong" : "border-brand bg-brand-soft text-text-strong"
)

/** 심리검사 표시 아이콘: 색만으로 종류를 나누지 않게 함께 붙인다 */
const ExamIcon = () => <ClipboardList size={11} strokeWidth={2.4} aria-hidden="true" className="mr-0.5 inline shrink-0 align-[-1px]" />

/** 날짜 숫자: 오늘은 채운 파란 원 (고른 날짜의 파란 테두리와 겹치지 않게 모양을 나눈다) */
const dayNumberClass = (isToday: boolean) => cn(
    "flex size-7 shrink-0 items-center justify-center rounded-full",
    isToday ? "bg-brand font-bold text-white" : "text-text-strong"
)

/** 고른 날짜: 칸 안쪽 파란 테두리 (오늘은 아래 연한 테두리를 쓴다) */
const SELECTED = "ring-2 ring-inset ring-brand"

/** 오늘 칸: 연한 파란 배경과 연한 파란 테두리 */
const TODAY_CELL = "bg-brand-soft/40 ring-1 ring-inset ring-brand-line"

type Dialog =
    | { type: "create" }
    | { type: "detail"; id: number }
    | { type: "reschedule"; appointment: DoctorAppointmentDTO }

// D1 일정 관리: 월·주 달력 + 고른 날짜의 예약 목록
// 주소: /dashboard/schedule?view=month|week&month=YYYY-MM&date=YYYY-MM-DD (새로고침·뒤로 가기에도 유지)
export default function ScheduleContainer() {
    const today = useToday()
    const router = useRouter()
    const pathname = usePathname()
    const params = useSearchParams()
    const view: View = params.get("view") === "week" ? "week" : "month"
    const month = params.get("month") ?? today.slice(0, 7)
    const date = params.get("date") ?? (today.startsWith(month) ? today : `${month}-01`)
    const [dialog, setDialog] = useState<Dialog | null>(null)

    const go = (nextDate: string, nextView: View = view) =>
        router.replace(`${pathname}?view=${nextView}&month=${nextDate.slice(0, 7)}&date=${nextDate}`, { scroll: false })
    const move = (diff: number) => {
        if (view === "week") return go(addDays(date, diff * 7))
        const m = shiftMonth(month, diff)
        go(today.startsWith(m) ? today : `${m}-01`)
    }
    const week = weekCells(date)
    const title = view === "month"
        ? `${+month.slice(0, 4)}년 ${+month.slice(5, 7)}월`
        : `${formatMonthDay(week[0])} – ${formatMonthDay(week[6])}`
    const openDetail = (id: number) => setDialog({ type: "detail", id })

    return (
        <div className="flex flex-col gap-4">
            <PageHeader title="일정 관리" description="한 달·한 주 예약을 보고 예약을 등록하거나 고칩니다." />
            <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4">
                <Card className="flex flex-col gap-3.5 rounded-r16 border border-line">
                    <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2">
                            <button type="button" aria-label={view === "month" ? "이전 달" : "이전 주"} onClick={() => move(-1)} className={cn(NAV_BUTTON, "w-[30px] text-heading-3")}>‹</button>
                            <h2 className="text-heading-3 text-text-strong">{title}</h2>
                            <button type="button" aria-label={view === "month" ? "다음 달" : "다음 주"} onClick={() => move(1)} className={cn(NAV_BUTTON, "w-[30px] text-heading-3")}>›</button>
                            <button type="button" onClick={() => go(today)} className={cn(NAV_BUTTON, "px-3 text-caption")}>오늘</button>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <div role="radiogroup" aria-label="보기" className="flex gap-1 rounded-full bg-page p-[3px]">
                                {(Object.keys(VIEW_LABEL) as View[]).map((v) => (
                                    <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => go(date, v)}
                                        className={cn("h-[26px] rounded-full px-3.5 text-caption", view === v ? "bg-text-strong font-semibold text-white" : "text-text-sub")}>
                                        {VIEW_LABEL[v]}
                                    </button>
                                ))}
                            </div>
                            <Button size="md" className="h-8 rounded-r10" onClick={() => setDialog({ type: "create" })}>+ 예약 등록</Button>
                        </div>
                    </div>
                    {view === "month"
                        ? <MonthCalendar month={month} today={today} selected={date} onSelect={go} onCreate={() => setDialog({ type: "create" })} />
                        : <WeekCalendar days={week} today={today} selected={date} onSelect={go} onOpen={openDetail} />}
                    <div className="flex gap-3.5 text-caption text-text-sub">
                        <span className="flex items-center gap-1.5"><span className="h-3 w-2.5 rounded-[3px] border-l-[3px] border-brand bg-brand-soft" />진료</span>
                        <span className="flex items-center gap-1.5"><span className="h-3 w-2.5 rounded-[3px] border-l-[3px] border-exam-text bg-exam-bg" /><ExamIcon />심리검사</span>
                        <span className="flex items-center gap-1.5"><span className="h-3 w-2.5 rounded-[3px] border-l-[3px] border-line-strong bg-tag-bg" />취소</span>
                    </div>
                </Card>

                <DayList date={date} onOpen={openDetail} onCreate={() => setDialog({ type: "create" })} />
            </div>

            {/* 환자 진료 예약은 진료 요청(새 환자)·환자 상세(담당 환자)에서만 등록한다 (12-09 결정 D6) */}
            {dialog?.type === "create" && (
                <AdminDialog
                    title="환자 예약은 다른 화면에서 등록해요"
                    description="새 환자는 진료 요청 화면에서 예약을 확정하고, 담당 환자는 환자 상세에서 예약을 추가해요."
                    pending={false}
                    onClose={() => setDialog(null)}
                    // 이동할 때 닫는다: 떠난 화면이 숨겨진 채 남아 열린 모달이 다음 화면 클릭을 막는다
                    footer={<>
                        <Link href="/dashboard/requests?tab=connected" onClick={() => setDialog(null)} className={adminButton("secondary")}>진료 요청 화면</Link>
                        <Link href="/dashboard/patients" onClick={() => setDialog(null)} className={adminButton("primary")}>환자 목록</Link>
                    </>}
                />
            )}
            {dialog?.type === "reschedule" && <AppointmentFormDialog mode="reschedule" appointment={dialog.appointment} onClose={() => setDialog(null)} />}
            {dialog?.type === "detail" && <DetailOpener id={dialog.id} setDialog={setDialog} />}
        </div>
    )
}

/** 상세 팝업: 예약 1건(GET /doctor/appointments/{id})을 받은 뒤 연다 */
function DetailOpener({ id, setDialog }: { id: number; setDialog: (d: Dialog | null) => void }) {
    const { data } = useAppointment(id)
    if (!data) return null
    return (
        <AppointmentDetailDialog
            appointment={data}
            onReschedule={() => setDialog({ type: "reschedule", appointment: data })}
            onClose={() => setDialog(null)}
        />
    )
}

// 월 달력: 보이는 6주 칸의 예약(GET /doctor/appointments/range, 취소 포함)을 'HH:MM 이름' 칩으로 보여 준다
// 칸을 누르면 그 날짜를 고르고, 오른쪽 목록에서 예약을 연다
function MonthCalendar({ month, today, selected, onSelect, onCreate }: {
    month: string; today: string; selected: string; onSelect: (d: string) => void; onCreate: () => void
}) {
    const cells = monthCells(month)
    const { data, isPending, isError, error } = useAppointmentsInRange(cells[0], cells[cells.length - 1])
    const byDate = groupByDate(data ?? [])

    return (
        <>
            {data && !data.some((a) => a.scheduledAt.startsWith(month) && a.status !== "cancelled") && (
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
                    {cells.map((d, i) => {
                        const items = byDate.get(d) ?? []
                        const active = items.filter((a) => a.status !== "cancelled").length
                        const inMonth = d.startsWith(month)
                        const isSelected = d === selected
                        const isToday = d === today
                        return (
                            <button
                                key={d} type="button" onClick={() => onSelect(d)} aria-pressed={isSelected}
                                aria-current={isToday ? "date" : undefined}
                                aria-label={`${formatKoreanDate(d)}${isToday ? " 오늘" : ""}${active ? ` 예약 ${active}건` : " 예약 없음"}`}
                                className={cn(
                                    "flex min-h-28 min-w-0 flex-col items-stretch gap-1 border-b border-line p-1.5 text-left",
                                    i % 7 !== 6 && "border-r border-r-tag-bg",
                                    isToday ? TODAY_CELL : !inMonth && "bg-surface-sub/70",
                                    isSelected && !isToday ? SELECTED : "hover:bg-surface-sub"
                                )}
                            >
                                <span className={cn("flex items-center gap-1 text-caption", !inMonth && "opacity-50")}>
                                    <span className={dayNumberClass(isToday)}>{+d.slice(8, 10)}</span>
                                    {isToday && <span className="text-caption-s font-bold text-brand-strong">오늘</span>}
                                </span>
                                {isPending && inMonth && +d.slice(8, 10) % 3 === 1 && <Skeleton className="h-4 rounded-r6" />}
                                {items.slice(0, MONTH_CHIPS).map((a) => (
                                    <span key={a.appointmentId} aria-hidden="true" className={chipClass(a)}>
                                        {a.kind === "psych_test" && <ExamIcon />}
                                        <span className="font-semibold tabular-nums">{formatTime(a.scheduledAt)}</span> {a.patient.name}
                                    </span>
                                ))}
                                {items.length > MONTH_CHIPS && (
                                    <span aria-hidden="true" className="pl-1 text-caption font-semibold text-text-sub">+{items.length - MONTH_CHIPS}건 더</span>
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>
        </>
    )
}

// 주 달력: 한 주 7일의 예약(GET /doctor/appointments/range, 취소 포함)을 모두 보여 준다
// 날짜 머리를 누르면 그 날짜를 고르고, 예약을 누르면 예약 상세가 열린다
function WeekCalendar({ days, today, selected, onSelect, onOpen }: {
    days: string[]; today: string; selected: string; onSelect: (d: string) => void; onOpen: (id: number) => void
}) {
    const { data, isPending, isError, error } = useAppointmentsInRange(days[0], days[6])
    const byDate = groupByDate(data ?? [])

    return (
        <>
            {isError && <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(error)}</p>}
            <div aria-busy={isPending} aria-label={isPending ? "불러오는 중" : undefined} className="grid grid-cols-7 border-t border-line">
                {days.map((d, i) => {
                    const items = byDate.get(d) ?? []
                    const isSelected = d === selected
                    const isToday = d === today
                    return (
                        <div key={d} className={cn(
                            "flex min-h-[420px] min-w-0 flex-col",
                            i % 7 !== 6 && "border-r border-r-tag-bg",
                            isToday && TODAY_CELL,
                            isSelected && !isToday && SELECTED
                        )}>
                            <button type="button" onClick={() => onSelect(d)} aria-pressed={isSelected}
                                aria-current={isToday ? "date" : undefined} aria-label={`${formatKoreanDate(d)}${isToday ? " 오늘" : ""}`}
                                className="flex flex-col items-center gap-0.5 border-b border-line py-2 hover:bg-surface-sub">
                                <span className={cn("text-caption", isToday ? "font-bold text-brand-strong" : "text-text-weak")}>{WEEK[i]}{isToday && " · 오늘"}</span>
                                <span className={cn(dayNumberClass(isToday), "text-body-m-bold")}>{+d.slice(8, 10)}</span>
                            </button>
                            <ul className="flex flex-col gap-1 p-1.5">
                                {isPending && <li><Skeleton className="h-9 rounded-r6" /></li>}
                                {items.map((a) => (
                                    <li key={a.appointmentId}>
                                        <button type="button" onClick={() => onOpen(a.appointmentId)}
                                            aria-label={`${formatTime(a.scheduledAt)} ${a.patient.name ?? ""} 예약 상세`}
                                            className={cn(chipClass(a), "flex w-full flex-col py-1 hover:opacity-80")}>
                                            <span className="flex items-center gap-1 font-semibold tabular-nums">
                                                {a.kind === "psych_test" && <ExamIcon />}{formatTime(a.scheduledAt)}
                                            </span>
                                            <span className="truncate">{a.patient.name}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )
                })}
            </div>
        </>
    )
}

// 고른 날짜의 예약 (GET /doctor/appointments?date=, 취소 제외). 줄을 누르면 예약 상세
function DayList({ date, onOpen, onCreate }: { date: string; onOpen: (id: number) => void; onCreate: () => void }) {
    const today = useToday()
    const { data, isPending, isError, error } = useAppointments(date)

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
                                            {[a.visitType && VISIT_LABEL[a.visitType], a.kind === "psych_test" && "심리검사", a.roomName].filter(Boolean).join(" · ")}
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
