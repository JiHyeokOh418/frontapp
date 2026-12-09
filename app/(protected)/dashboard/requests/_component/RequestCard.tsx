"use client"

import { FormEvent, ReactNode, useEffect, useState } from "react"
import Link from "next/link"
import { Check, Clock } from "lucide-react"
import Avatar from "@/components/doctor/Avatar"
import StatusChip from "@/components/doctor/StatusChip"
import { Field, FIELD, Segment } from "@/components/doctor/FormDialog"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { apiErrorMessage, formatKoreanDate, formatRelative, formatTime, toKstIso } from "@/lib/doctor"
import { useRooms } from "@/hooks/doctor/useAppointment"
import {
    useConfirmCareAppointment, useRequestMessages, useRespondCareRequest, useSendRequestMessage
} from "@/hooks/doctor/useCareRequest"
import { CareRequestDTO, CareRequestTab } from "@/types/doctor/careRequest.type"

const TYPE_LABEL = { consult: "상담", treatment: "진료" } as const
const MODE_LABEL = { nearby: "근처 병원", direct: "직접 요청" } as const
const CONTACT_LABEL = { phone: "전화", chat: "채팅" } as const
const CARD = "flex flex-col gap-3.5 rounded-r16 border bg-white p-5"

/** 남은 초 (1초마다 줄어든다). 0 이 되면 멈춘다 */
const useSecondsLeft = (expiresAt: string) => {
    const [now, setNow] = useState(() => Date.now())
    const left = Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000))
    const done = left === 0
    useEffect(() => {
        if (done) return
        const timer = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(timer)
    }, [done])
    return left
}

const two = (n: number) => String(n).padStart(2, "0")

/** 이름 줄: 연결 전에는 환자 정보가 오지 않아 요청 번호를 보인다. 신규 환자 배지는 연결 후 isNewPatient === true 일 때만 */
function Who({ request, muted }: { request: CareRequestDTO; muted?: boolean }) {
    const name = request.patient?.name ?? request.requestCode
    return (
        <>
            {!muted && <Avatar name={request.patient?.name ?? "요청"} className="size-9 text-caption" />}
            <span className={cn("text-title", muted ? "text-text-sub" : "text-text-strong")}>{name}</span>
            {request.patient && <span className="text-caption text-text-weak">{request.requestCode}</span>}
            {request.isNewPatient === true && <StatusChip tone="plan">신규 환자</StatusChip>}
        </>
    )
}

/**
 * 요청 내용: 판단에 쓰는 다섯 값은 한 줄(이름 위·값 아래)로 훑어보게 하고,
 * 환자가 쓴 메모는 따로 인용 칸으로 강조한다
 */
function RequestInfo({ request, today }: { request: CareRequestDTO; today: string }) {
    const rows: [string, ReactNode][] = [
        ["요청 종류", TYPE_LABEL[request.requestType]],
        ["요청 방식", MODE_LABEL[request.requestMode]],
        ["지역", [request.sido, request.sigungu].filter(Boolean).join(" ") || "—"],
        ["희망 시간대", request.preferredTime ?? "—"],
        ["보낸 시각", formatRelative(request.sentAt, today)],
    ]
    return (
        <div className="@container flex flex-col gap-3 rounded-r12 bg-surface-sub p-3.5">
            {/* 칸 폭이 좁으면(반 칸 카드) 2칸, 넓으면(연결됨 카드) 5칸 */}
            <dl className="grid grid-cols-2 gap-3 @xl:grid-cols-5">
                {rows.map(([label, value]) => (
                    <div key={label} className="flex min-w-0 flex-col gap-0.5">
                        <dt className="text-caption text-text-sub">{label}</dt>
                        <dd className="truncate text-body-m-bold text-text-strong">{value}</dd>
                    </div>
                ))}
            </dl>
            {request.memo && (
                <blockquote className="rounded-r10 border-l-[3px] border-brand-tint bg-white px-3 py-2 text-body-s whitespace-pre-wrap text-text-body">
                    “{request.memo}”
                </blockquote>
            )}
        </div>
    )
}

// 남은 시간이 URGENT_SECONDS 이하면 마감 칩·막대·테두리를 빨갛게 바꿔 급함을 알린다
const URGENT_SECONDS = 15

/** 마감 칩 '응답 마감까지 mm:ss' (목록 줄·상세 카드가 함께 쓴다) */
function DeadlineChip({ left, className }: { left: number; className?: string }) {
    const urgent = left > 0 && left <= URGENT_SECONDS
    return (
        <span className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-semibold",
            urgent ? "bg-risk-high-bg text-risk-high" : "bg-risk-medium-bg text-risk-medium-text",
            className
        )}>
            <Clock size={13} aria-hidden="true" />
            {left === 0 ? "응답 마감" : <span className="tabular-nums">{two(Math.floor(left / 60))}:{two(left % 60)}</span>}
        </span>
    )
}

/** 종료된 요청의 [칩, 안내 문구]: 위에서 먼저 맞는 것 (12-09 결정 D1) */
const closedStatus = (request: CareRequestDTO) =>
    request.contactStatus === "declined" ? ["어려움으로 응답함", "어려움으로 응답해 요청이 종료됐습니다."]
        : request.requestStatus === "cancelled" ? ["취소됨", "환자가 요청을 취소했습니다."]
            : (request.requestStatus === "connected" || request.requestStatus === "booked") && !request.patient
                ? ["다른 병원과 연결", "다른 병원이 먼저 연결해 요청이 종료됐습니다."]
                : request.appointment?.status === "completed" ? ["진료 완료", "진료를 마친 요청입니다."]
                    : request.appointment?.status === "cancelled" ? ["예약 취소", "예약이 취소된 요청입니다."]
                        : request.appointment?.status === "no_show" ? ["미방문", "환자가 예약에 오지 않았습니다."]
                            : request.requestStatus === "expired" && request.contactStatus === "available"
                                ? ["만료됨", "연결 후 24시간 안에 예약이 확정되지 않아 종료됐습니다."]
                                : ["만료됨", "응답 마감이 지나 요청이 종료됐습니다."]

/** 목록 줄의 남은 시간 칩 (1초마다 줄어든다) */
function ListDeadline({ expiresAt }: { expiresAt: string }) {
    return <DeadlineChip left={useSecondsLeft(expiresAt)} />
}

/** 목록 오른쪽 상태: 응답 대기 탭은 남은 시간, 종료 탭은 종료 칩, 연결됨 탭은 예약 확정·예약 전 */
function ListStatus({ request, tab }: { request: CareRequestDTO; tab: CareRequestTab }) {
    if (tab === "pending") return <ListDeadline expiresAt={request.expiresAt} />
    if (tab === "closed") return <StatusChip tone="wait" className="rounded-full bg-line text-micro">{closedStatus(request)[0]}</StatusChip>
    if (request.requestStatus === "booked") return <StatusChip tone="done" className="rounded-full text-micro">예약 확정</StatusChip>
    // connected = 예약 전 (탭 이름 '연결됨'과 겹쳐 확정된 것처럼 읽혀서 바꿈, 12-09 사용자 피드백)
    return <StatusChip tone="plan" className="rounded-full text-micro">예약 전</StatusChip>
}

// 받은편지함 목록 1줄: 이름(요청 번호) · 종류·희망 시간대 · 상태. 누르면 오른쪽 상세에 연다
export function RequestListItem({ request, tab, selected, onSelect }: {
    request: CareRequestDTO; tab: CareRequestTab; selected: boolean; onSelect: () => void
}) {
    return (
        <button type="button" onClick={onSelect} aria-current={selected || undefined}
            className={cn(
                "flex w-full items-center gap-2.5 border-b border-line px-2.5 py-3 text-left",
                selected ? "bg-brand-soft/60 shadow-[inset_3px_0_0_var(--color-brand)]" : "hover:bg-surface-sub"
            )}>
            <Avatar name={request.patient?.name ?? "요청"} className="size-8 text-caption-s" />
            <span className="min-w-0 flex-1">
                <span className="block truncate text-body-l font-semibold text-text-strong">{request.patient?.name ?? request.requestCode}</span>
                <span className="block truncate text-caption text-text-weak">
                    {[TYPE_LABEL[request.requestType], request.preferredTime].filter(Boolean).join(" · ")}
                </span>
            </span>
            <ListStatus request={request} tab={tab} />
        </button>
    )
}

// 응답 대기: 마감까지 mm:ss + 줄어드는 막대 + [어려움] [가능]. 0 이 되면 버튼을 끄고 목록을 다시 받는다

export function PendingCard({ request, today, onExpire }: { request: CareRequestDTO; today: string; onExpire: () => void }) {
    const left = useSecondsLeft(request.expiresAt)
    const respond = useRespondCareRequest()
    const expired = left === 0
    const urgent = !expired && left <= URGENT_SECONDS
    const total = (Date.parse(request.expiresAt) - Date.parse(request.sentAt)) / 1000

    useEffect(() => {
        if (expired) onExpire()
    }, [expired, onExpire])   // onExpire 는 react-query refetch (바뀌지 않는 함수)

    const send = (response: "available" | "declined") => respond.mutate({ requestId: request.requestId, response })

    return (
        <article className={cn(CARD, urgent ? "border-risk-high-line" : "border-line")}>
            <div className="flex items-center gap-2.5">
                <Who request={request} />
                <DeadlineChip left={left} className="ml-auto" />
            </div>
            <div aria-hidden="true" className="-mt-1 h-1 overflow-hidden rounded-full bg-tag-bg">
                <div className={cn("h-full rounded-full transition-[width] duration-1000 ease-linear", urgent ? "bg-risk-high" : "bg-risk-medium")}
                    style={{ width: `${(left / total) * 100}%` }} />
            </div>
            <RequestInfo request={request} today={today} />
            {respond.isError && <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(respond.error)}</p>}
            <div className="grid grid-cols-2 gap-2">
                <Button size="md" variant="outline" className="h-10 rounded-r10 border-line-strong" disabled={expired || respond.isPending} onClick={() => send("declined")}>어려움</Button>
                <Button size="md" className="h-10 rounded-r10" disabled={expired || respond.isPending} onClick={() => send("available")}>가능</Button>
            </div>
        </article>
    )
}

// 연결됨(가능으로 응답): 환자와 메시지 + 예약 확정 폼
export function ConnectedCard({ request, today }: { request: CareRequestDTO; today: string }) {
    return (
        <article className={cn(CARD, "@container border-brand-tint")}>
            <div className="flex items-center gap-2.5">
                <Who request={request} />
                <StatusChip tone="plan" className="ml-auto rounded-full text-micro">가능으로 응답함</StatusChip>
            </div>
            <RequestInfo request={request} today={today} />
            <div className="grid gap-4 border-t border-line pt-3.5 @2xl:grid-cols-2">
                <Messages requestId={request.requestId} />
                <ConfirmForm requestId={request.requestId} today={today} />
            </div>
        </article>
    )
}

// [API 없음] 실시간 갱신 없음: 열었을 때와 내가 보낸 뒤에만 다시 받는다 ('새로 받기'로 직접 갱신)
function Messages({ requestId }: { requestId: number }) {
    const { data, isPending, isError, error, refetch, isFetching } = useRequestMessages(requestId)
    const send = useSendRequestMessage()
    const [text, setText] = useState("")

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!text.trim()) return
        send.mutate({ requestId, content: text.trim() }, { onSuccess: () => setText("") })
    }

    return (
        <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <h3 className="text-caption font-bold text-text-sub">환자와 메시지</h3>
                <button type="button" onClick={() => refetch()} disabled={isFetching} className={adminButton("secondary", "sm")}>새로 받기</button>
            </div>
            <div className="flex min-h-[140px] flex-col gap-1.5 rounded-r12 bg-surface-sub p-3">
                {isPending && <p className="text-caption text-text-weak">불러오는 중...</p>}
                {isError && <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(error)}</p>}
                {data?.length === 0 && <p className="text-caption text-text-weak">아직 주고받은 메시지가 없습니다.</p>}
                {data?.map((m) => (
                    <div key={m.messageId} className={cn("flex max-w-[88%] items-end gap-1.5", m.senderRole === "doctor" ? "flex-row-reverse self-end" : "self-start")}>
                        <p className={cn(
                            "rounded-r10 px-2.5 py-2 text-caption whitespace-pre-wrap text-text-body",
                            m.senderRole === "doctor" ? "bg-brand-soft" : "border border-line bg-white"
                        )}>
                            {m.content}
                        </p>
                        <time dateTime={m.createdAt} className="shrink-0 text-caption-s text-text-weak">{formatTime(m.createdAt)}</time>
                    </div>
                ))}
            </div>
            <form onSubmit={onSubmit} className="flex gap-1.5">
                <input aria-label="메시지 입력" placeholder="메시지 입력" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} className={FIELD} />
                <Button size="md" variant="outline" type="submit" disabled={send.isPending || !text.trim()} className="h-[34px] rounded-r10 border-line-strong px-3 text-body-s">보내기</Button>
            </form>
            {send.isError && <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(send.error)}</p>}
        </section>
    )
}

// 예약 확정: POST /doctor/care-requests/{id}/appointment
// 시안의 '초진·재진' 자리는 API 필수값인 연락 방법(전화/채팅)으로 바꿨다 (초진·재진은 API 에 없음)
// 확정하면 목록을 다시 받아 appointment 로 확정 카드를 그린다
function ConfirmForm({ requestId, today }: { requestId: number; today: string }) {
    const { data: rooms = [] } = useRooms()
    const confirm = useConfirmCareAppointment()
    const [v, setV] = useState({ date: today, time: "", roomId: "", contactMethod: "phone" as keyof typeof CONTACT_LABEL })
    const set = (key: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [key]: e.target.value })

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        confirm.mutate({
            requestId,
            body: { scheduledAt: toKstIso(v.date, v.time), contactMethod: v.contactMethod, roomId: v.roomId ? Number(v.roomId) : undefined },
        })
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
            <h3 className="text-caption font-bold text-text-sub">예약 확정</h3>
            <div className="grid grid-cols-2 gap-2.5">
                <Field label="날짜"><input type="date" required min={today} value={v.date} onChange={set("date")} className={FIELD} /></Field>
                <Field label="시각"><input type="time" required step={300} value={v.time} onChange={set("time")} className={FIELD} /></Field>
                <Field label="진료실">
                    <select value={v.roomId} onChange={set("roomId")} className={FIELD}>
                        <option value="">선택 안 함</option>
                        {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                </Field>
                <Field label="연락 방법">
                    <Segment label="연락 방법" value={v.contactMethod} options={CONTACT_LABEL} onChange={(contactMethod) => setV({ ...v, contactMethod })} />
                </Field>
            </div>
            {confirm.isError && <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(confirm.error)}</p>}
            <Button size="md" type="submit" disabled={confirm.isPending || !v.date || !v.time} className="mt-1 h-[38px] w-full rounded-r10">
                {confirm.isPending ? "확정 중..." : "예약 확정"}
            </Button>
        </form>
    )
}

// 예약 확정됨(booked). 일시·연락 방법: 목록의 appointment (12-09 결정 D1). 진료실은 목록 응답에 없다
export function BookedCard({ request }: { request: CareRequestDTO }) {
    const { appointment } = request
    const date = appointment?.scheduledAt.slice(0, 10)
    return (
        <article className={cn(CARD, "gap-3 border-line")}>
            <div className="flex items-center gap-2">
                <Check size={18} strokeWidth={2.2} aria-hidden="true" className="text-safe" />
                <h2 className="text-title text-text-strong">예약이 확정됐습니다</h2>
            </div>
            <dl className="grid grid-cols-[70px_1fr] gap-x-2.5 gap-y-1.5 rounded-r12 bg-surface-sub p-3 text-body-s">
                <dt className="text-text-weak">환자</dt>
                <dd className="text-text-strong">{request.patient?.name ?? request.requestCode}</dd>
                {appointment && date && (
                    <>
                        <dt className="text-text-weak">일시</dt>
                        <dd className="text-text-strong">{formatKoreanDate(date)} {formatTime(appointment.scheduledAt)}</dd>
                        <dt className="text-text-weak">연락 방법</dt>
                        <dd className="text-text-strong">{CONTACT_LABEL[appointment.contactMethod]}</dd>
                    </>
                )}
            </dl>
            <Link href={date ? `/dashboard/schedule?month=${date.slice(0, 7)}&date=${date}` : "/dashboard/schedule"}
                className={adminButton("secondary", "sm", "self-start")}>
                일정 관리에서 보기 ›
            </Link>
        </article>
    )
}

// 종료: 만료·어려움 응답·환자 취소·다른 병원 연결·진료 완료·예약 취소·미방문. 회색 카드, 버튼 없음
export function ClosedCard({ request }: { request: CareRequestDTO }) {
    const [badge, message] = closedStatus(request)
    return (
        <article className={cn(CARD, "gap-2.5 border-line bg-surface-sub")}>
            <div className="flex items-center gap-2.5">
                <Who request={request} muted />
                <StatusChip tone="wait" className="ml-auto rounded-full bg-line text-micro">{badge}</StatusChip>
            </div>
            <p className="text-body-s text-text-sub">
                {[TYPE_LABEL[request.requestType], request.preferredTime].filter(Boolean).join(" · ")}
            </p>
            <p className="text-caption text-text-sub">{message}</p>
        </article>
    )
}
