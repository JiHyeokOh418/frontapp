"use client"

import { useState } from "react"
import Link from "next/link"
import ChatBubble from "@/components/doctor/ChatBubble"
import TagChip from "@/components/doctor/TagChip"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { chatHistoryHref, formatMDWeekTime, sessionDuration, usePatientId } from "@/lib/doctor"
import { useChatSessionDetail, useChatSessions } from "@/hooks/doctor/useChat"
import SessionChecklist from "./SessionChecklist"

// AI 상담 탭: 왼쪽 상담 목록(1) : 오른쪽 상세(3) — 1280 실측 250 / 749
const PAGE_SIZE = 4

export default function CounselContainer() {
    const patientId = usePatientId()
    const [page, setPage] = useState(0)
    const { data } = useChatSessions(patientId, { offset: page * PAGE_SIZE, limit: PAGE_SIZE })
    const sessions = data?.items ?? []
    const totalPages = data?.totalPages ?? 1
    const [picked, setPicked] = useState<number>()
    const goPage = (p: number) => { setPage(p); setPicked(undefined) }
    const selectedId = picked ?? sessions[0]?.id
    const { data: detail } = useChatSessionDetail(selectedId)

    if (data && sessions.length === 0) return <p className="text-caption text-text-weak">AI 상담 기록이 없습니다.</p>

    return (
        <div className="grid grid-cols-[1fr_3fr] gap-4">
            <div className="flex min-w-0 flex-col gap-2">
                {/* 전체 건수(totalCount). 기간 필터 없음 */}
                <div className="text-caption-s text-text-sub">상담 목록 · 전체 {data?.totalCount ?? 0}회</div>
                {sessions.map((s) => {
                    const active = s.id === selectedId
                    return (
                        <button
                            key={s.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setPicked(s.id)}
                            className={cn("rounded-r10 border p-3 text-left", active ? "border-brand-line bg-brand-soft" : "border-line bg-white")}
                        >
                            <div className="flex justify-between">
                                <b className={cn("text-caption font-bold", active ? "text-brand-strong" : "text-text-strong")}>{s.startedAt && formatMDWeekTime(s.startedAt)}</b>
                                <span className="text-micro text-text-weak">{sessionDuration(s)}</span>
                            </div>
                            <div className="my-1.5 text-caption">“{s.preview}”</div>
                            <div className="flex flex-wrap gap-1">
                                {s.topics?.map((t) => <TagChip key={t}>#{t}</TagChip>)}
                            </div>
                        </button>
                    )
                })}
                {/* 오래된 상담으로 넘기기: GET .../chat-sessions?offset= (4개씩, 최신순) */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between text-caption-s text-text-sub">
                        <button type="button" disabled={page === 0} onClick={() => goPage(page - 1)} className={cn(buttonVariants({ variant: "outline", size: "md" }), "border-border-input")}>‹ 최근</button>
                        <span>{page + 1} / {totalPages}</span>
                        <button type="button" disabled={page + 1 >= totalPages} onClick={() => goPage(page + 1)} className={cn(buttonVariants({ variant: "outline", size: "md" }), "border-border-input")}>이전 상담 ›</button>
                    </div>
                )}
            </div>

            <div className="flex min-w-0 flex-col gap-3">
                {detail && (
                    <>
                        <div className="flex items-center justify-between gap-2.5">
                            <h3 className="text-title">{detail.startedAt && formatMDWeekTime(detail.startedAt)} 상담 · {sessionDuration(detail)}</h3>
                            <Link href={chatHistoryHref(patientId, detail.id)} className={cn(buttonVariants({ variant: "outline", size: "md" }), "border-border-input")}>
                                전체 대화 보기
                            </Link>
                        </div>
                        {detail.summary?.contextSummary && (
                            <div className="rounded-r10 bg-surface-info px-3.5 py-3">
                                <div className="text-caption-s font-bold text-brand-strong">AI 요약</div>
                                <p className="mt-1.5 text-caption leading-[1.6]">{detail.summary.contextSummary}</p>
                            </div>
                        )}
                        <SessionChecklist sessionId={detail.id} />
                        <div className="flex flex-col gap-2.5">
                            {detail.messages.map((m) => <ChatBubble key={m.id} role={m.role}>{m.content}</ChatBubble>)}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
