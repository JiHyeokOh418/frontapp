"use client"

import Card from "@/components/doctor/Card"
import { useDashboardStats, useDashboardSummary } from "@/hooks/doctor/useDashboard"
import { cn } from "@/lib/utils"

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
    // 전체가 0이면 비율을 낼 수 없어 "–" 로 (0으로 나누지 않게)
    const percent = ready && total > 0 ? Math.round((part / total) * 100) : null
    const countUnit = unit.split(" ")[0] // "명 호전" → "명"

    return (
        <Card>
            <div className="text-caption text-text-sub">{label}</div>
            <div className="mt-2.5 mb-3 flex items-baseline gap-1">
                <span className="text-display">{headline ?? total ?? "—"}</span>
                <span className="text-caption text-text-sub">{unit}</span>
            </div>

            {/* 강조할 쪽 비율을 크게, 나머지 비율은 작게 (눈금 막대만으로는 비율이 잘 안 보여서) */}
            <div className="flex items-end justify-between">
                <div>
                    <div className="text-caption-s text-text-weak">{legend[0]}</div>
                    <div className={cn("text-display-s", text)}>{percent === null ? "–" : `${percent}%`}</div>
                </div>
                <div className="text-right">
                    <div className="text-caption-s text-text-weak">{legend[1]}</div>
                    <div className="text-caption-bold text-text-sub">{percent === null ? "–" : `${100 - percent}%`}</div>
                </div>
            </div>

            {/* 눈금 막대(TickBar) 대신 매끈한 막대 하나: 강조 비율만큼 카드 색으로 채운다 */}
            <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-bar-empty"
                role="img"
                aria-label={`${legend[0]} ${percent ?? 0}%, ${legend[1]} ${percent === null ? 0 : 100 - percent}%`}
            >
                <div className={cn("h-full rounded-full", bar)} style={{ width: `${percent ?? 0}%` }} />
            </div>

            {/* 실제 수는 막대 아래에 작게 */}
            <div className="mt-2 flex justify-between text-caption-s text-text-weak">
                <span>{ready ? `${part}${countUnit}` : "—"}</span>
                <span>{ready ? `${total - part}${countUnit}` : "—"}</span>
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
