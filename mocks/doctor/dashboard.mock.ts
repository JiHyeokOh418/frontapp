// mock: 의사 메인 (디자인 '의사 메인' 샘플 값)
import { DashboardStatsDTO, DoctorProfileDTO } from "@/types/doctor/dashboard.type"

export const doctorProfile: DoctorProfileDTO = {
    name: "이은솔",
    specialty: "정신건강의학과",
    hospitalName: "마음숲정신건강의학과의원",
}

// 오늘 예약 9건 · 완료 2 (미확인 위험 알림 수는 risk.mock 에서 센다)
export const todayCounts = { todayCount: 9, completedCount: 2, waitingCount: 5 }

// GET /doctor/dashboard/stats (디자인 샘플 값)
export const dashboardStats: DashboardStatsDTO = {
    patientCount: { active: 36, ended: 6 },
    riskEventCount7d: 5,
    phq9Change: { improved: 24, notImproved: 12 },
    gender: { female: 26, male: 16 },
    ageGroups: [
        { label: "10대", count: 4 },
        { label: "20대", count: 14 },
        { label: "30대", count: 11 },
        { label: "40대", count: 7 },
        { label: "50대", count: 4 },
        { label: "60대+", count: 2 },
    ],
    weeklyVisits: [24, 26, 23, 28, 26, 27, 27, 31].map((count, i) => ({
        weekStart: `2026-${i < 4 ? "10" : "11"}-${String(i < 4 ? 5 + i * 7 : 2 + (i - 4) * 7).padStart(2, "0")}`,
        count,
    })),
    riskDistribution: [
        { grade: "high", count: 3 },
        { grade: "medium", count: 8 },
        { grade: "low", count: 12 },
        { grade: "none", count: 19 },
    ],
    phq9Severity: [
        { label: "정상 (0–4)", count: 6 },
        { label: "경도 (5–9)", count: 11 },
        { label: "중등도 (10–19)", count: 15 },
        { label: "중증 (20–27)", count: 4 },
    ],
}
