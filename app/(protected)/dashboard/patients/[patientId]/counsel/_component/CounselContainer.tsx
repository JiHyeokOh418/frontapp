"use client"

import { useState } from "react"
import Link from "next/link"
import ChatBubble from "@/components/doctor/ChatBubble"
import TagChip from "@/components/doctor/TagChip"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { chatHistoryHref, formatMDWeekTime, minutesBetween, usePatientId } from "@/lib/doctor"
import { useChatSessionDetail, useChatSessions } from "@/hooks/doctor/useChat"
import { ChatSessionDTO } from "@/types/doctor/chat.type"

const duration = (s: Pick<ChatSessionDTO, "startedAt" | "endedAt">) =>
    s.startedAt && s.endedAt ? `${minutesBetween(s.startedAt, s.endedAt)}분` : ""

// AI 상담 탭: 왼쪽 상담 목록(1) : 오른쪽 상세(3) — 1280 실측 250 / 749
export default function CounselContainer() {
    const patientId = usePatientId()
    const { data: page } = useChatSessions(patientId, { limit: 4 })
    const sessions = page?.items ?? []
    const [picked, setPicked] = useState<number>()
    const selectedId = picked ?? sessions[0]?.id
    const { data: detail } = useChatSessionDetail(selectedId)

    if (page && sessions.length === 0) return <p className="text-caption text-text-weak">AI 상담 기록이 없습니다.</p>

    return (
        <div className="grid grid-cols-[1fr_3fr] gap-4">
            <div className="flex min-w-0 flex-col gap-2">
                {/* '최근 7일 N회' = 디자인 문구. 백엔드 목록은 기간 필터 없이 전체 건수(totalCount)를 준다 */}
                <div className="text-caption-s text-text-sub">상담 목록 · 최근 7일 {page?.totalCount ?? 0}회</div>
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
                                <span className="text-micro text-text-weak">{duration(s)}</span>
                            </div>
                            <div className="my-1.5 text-caption">“{s.preview}”</div>
                            <div className="flex flex-wrap gap-1">
                                {s.topics?.map((t) => <TagChip key={t}>#{t}</TagChip>)}
                            </div>
                        </button>
                    )
                })}
            </div>

            <div className="flex min-w-0 flex-col gap-3">
                {detail && (
                    <>
                        <div className="flex items-center justify-between gap-2.5">
                            <h3 className="text-title">{detail.startedAt && formatMDWeekTime(detail.startedAt)} 상담 · {duration(detail)}</h3>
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
                        <div className="flex flex-col gap-2.5">
                            {detail.messages.map((m) => <ChatBubble key={m.id} role={m.role}>{m.content}</ChatBubble>)}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
