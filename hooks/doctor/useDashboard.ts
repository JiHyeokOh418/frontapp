// 의사 메인 조회 훅
import { useQuery } from "@tanstack/react-query"
import { getDashboardStatsApi, getDashboardSummaryApi, getDoctorProfileApi } from "@/api/doctor/dashboard.api"

export const dashboardKeys = {
    all: ["doctor", "dashboard"] as const,
    summary: (date: string) => ["doctor", "dashboard", "summary", date] as const,
}

export const useDashboardSummary = (date: string) =>
    useQuery({ queryKey: dashboardKeys.summary(date), queryFn: () => getDashboardSummaryApi(date) })

// 사이드바 의사 정보: GET /doctor/me
export const useDoctorProfile = () =>
    useQuery({ queryKey: ["doctor", "profile"], queryFn: getDoctorProfileApi })

// 의사 메인 통계: GET /doctor/dashboard/stats
export const useDashboardStats = () =>
    useQuery({ queryKey: ["doctor", "dashboard", "stats"], queryFn: getDashboardStatsApi })
