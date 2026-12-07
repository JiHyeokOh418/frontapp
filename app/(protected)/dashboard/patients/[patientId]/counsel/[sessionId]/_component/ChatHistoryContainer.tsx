"use client"

import { Fragment, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ChevronLeft, Search } from "lucide-react"
import Card from "@/components/doctor/Card"
import ChatBubble from "@/components/doctor/ChatBubble"
import PillTabs from "@/components/doctor/PillTabs"
import ProgressBar from "@/components/doctor/ProgressBar"
import RiskBadge from "@/components/doctor/RiskBadge"
import Skeleton from "@/components/doctor/Skeleton"
import TagChip from "@/components/doctor/TagChip"
import { cn } from "@/lib/utils"
import { apiErrorMessage, EMOTION_LABEL, formatDotDate, formatMDWeekTime, formatTime, sessionDuration, usePatientId, weekday } from "@/lib/doctor"
import { useChatSessionDetail } from "@/hooks/doctor/useChat"
import { EmotionType, RiskLevel } from "@/types/doctor/patient.type"

type Filter = "all" | "user" | "risk"

const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "전체" }, { value: "user", label: "환자 발화" }, { value: "risk", label: "위험 표시" },
]

const EMOTION_COLOR: Record<EmotionType, string> = {
    anxiety: "bg-chart-orange", sadness: "bg-chart-blue", joy: "bg-chart-green",
    anger: "bg-risk-high", hurt: "bg-risk-medium", embarrassment: "bg-chart-gray",
}

const RISK_ORDER: RiskLevel[] = ["high", "medium", "low"]

// 검색어 강조
function Highlight({ text, keyword }: { text: string; keyword: string }) {
    if (!keyword) return text
    return text.split(keyword).map((part, i) => (
        <Fragment key={i}>
            {i > 0 && <mark className="rounded-[2px] bg-chart-orange/30 text-inherit">{keyword}</mark>}
            {part}
        </Fragment>
    ))
}

// AI 상담 전체 대화: 왼쪽 대화 전문(3) : 오른쪽 요약·감정·위험 발화(1)
export default function ChatHistoryContainer() {
    const patientId = usePatientId()
    const sessionId = Number(useParams<{ sessionId: string }>().sessionId)
    const { data: detail, isPending, isError, error } = useChatSessionDetail(sessionId)
    const [filter, setFilter] = useState<Filter>("all")
    const [q, setQ] = useState("")
    const keyword = q.trim()

    const back = (
        <Link href={`/dashboard/patients/${patientId}/counsel`} className="inline-flex items-center gap-1 self-start text-caption font-semibold text-brand-strong">
            <ChevronLeft size={14} strokeWidth={2} aria-hidden="true" />상담 목록
        </Link>
    )

    if (!detail) {
        return (
            <div className="flex flex-col gap-4" aria-busy={isPending}>
                {back}
                {isError && <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(error)}</p>}
                {isPending && <><Skeleton className="h-6 w-60" /><Skeleton className="h-[480px] rounded-r12" /></>}
            </div>
        )
    }

    const all = detail.messages
    const userMessages = all.filter((m) => m.role === "user")
    const riskMessages = all.filter((m) => m.riskLevel)
    const topRisk = RISK_ORDER.find((level) => riskMessages.some((m) => m.riskLevel === level))
    const messages = all.filter((m) =>
        (filter === "all" || (filter === "user" ? m.role === "user" : m.riskLevel)) && m.content.includes(keyword))

    const emotionCount = new Map<EmotionType, number>()
    userMessages.forEach((m) => m.emotion && emotionCount.set(m.emotion.dominant, (emotionCount.get(m.emotion.dominant) ?? 0) + 1))
    const emotions = [...emotionCount].sort((a, b) => b[1] - a[1])
    const { summary } = detail

    return (
        <div className="flex flex-col gap-4">
            {back}

            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-title">{detail.startedAt && formatMDWeekTime(detail.startedAt)} 상담 · 전체 대화</h3>
                    <p className="mt-1 text-caption text-text-weak">
                        {[sessionDuration(detail), `메시지 ${all.length}개`, `환자 발화 ${userMessages.length}개`].filter(Boolean).join(" · ")}
                    </p>
                </div>
                {topRisk && <RiskBadge grade={topRisk} />}
            </div>

            <div className="grid grid-cols-[3fr_1fr] gap-3">
                <Card outline className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                        <PillTabs label="대화 필터" value={filter} options={FILTERS} onChange={setFilter} />
                        <label className="flex h-[34px] w-[220px] items-center gap-2 rounded-r10 border border-line-strong px-2.5 text-text-weak">
                            <Search size={15} strokeWidth={1.7} aria-hidden="true" />
                            <input
                                type="search" aria-label="대화 내용 검색" placeholder="대화 내용 검색" value={q} onChange={(e) => setQ(e.target.value)}
                                className="min-w-0 flex-1 bg-transparent text-body-l text-text-strong outline-none"
                            />
                        </label>
                    </div>

                    <div className="flex max-h-[640px] flex-col gap-3 overflow-y-auto pr-1">
                        {messages.length === 0 && <p className="py-12 text-center text-caption text-text-weak">조건에 맞는 대화가 없습니다.</p>}
                        {messages.map((m, i) => (
                            <Fragment key={m.id}>
                                {m.createdAt.slice(0, 10) !== messages[i - 1]?.createdAt.slice(0, 10) && (
                                    <div className="flex items-center gap-2.5 text-micro text-text-weak">
                                        <hr className="flex-1 border-line" />
                                        {formatDotDate(m.createdAt)} ({weekday(m.createdAt)})
                                        <hr className="flex-1 border-line" />
                                    </div>
                                )}
                                <div id={`msg-${m.id}`} className="scroll-mt-3">
                                    <ChatBubble role={m.role} className={m.riskLevel ? "border-[1.5px] border-risk-high-line bg-risk-high-bg" : undefined}>
                                        <Highlight text={m.content} keyword={keyword} />
                                    </ChatBubble>
                                    <div className={cn("mt-1 flex items-center gap-1.5 text-micro text-text-weak", m.role === "user" && "justify-end")}>
                                        <span>{m.role === "user" ? "환자" : "AI"} · {formatTime(m.createdAt)}</span>
                                        {m.emotion && <TagChip>{EMOTION_LABEL[m.emotion.dominant]}</TagChip>}
                                        {m.riskLevel && <RiskBadge grade={m.riskLevel} />}
                                    </div>
                                </div>
                            </Fragment>
                        ))}
                    </div>
                </Card>

                <div className="flex min-w-0 flex-col gap-3">
                    {summary && (
                        <Card outline>
                            <h3 className="text-title">AI 요약</h3>
                            <p className="mt-2 text-caption leading-[1.6]">{summary.contextSummary}</p>
                            {summary.chiefComplaint && (
                                <div className="mt-3 rounded-r10 bg-surface-info px-3 py-2.5">
                                    <div className="text-caption-s font-bold text-brand-strong">주요 호소</div>
                                    <p className="mt-1 text-caption">{summary.chiefComplaint}</p>
                                </div>
                            )}
                            <div className="mt-3 flex flex-wrap gap-1">
                                {summary.topics?.map((t) => <TagChip key={t}>#{t}</TagChip>)}
                            </div>
                        </Card>
                    )}

                    <Card outline>
                        <h3 className="mb-2.5 text-title">환자 감정</h3>
                        {emotions.length === 0 && <p className="text-caption text-text-weak">분석된 감정이 없습니다.</p>}
                        {emotions.map(([emotion, count]) => (
                            <div key={emotion} className="flex h-[22px] items-center gap-2.5">
                                <span className="w-8 text-caption-bold font-normal">{EMOTION_LABEL[emotion]}</span>
                                <ProgressBar ratio={count / userMessages.length} colorClass={EMOTION_COLOR[emotion]} className="h-[9px]" />
                                <span className="w-6 text-right text-caption-bold">{count}회</span>
                            </div>
                        ))}
                    </Card>

                    <Card outline>
                        <h3 className="mb-2.5 text-title">위험 표시 발화</h3>
                        {riskMessages.length === 0 && <p className="text-caption text-text-weak">위험 표시된 발화가 없습니다.</p>}
                        <ul className="flex flex-col gap-1.5">
                            {riskMessages.map((m) => (
                                <li key={m.id}>
                                    <a href={`#msg-${m.id}`} className="block rounded-r10 border border-risk-high-line p-2.5 hover:bg-risk-high-bg">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-micro text-text-weak">{formatTime(m.createdAt)}</span>
                                            {m.riskLevel && <RiskBadge grade={m.riskLevel} />}
                                        </div>
                                        <p className="mt-1 line-clamp-2 text-caption">{m.content}</p>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    )
}
