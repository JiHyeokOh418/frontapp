// 의사 메인 (D-1 ~ D-6)
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { dashboardStats, doctorProfile, todayCounts } from "@/mocks/doctor/dashboard.mock"
import { riskEvents } from "@/mocks/doctor/risk.mock"
import { DashboardStatsDTO, DashboardSummaryDTO, DoctorProfileDTO } from "@/types/doctor/dashboard.type"

// 상단 요약: GET /doctor/dashboard/summary?date=
export const getDashboardSummaryApi = async (date: string): Promise<DashboardSummaryDTO> => {
    if (USE_MOCK) {
        return mockResponse({
            date,
            ...todayCounts,
            openRiskCount: riskEvents.filter((event) => event.status === "open").length,
        })
    }
    return doctorRequest<DashboardSummaryDTO>("/dashboard/summary", { query: { date } })
}

// 사이드바 의사 정보: GET /doctor/me
export const getDoctorProfileApi = async (): Promise<DoctorProfileDTO> => {
    if (USE_MOCK) return mockResponse(doctorProfile)
    return doctorRequest<DoctorProfileDTO>("/me")
}

// 담당 환자 수·연령대·주간 진료·위험도 분포·PHQ-9 분포 등: GET /doctor/dashboard/stats
export const getDashboardStatsApi = async (): Promise<DashboardStatsDTO> => {
    if (USE_MOCK) return mockResponse(dashboardStats)
    return doctorRequest<DashboardStatsDTO>("/dashboard/stats")
}
