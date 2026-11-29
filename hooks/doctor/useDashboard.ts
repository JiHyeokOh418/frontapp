// 의사 메인 조회 훅
import { useQuery } from "@tanstack/react-query"
import { getDashboardStatsApi, getDashboardSummaryApi, getDoctorProfileApi } from "@/api/doctor/dashboard.api"

export const dashboardKeys = {
    all: ["doctor", "dashboard"] as const,
    summary: (date: string) => ["doctor", "dashboard", "summary", date] as const,
}

export const useDashboardSummary = (date: string) =>
    useQuery({ queryKey: dashboardKeys.summary(date), queryFn: () => getDashboardSummaryApi(date) })

// [API 없음] mock
export const useDoctorProfile = () =>
    useQuery({ queryKey: ["doctor", "profile"], queryFn: getDoctorProfileApi })

// [API 없음] mock
export const useDashboardStats = () =>
    useQuery({ queryKey: ["doctor", "dashboard", "stats"], queryFn: getDashboardStatsApi })
