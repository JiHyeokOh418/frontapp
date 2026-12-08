"use client"

import { useToday } from "@/lib/doctor"
import { useDashboardSummary, useDoctorProfile } from "@/hooks/doctor/useDashboard"
import DashboardTopBar from "./DashboardTopBar"
import SummaryCards from "./SummaryCards"
import AgeChartCard from "./AgeChartCard"
import WeeklyVisitCard from "./WeeklyVisitCard"
import RiskAlertCard from "./RiskAlertCard"
import TodayScheduleCard from "./TodayScheduleCard"
import DistributionCard from "./DistributionCard"

// F-02 의사 메인 (디자인: Main.dc.html, 이전 Figma: Doctormanagechart)
// 사용 API: D-1 ~ D-6 (요약, 오늘 예약, 위험 감지 알림·확인) + 통계 카드 (GET /doctor/dashboard/stats), 의사 이름 (GET /doctor/me)
// 배치 (1280 실측): 요약 4열 / [연령대·주간 2열 + 위험 알림] : 오늘 예약 = 3fr : 1fr / 분포 2열
export default function DashboardContainer() {
    const today = useToday()
    const { data: doctor } = useDoctorProfile()
    const { dataUpdatedAt } = useDashboardSummary(today)
    // '오늘 09:00 갱신': 요약을 받아 온 시각 (받기 전에는 표시하지 않음)
    const updated = dataUpdatedAt ? new Date(dataUpdatedAt).toTimeString().slice(0, 5) : null

    return (
        <div className="flex flex-col gap-4">
            <DashboardTopBar today={today} />

            <div>
                <h1 className="text-heading-1 tracking-[-0.3px]">{doctor ? `${doctor.name} 선생님의 진료 현황` : "진료 현황"}</h1>
                <p className="mt-1 text-caption-bold font-normal text-text-sub">
                    담당 환자 기준{updated && ` · 오늘 ${updated} 갱신`}
                </p>
            </div>

            <SummaryCards today={today} />

            <div className="grid grid-cols-[3fr_1fr] gap-3.5">
                <div className="flex min-w-0 flex-col gap-3.5">
                    <div className="grid grid-cols-2 gap-3.5">
                        <AgeChartCard />
                        <WeeklyVisitCard />
                    </div>
                    <RiskAlertCard today={today} />
                </div>
                <TodayScheduleCard today={today} />
            </div>

            <DistributionCard />
        </div>
    )
}
