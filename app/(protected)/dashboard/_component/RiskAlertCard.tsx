"use client"

import Link from "next/link"
import Card from "@/components/doctor/Card"
import RiskBadge from "@/components/doctor/RiskBadge"
import TagChip from "@/components/doctor/TagChip"
import { Button } from "@/components/ui/button"
import { formatRelative, RISK_ORIGIN_LABEL } from "@/lib/doctor"
import { useReviewRiskEvent, useRiskEvents } from "@/hooks/doctor/useRisk"

const SHOW = 3 // 디자인 카드에 보이는 줄 수 (나머지는 '전체 보기' = 위험 알림 화면)

// 위험 감지 알림: GET /doctor/risk-events?status=open + reviewed, '확인' → POST /doctor/risk-events/{id}/review
export default function RiskAlertCard({ today }: { today: string }) {
    const { data: open = [] } = useRiskEvents("open")
    const { data: reviewed = [] } = useRiskEvents("reviewed")
    const review = useReviewRiskEvent()
    const rows = [...open, ...reviewed].slice(0, SHOW)

    return (
        <Card>
            <div className="mb-3 flex items-center gap-2">
                <h3 className="text-title">위험 감지 알림</h3>
                {open.length > 0 && (
                    <span className="rounded-[5px] bg-risk-high-bg px-[7px] py-px text-micro font-bold text-risk-high">미확인 {open.length}</span>
                )}
                <Link href="/dashboard/risk" className="ml-auto text-caption-bold font-semibold text-brand-strong hover:underline">
                    전체 보기 →
                </Link>
            </div>
            {rows.length === 0 && <p className="border-t border-line py-3 text-body-s text-text-weak">확인할 위험 감지 알림이 없습니다.</p>}
            {rows.map((event) => (
                <div key={event.id} className="flex items-center gap-3.5 border-t border-line py-3">
                    <span className="w-[50px]"><RiskBadge grade={event.level} /></span>
                    <span className="w-11 shrink-0 text-body-m-bold">{event.patient.name}</span>
                    <span className="min-w-0 flex-1 text-body-s">
                        {event.evidence}
                        <TagChip className="ml-1.5">{RISK_ORIGIN_LABEL[event.origin]}</TagChip>
                    </span>
                    <span className="text-caption-s text-text-weak">{formatRelative(event.createdAt, today)}</span>
                    {event.status === "open" ? (
                        <Button size="md" disabled={review.isPending} onClick={() => review.mutate(event.id)}>확인</Button>
                    ) : (
                        <Button size="md" variant="outline" disabled className="border-border-input disabled:opacity-100">확인됨</Button>
                    )}
                </div>
            ))}
        </Card>
    )
}
