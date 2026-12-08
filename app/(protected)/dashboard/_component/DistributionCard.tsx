"use client"

import Card from "@/components/doctor/Card"
import ProgressBar from "@/components/doctor/ProgressBar"
import { cn } from "@/lib/utils"
import { RISK_GRADE_LABEL, SEVERITY_LABEL } from "@/lib/doctor"
import { useDashboardStats } from "@/hooks/doctor/useDashboard"
import { RiskGrade } from "@/types/doctor/patient.type"

// 분포 막대 색은 디자인 그대로 (뱃지 색과 다름: 관찰 #8AA4EC, 안정 #62C96E)
const GRADE_COLOR: Record<RiskGrade, string> = {
    high: "bg-risk-high", medium: "bg-chart-orange", low: "bg-chart-blue", none: "bg-chart-green",
}
const SEVERITY_COLOR = ["bg-chart-green", "bg-brand", "bg-chart-orange", "bg-risk-high"]

// 위험도별 환자 분포 · PHQ-9 중증도 분포: GET /doctor/dashboard/stats
export default function DistributionCard() {
    const { data: stats } = useDashboardStats()
    const risk = stats?.riskDistribution ?? []
    const severity = stats?.phq9Severity ?? []
    const severityMax = Math.max(1, ...severity.map((s) => s.count)) / 0.9 // 가장 많은 칸이 90%

    return (
        <Card>
            <div className="grid grid-cols-2 gap-x-10">
                <div>
                    <h3 className="text-title">위험도별 환자 분포</h3>
                    <div
                        role="img"
                        aria-label={`위험도별 환자 수: ${risk.map((r) => `${RISK_GRADE_LABEL[r.grade]} ${r.count}`).join(", ")}`}
                        className="mt-3.5 mb-3 flex h-4 overflow-hidden rounded-[4px]"
                    >
                        {risk.map((r) => <span key={r.grade} className={GRADE_COLOR[r.grade]} style={{ flexGrow: r.count }} />)}
                    </div>
                    <div className="flex gap-3">
                        {risk.map((r) => (
                            <div key={r.grade} className="flex-1">
                                <div className="flex items-center gap-1 text-micro text-text-sub">
                                    <span className={cn("size-[7px] rounded-full", GRADE_COLOR[r.grade])} />
                                    {RISK_GRADE_LABEL[r.grade]}
                                </div>
                                <div className="mt-1 text-title">{r.count}명</div>
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                    <div className="mb-2 flex items-baseline gap-2">
                        <h3 className="text-title">PHQ-9 중증도 분포</h3>
                        <span className="text-micro text-text-weak">최근 검사 기준</span>
                    </div>
                    {severity.map((s, i) => (
                        <div key={s.label} className="flex h-[22px] items-center gap-3">
                            <span className="w-[86px] text-caption-s text-text-sub">{SEVERITY_LABEL[s.label] ?? s.label}</span>
                            <ProgressBar ratio={s.count / severityMax} colorClass={SEVERITY_COLOR[i]} />
                            <span className="w-[30px] text-right text-caption-bold">{s.count}명</span>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    )
}
