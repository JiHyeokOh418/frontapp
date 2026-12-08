"use client"

import { useState } from "react"
import Link from "next/link"
import { X } from "lucide-react"
import Avatar from "@/components/doctor/Avatar"
import Card from "@/components/doctor/Card"
import ChatBubble from "@/components/doctor/ChatBubble"
import RiskBadge from "@/components/doctor/RiskBadge"
import Skeleton from "@/components/doctor/Skeleton"
import { Button } from "@/components/ui/button"
import {
    apiErrorMessage, chatHistoryHref, formatDateTime, formatTime, genderAge, RISK_ACTION_LABEL, RISK_CATEGORY_LABEL, RISK_ORIGIN_LABEL, RISK_STATUS_LABEL, useToday
} from "@/lib/doctor"
import { useAddRiskAction, useReviewRiskEvent, useRiskEventDetail } from "@/hooks/doctor/useRisk"

const SECTION = "text-caption font-bold text-text-sub"

// 위험 알림 상세 패널 (목록에서 고른 1건). 처리: 확인함 = review / 보류 = actions(hold) / 상급 대응 요청 = actions(escalate)
// 가능한 상태는 환자 상세 '위험 감지' 탭과 같다 (보류: 미확인만, 확인함: 미확인·보류, 상급 대응: 이미 요청한 건 제외)
export default function RiskDetailPanel({ eventId, onClose }: { eventId: number; onClose: () => void }) {
    const today = useToday()
    const { data: detail, isPending, isError, error } = useRiskEventDetail(eventId)
    const review = useReviewRiskEvent()
    const action = useAddRiskAction()
    const [memo, setMemo] = useState("")
    const busy = review.isPending || action.isPending
    const failed = review.error ?? action.error

    const closeButton = (
        <button type="button" aria-label="상세 닫기" onClick={onClose} className="ml-auto flex size-7 items-center justify-center rounded-r8 text-text-sub hover:bg-page">
            <X size={16} aria-hidden="true" />
        </button>
    )

    if (!detail) {
        return (
            <Card className="flex flex-col gap-3 rounded-r16 border border-line" aria-busy={isPending}>
                <div className="flex items-center">{isError ? <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(error)}</p> : <Skeleton className="h-4 w-32" />}{closeButton}</div>
                {isPending && <><Skeleton className="h-16 rounded-r12" /><Skeleton className="h-32 rounded-r12" /><Skeleton className="h-20 rounded-r12" /></>}
            </Card>
        )
    }

    const status = detail.status
    const terms = Array.isArray(detail.matchedTerms) ? detail.matchedTerms.filter((t): t is string => typeof t === "string") : []
    const info: [string, string][] = [
        ["감지 시각", formatDateTime(detail.createdAt)],
        ["출처", RISK_ORIGIN_LABEL[detail.origin]],
        ["감지 유형", detail.category ? RISK_CATEGORY_LABEL[detail.category] ?? detail.category : "—"],
        ["모델 점수", detail.score?.toFixed(2) ?? "—"],
    ]

    // 메모가 있으면 확인 전에 메모(note)부터 남긴다 (review 는 본문을 받지 않는다)
    const onReview = async () => {
        try {
            if (memo.trim()) await action.mutateAsync({ eventId, body: { action: "note", memo: memo.trim() } })
            await review.mutateAsync(eventId)
            setMemo("")
        } catch { /* 오류 문구는 failed 로 보인다 */ }
    }
    const onAction = (type: "hold" | "escalate") =>
        action.mutate({ eventId, body: { action: type, memo: memo.trim() || undefined } }, { onSuccess: () => setMemo("") })

    return (
        <Card className="flex flex-col gap-3.5 rounded-r16 border border-line">
            <div className="flex items-center gap-2.5">
                <Avatar name={detail.patient.name} className="size-9 text-caption" />
                <h2 className="text-title text-text-strong">{detail.patient.name}</h2>
                <span className="text-caption text-text-weak">{genderAge(detail.patient, today)}</span>
                <RiskBadge grade={detail.level} />
                <span className="rounded-r6 bg-tag-bg px-2 py-0.5 text-micro text-text-sub">{RISK_STATUS_LABEL[status]}</span>
                {closeButton}
            </div>

            <dl className="grid grid-cols-2 gap-2.5">
                {info.map(([label, value]) => (
                    <div key={label} className="rounded-r10 bg-surface-sub px-3 py-2.5">
                        <dt className="text-micro text-text-weak">{label}</dt>
                        <dd className="mt-0.5 text-body-s font-semibold text-text-strong">{value}</dd>
                    </div>
                ))}
            </dl>

            <section className="flex flex-col gap-1.5">
                <h3 className={SECTION}>근거</h3>
                <p className="text-body-s text-text-strong">{detail.evidence ?? "—"}</p>
                {terms.length > 0 && (
                    <p className="flex flex-wrap items-center gap-1.5 text-caption text-text-sub">
                        감지된 표현
                        {terms.map((t) => <span key={t} className="rounded-r6 bg-risk-high-bg px-2 py-0.5 text-risk-high">{t}</span>)}
                    </p>
                )}
                {detail.contextJudgement && <p className="text-caption text-text-sub">문맥 판단: {detail.contextJudgement}</p>}
            </section>

            <section className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2">
                    <h3 className={SECTION}>대화 맥락</h3>
                    {detail.sessionId && (
                        <Link href={chatHistoryHref(detail.patient.id, detail.sessionId)} className="text-caption font-semibold text-brand-strong hover:underline">
                            전체 대화 보기
                        </Link>
                    )}
                </div>
                {detail.context.length === 0 && <p className="text-caption text-text-weak">대화에서 나온 감지가 아닙니다.</p>}
                {detail.context.map((m) => (
                    <ChatBubble key={m.id} role={m.role} className={m.isTrigger ? "max-w-[85%] border-[1.5px] border-risk-high-line bg-risk-high-bg" : "max-w-[85%]"}>
                        {m.isTrigger && <span className="sr-only">감지된 문장: </span>}
                        {m.content}
                    </ChatBubble>
                ))}
            </section>

            <section className="flex flex-col gap-2">
                <h3 className={SECTION}>처리 기록</h3>
                <ol className="flex flex-col gap-1.5 text-caption">
                    {detail.actions.map((a) => (
                        <li key={a.id} className="grid grid-cols-[44px_1fr] gap-2">
                            <span className="tabular-nums text-text-weak">{formatTime(a.createdAt)}</span>
                            <span className="text-text-strong">
                                {RISK_ACTION_LABEL[a.action]}{a.actorName && ` · ${a.actorName}`}
                                {a.memo && <span className="block whitespace-pre-wrap text-text-sub">{a.memo}</span>}
                            </span>
                        </li>
                    ))}
                    {status === "open" && (
                        <li className="grid grid-cols-[44px_1fr] gap-2">
                            <span className="text-text-weak">—</span><span className="font-semibold text-risk-high">의사 확인 대기</span>
                        </li>
                    )}
                </ol>
            </section>

            <label className="flex flex-col gap-1.5">
                <span className={SECTION}>처리 메모</span>
                <textarea
                    rows={3} maxLength={500} value={memo} onChange={(e) => setMemo(e.target.value)}
                    placeholder="처리 내용을 적으면 기록에 함께 남습니다 (최대 500자)"
                    className="block w-full resize-y rounded-r8 border border-border-input p-2.5 text-body-s outline-none focus:border-brand"
                />
            </label>
            {failed && <p role="alert" className="text-caption text-risk-high">{apiErrorMessage(failed)}</p>}
            <div className="flex gap-2">
                <Button size="md" className="flex-1 rounded-r10" disabled={busy || (status !== "open" && status !== "on_hold")} onClick={onReview}>확인함</Button>
                <Button size="md" variant="outline" className="flex-1 rounded-r10 border-line-strong" disabled={busy || status !== "open"} onClick={() => onAction("hold")}>보류</Button>
                <Button size="md" variant="outline" className="flex-1 rounded-r10 border-risk-high-line text-risk-high hover:bg-risk-high-bg hover:text-risk-high"
                    disabled={busy || status === "escalated"} onClick={() => onAction("escalate")}>
                    상급 대응 요청
                </Button>
            </div>
            <Link href={`/dashboard/patients/${detail.patient.id}/risk`} className="self-start text-body-s font-semibold text-brand-strong hover:underline">
                환자 상세로 이동 ›
            </Link>
        </Card>
    )
}
