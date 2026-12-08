"use client"

import Card from "@/components/doctor/Card"
import TickBar from "@/components/doctor/TickBar"
import { useDashboardStats, useDashboardSummary } from "@/hooks/doctor/useDashboard"

interface KpiProps {
    label: string
    headline?: number       // 큰 숫자 (없으면 total)
    total: number | undefined
    unit: string
    legend: [string, string]
    part: number | undefined
    bar: string     // 막대 색 클래스
    text: string    // 왼쪽 숫자 색 클래스
}

function KpiCard({ label, headline, total, unit, legend, part, bar, text }: KpiProps) {
    const ready = total !== undefined && part !== undefined
    return (
        <Card>
            <div className="text-caption text-text-sub">{label}</div>
            <div className="mt-2.5 mb-1.5 flex items-baseline gap-1">
                <span className="text-display">{headline ?? total ?? "—"}</span>
                <span className="text-caption text-text-sub">{unit}</span>
            </div>
            <div className="flex justify-between text-caption-s text-text-weak">
                <span>{legend[0]}</span>
                <span>{legend[1]}</span>
            </div>
            <div className="mt-1.5 mb-2">
                <TickBar part={part ?? 0} whole={ready ? total : 0} colorClass={bar} />
            </div>
            <div className="flex justify-between text-caption-bold">
                <span className={text}>{ready ? part : "—"}</span>
                <span className="text-text-strong">{ready ? total - part : "—"}</span>
            </div>
        </Card>
    )
}

// 요약 4칸: 담당 환자 · 오늘 예약 · 위험 감지 알림(7일) · PHQ-9 변화 (GET /doctor/dashboard/stats + summary)
export default function SummaryCards({ today }: { today: string }) {
    const { data: summary } = useDashboardSummary(today)
    const { data: stats } = useDashboardStats()

    return (
        <div className="grid grid-cols-4 gap-3.5">
            <KpiCard
                label="담당 환자" unit="명" legend={["진료 중", "종결"]}
                total={stats ? stats.patientCount.active + stats.patientCount.ended : undefined}
                part={stats?.patientCount.active} bar="bg-brand" text="text-brand"
            />
            <KpiCard
                label="오늘 예약" unit="건" legend={["완료", "예정"]}
                total={summary?.todayCount} part={summary?.completedCount} bar="bg-safe" text="text-safe"
            />
            {/* 7일 전체 건수는 stats.riskEventCount7d, 미확인은 summary.openRiskCount */}
            <KpiCard
                label="위험 감지 알림(7일)" unit="건" legend={["미확인", "확인함"]}
                total={stats?.riskEventCount7d} part={summary?.openRiskCount} bar="bg-risk-high" text="text-risk-high"
            />
            <KpiCard
                label="PHQ-9 변화(직전 검사 대비)" unit="명 호전" legend={["호전", "악화·유지"]}
                total={stats ? stats.phq9Change.improved + stats.phq9Change.notImproved : undefined}
                headline={stats?.phq9Change.improved}
                part={stats?.phq9Change.improved} bar="bg-chart-orange" text="text-chart-orange"
            />
        </div>
    )
}
