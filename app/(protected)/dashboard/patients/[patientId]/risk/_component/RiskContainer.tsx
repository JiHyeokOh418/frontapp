"use client"

import Link from "next/link"
import Card from "@/components/doctor/Card"
import ChatBubble from "@/components/doctor/ChatBubble"
import RiskBadge from "@/components/doctor/RiskBadge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { chatHistoryHref, formatMDTime, formatTime, RISK_ACTION_LABEL, RISK_CATEGORY_LABEL, RISK_ORIGIN_LABEL, RISK_STATUS_LABEL, usePatientId } from "@/lib/doctor"
import { useAddRiskAction, usePatientRiskEvents, useReviewRiskEvent, useRiskEventDetail } from "@/hooks/doctor/useRisk"
import { RiskStatus } from "@/types/doctor/risk.type"

const STATUS_CHIP: Record<RiskStatus, string> = {
    open: "bg-risk-high-bg text-risk-high",
    on_hold: "bg-risk-medium-bg text-risk-medium-text",
    reviewed: "bg-safe-bg text-safe",
    escalated: "bg-risk-high-bg text-risk-high",
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-r8 bg-surface-info px-3.5 py-2.5">
            <div className="text-micro text-text-sub">{label}</div>
            <div className="mt-[3px] text-body-m-bold">{value}</div>
        </div>
    )
}

// 위험 감지 탭: 최근 30일 감지 중 확인 대기(없으면 가장 최근) 1건의 상세 (디자인은 1건만 보여 줌)
// 버튼: 보류 = actions(hold) / 위기 대응 요청 = actions(escalate) / 확인 완료 = review. 가능 상태는 임의결정 D-08
export default function RiskContainer() {
    const patientId = usePatientId()
    const { data: events, isLoading } = usePatientRiskEvents(patientId, 30)
    const target = events?.find((e) => e.status === "open") ?? events?.[0]
    const { data: detail } = useRiskEventDetail(target?.id)
    const review = useReviewRiskEvent()
    const action = useAddRiskAction()

    if (!isLoading && !target) return <p className="text-caption text-text-weak">최근 30일 위험 감지가 없습니다.</p>
    if (!detail) return null

    const busy = review.isPending || action.isPending
    const error = review.error ?? action.error
    const status = detail.status

    return (
        <div>
            <div className="flex items-center gap-2">
                <RiskBadge grade={detail.level} />
                <span className="text-title">{detail.evidence}</span>
                <span className={cn("rounded-[5px] px-[7px] py-px text-micro font-bold", STATUS_CHIP[status])}>{RISK_STATUS_LABEL[status]}</span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2.5">
                <Info label="출처" value={RISK_ORIGIN_LABEL[detail.origin]} />
                <Info label="감지 유형" value={detail.category ? RISK_CATEGORY_LABEL[detail.category] ?? detail.category : "—"} />
                <Info label="모델 점수" value={detail.score?.toFixed(2) ?? "—"} />
                <Info label="감지 시각" value={formatMDTime(detail.createdAt)} />
            </div>

            <div className="mt-3 grid grid-cols-[32fr_9fr] gap-3">
                <Card outline>
                    <div className="mb-3 flex items-baseline justify-between gap-2">
                        <h3 className="text-title">대화 맥락</h3>
                        {detail.sessionId && (
                            <Link href={chatHistoryHref(patientId, detail.sessionId)} className="text-caption font-semibold text-brand-strong hover:underline">
                                전체 대화 보기
                            </Link>
                        )}
                    </div>
                    {detail.context.length === 0 && <p className="text-caption text-text-weak">대화에서 나온 감지가 아닙니다.</p>}
                    <div className="flex flex-col gap-2.5">
                        {detail.context.map((m) => m.isTrigger ? (
                            // 디자인 그대로 감지 문장은 가린다 (보안-05 개인정보 가리기: 명세 미정)
                            <ChatBubble key={m.id} role={m.role} className="border-[1.5px] border-risk-high bg-white">
                                <div className="text-micro font-bold text-risk-high">[감지 문장]</div>
                                원문은 의사 권한으로만 표시됩니다
                            </ChatBubble>
                        ) : (
                            <ChatBubble key={m.id} role={m.role}>{m.content}</ChatBubble>
                        ))}
                    </div>
                </Card>
                <Card outline>
                    <h3 className="mb-3 text-title">조치 이력</h3>
                    <ol>
                        {detail.actions.map((a) => (
                            <li key={a.id} className="flex gap-2.5 pb-3.5">
                                <div className="flex flex-col items-center">
                                    <span className="mt-1 size-[9px] shrink-0 rounded-full bg-brand" />
                                    <span className="mt-0.5 w-px flex-1 bg-line" />
                                </div>
                                <div>
                                    <div className="text-caption font-bold">{RISK_ACTION_LABEL[a.action]}{a.actorName && ` · ${a.actorName}`}</div>
                                    <div className="mt-0.5 text-micro-s text-text-weak">{formatTime(a.createdAt)}</div>
                                </div>
                            </li>
                        ))}
                        {status === "open" && (
                            <li className="flex gap-2.5 pb-3.5">
                                <span className="mt-1 size-[7px] shrink-0 rounded-full border-[1.5px] border-risk-high" />
                                <div>
                                    <div className="text-caption font-bold text-risk-high">확인 대기</div>
                                    <div className="mt-0.5 text-micro-s text-text-weak">—</div>
                                </div>
                            </li>
                        )}
                    </ol>
                </Card>
            </div>

            <div className="mt-3.5 flex items-center justify-end gap-2">
                {error && <span className="mr-auto text-micro text-risk-high">{error.message}</span>}
                <Button size="md" variant="outline" className="border-border-input"
                    disabled={busy || status !== "open"}
                    onClick={() => action.mutate({ eventId: detail.id, body: { action: "hold" } })}>
                    보류
                </Button>
                <Button size="md" variant="outline" className="border-risk-high text-risk-high hover:bg-risk-high-bg hover:text-risk-high"
                    disabled={busy || status === "escalated"}
                    onClick={() => action.mutate({ eventId: detail.id, body: { action: "escalate" } })}>
                    위기 대응 요청
                </Button>
                <Button size="md" disabled={busy || (status !== "open" && status !== "on_hold")} onClick={() => review.mutate(detail.id)}>
                    확인 완료
                </Button>
            </div>
        </div>
    )
}
