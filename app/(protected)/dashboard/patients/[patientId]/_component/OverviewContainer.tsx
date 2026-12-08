"use client"

import Card from "@/components/doctor/Card"
import LineChart from "@/components/doctor/LineChart"
import TagChip from "@/components/doctor/TagChip"
import { cn } from "@/lib/utils"
import { formatMD, formatMDTime, RISK_GRADE_LABEL, usePatientId } from "@/lib/doctor"
import { useAssessments } from "@/hooks/doctor/usePatient"
import { usePatientRiskEvents } from "@/hooks/doctor/useRisk"
import { useChatWeeklySummary } from "@/hooks/doctor/useChat"
import { usePatientMemos } from "@/hooks/doctor/useDoctorMemo"
import { RiskLevel } from "@/types/doctor/patient.type"

const RISK_BOX: Record<RiskLevel, { box: string; text: string }> = {
    high: { box: "bg-risk-high-bg", text: "text-risk-high" },
    medium: { box: "bg-risk-medium-bg", text: "text-risk-medium-text" },
    low: { box: "bg-brand-soft", text: "text-brand-strong" },
}

// 개요 탭: PHQ-9 경과 · 최근 위험 감지 · AI 상담 요약(7일, GET /doctor/patients/{id}/chat-sessions) · 고정 메모 (3열, 1280 실측 329px씩)
export default function OverviewContainer() {
    const patientId = usePatientId()
    const { data: phq9 } = useAssessments(patientId, "phq9", 3)
    const { data: risks = [] } = usePatientRiskEvents(patientId, 30)
    const { data: weekly } = useChatWeeklySummary(patientId)
    const { data: memos } = usePatientMemos(patientId)

    const points = phq9?.points ?? []
    const scores = points.map((p) => p.totalScore)
    const lo = Math.min(...scores)
    const hi = Math.max(...scores)
    const range = hi - lo || 6
    const pinned = memos?.items.find((m) => m.isPinned)

    return (
        <div className="grid grid-cols-3 gap-3.5">
            <Card outline>
                <div className="flex items-baseline gap-1.5">
                    <h3 className="text-title">PHQ-9 경과</h3>
                    <span className="text-micro text-text-weak">최근 {phq9?.months ?? 3}개월</span>
                </div>
                {points.length > 0 ? (
                    <>
                        <div className="mt-3 px-[6%]">
                            <LineChart values={scores} min={lo - range * 0.5} max={hi + range * 0.45} gridLines={4} className="h-[150px]"
                                label={`PHQ-9 점수 추이: ${points.map((p) => `${formatMD(p.assessedAt)} ${p.totalScore}점`).join(", ")}`} />
                        </div>
                        <div className="mt-2.5 flex justify-between px-[2%]">
                            {points.map((p) => (
                                <div key={p.assessedAt} className="text-center">
                                    <div className="text-caption font-bold">{p.totalScore}점</div>
                                    <div className="mt-0.5 text-micro-s text-text-weak">{formatMD(p.assessedAt)}</div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : <p className="mt-3 text-caption text-text-weak">최근 3개월 검사 기록이 없습니다.</p>}
            </Card>

            <Card outline>
                <h3 className="mb-3 text-title">최근 위험 감지</h3>
                <div className="flex flex-col gap-2.5">
                    {risks.slice(0, 2).map((r) => (
                        <div key={r.id} className={cn("flex items-center gap-3.5 rounded-r8 px-4 py-3", RISK_BOX[r.level].box)}>
                            <span className={cn("text-micro font-bold whitespace-nowrap", RISK_BOX[r.level].text)}>● {RISK_GRADE_LABEL[r.level]}</span>
                            <div className="min-w-0">
                                <div className="text-body-s font-bold">{r.evidence}</div>
                                <div className="mt-0.5 text-micro-s text-text-sub">
                                    {r.origin === "chat" ? formatMDTime(r.createdAt) : formatMD(r.createdAt)}
                                </div>
                            </div>
                        </div>
                    ))}
                    {risks.length === 0 && <p className="text-caption text-text-weak">최근 30일 위험 감지가 없습니다.</p>}
                </div>
            </Card>

            <Card outline>
                <div className="mb-2.5 flex items-baseline gap-1.5">
                    <h3 className="text-title">AI 상담 요약</h3>
                    <span className="text-micro text-text-weak">최근 7일</span>
                </div>
                {weekly ? (
                    <>
                        <ul className="list-disc pl-4 text-caption leading-[2]">
                            {weekly.points.map((p) => <li key={p}>{p}</li>)}
                        </ul>
                        <div className="mt-2.5 flex gap-1.5">
                            {weekly.topics.map((t) => <TagChip key={t} brand>#{t}</TagChip>)}
                        </div>
                    </>
                ) : <p className="text-caption text-text-weak">요약이 없습니다.</p>}
            </Card>

            <Card outline className="min-h-[140px] border-pin-line bg-pin-bg">
                <h3 className="mb-2.5 text-title">고정 메모</h3>
                {pinned ? (
                    <>
                        <p className="text-body-s leading-[1.6]">{pinned.content}</p>
                        <div className="mt-2.5 text-micro-s text-text-sub">{pinned.doctorName} · {formatMD(pinned.createdAt)}</div>
                    </>
                ) : <p className="text-caption text-text-weak">고정된 메모가 없습니다.</p>}
            </Card>
        </div>
    )
}
