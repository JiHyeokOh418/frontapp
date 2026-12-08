"use client"

import Card from "@/components/doctor/Card"
import { cn } from "@/lib/utils"
import { useDashboardStats } from "@/hooks/doctor/useDashboard"

const BAR_MAX = 96 // 가장 많은 연령대 막대 높이 (디자인 px)

// 담당 환자 연령대 (GET /doctor/dashboard/stats): 가장 많은 연령대만 진한 색
export default function AgeChartCard() {
    const { data: stats } = useDashboardStats()
    const groups = stats?.ageGroups ?? []
    const max = Math.max(1, ...groups.map((g) => g.count))
    const total = stats ? stats.gender.female + stats.gender.male : 0
    const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0)

    return (
        <Card>
            <div className="flex items-baseline justify-between">
                <h3 className="text-title">담당 환자 연령대</h3>
                {stats && <span className="text-micro text-text-weak">총 {total}명</span>}
            </div>
            {stats && (
                <div className="mt-2 flex gap-3 text-micro text-text-sub">
                    <span className="flex items-center gap-1">
                        <span className="size-2 rounded-full bg-brand-strong" />
                        <b className="font-semibold text-brand-strong">여 {stats.gender.female} ({pct(stats.gender.female)}%)</b>
                    </span>
                    <span className="flex items-center gap-1">
                        <span className="size-2 rounded-full bg-chart-gray" />
                        남 {stats.gender.male} ({pct(stats.gender.male)}%)
                    </span>
                </div>
            )}
            <div
                role="img"
                aria-label={`연령대별 환자 수: ${groups.map((g) => `${g.label} ${g.count}`).join(", ")}`}
                className="mt-3 flex h-[140px] items-end gap-2"
            >
                {groups.map((g) => {
                    const top = g.count === max
                    return (
                        <div key={g.label} className="flex flex-1 flex-col items-center justify-end gap-1">
                            <span className={cn("text-micro-s font-semibold", top ? "text-brand-strong" : "text-text-sub")}>{g.count}</span>
                            <span
                                className={cn("w-[22px] rounded-[4px]", top ? "bg-brand-strong" : "bg-brand-tint")}
                                style={{ height: Math.round((g.count / max) * BAR_MAX) }}
                            />
                            <span className="text-micro-s text-text-weak">{g.label}</span>
                        </div>
                    )
                })}
            </div>
        </Card>
    )
}
