"use client"

import Card from "@/components/doctor/Card"
import LineChart from "@/components/doctor/LineChart"
import { useDashboardStats } from "@/hooks/doctor/useDashboard"

// 주간 진료 건수 (최근 8주, GET /doctor/dashboard/stats)
export default function WeeklyVisitCard() {
    const { data: stats } = useDashboardStats()
    const values = stats?.weeklyVisits.map((w) => w.count) ?? []
    const current = values.at(-1)
    const diff = values.length > 1 ? values[values.length - 1] - values[values.length - 2] : null
    const min = Math.min(...values)
    const max = Math.max(...values)
    const pad = (max - min || 1) * 0.25

    return (
        <Card>
            <h3 className="text-title">주간 진료 건수 (최근 8주)</h3>
            <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-display">{current ?? "—"}건</span>
                {diff !== null && (
                    <span className={diff >= 0 ? "text-caption-s font-bold text-safe" : "text-caption-s font-bold text-risk-high"}>
                        {diff >= 0 ? "▲" : "▼"}{Math.abs(diff)} 지난주 대비
                    </span>
                )}
            </div>
            {values.length > 0 && (
                <div className="relative mt-3 h-[104px] border-b border-line px-2 pb-2">
                    <LineChart
                        values={values} min={min - pad} max={max + pad} highlightLast className="h-full"
                        label={`최근 8주 주간 진료 건수 추이, 이번 주 ${current}건`}
                    />
                </div>
            )}
            <div className="mt-1.5 flex justify-between text-micro-s text-text-weak">
                <span>8주 전</span>
                <span>이번 주</span>
            </div>
        </Card>
    )
}
