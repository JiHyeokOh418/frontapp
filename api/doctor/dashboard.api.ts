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

// [API 없음] 사이드바 의사 정보. 명세 표에 주소가 없어 실제 모드에서는 null (화면은 빈 상태)
// (backapp 에는 GET /users/me, GET /doctor/rooms 가 있음 → 명세에 넣으면 교체)
export const getDoctorProfileApi = async (): Promise<DoctorProfileDTO | null> =>
    mockResponse(USE_MOCK ? doctorProfile : null)

// [API 없음] 담당 환자 수·연령대·주간 진료·위험도 분포·PHQ-9 분포 등. 실제 모드에서는 null
export const getDashboardStatsApi = async (): Promise<DashboardStatsDTO | null> =>
    mockResponse(USE_MOCK ? dashboardStats : null)
