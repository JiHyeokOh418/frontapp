// 의사 웹 - 의사 메인
import { RiskGrade } from "./patient.type";

/** GET /doctor/dashboard/summary?date= (DashboardSummaryResponseDTO) */
export interface DashboardSummaryDTO {
    date: string;
    todayCount: number;       // 오늘 예약 (취소 제외)
    completedCount: number;   // 진료 완료
    waitingCount: number;     // 대기 중
    openRiskCount: number;    // 확인 안 한 위험 알림
}

/** GET /doctor/me 사이드바 의사 정보 (DoctorMeResponseDTO) */
export interface DoctorProfileDTO {
    name: string | null;
    specialty: string | null;      // doctor_profiles.specialty
    hospitalName: string | null;   // hospitals.name
}

/** GET /doctor/dashboard/stats 의사 메인 통계 (DashboardStatsResponseDTO) */
export interface DashboardStatsDTO {
    patientCount: { active: number; ended: number };          // 담당 환자 (care_relations.ended_at)
    riskEventCount7d: number;                                  // 위험 감지 알림(7일) 전체
    phq9Change: { improved: number; notImproved: number };     // PHQ-9 변화(직전 검사 대비, 측정 2회 이상 환자만)
    gender: { female: number; male: number };
    ageGroups: { label: string; count: number }[];             // 연령대
    weeklyVisits: { weekStart: string; count: number }[];      // 주간 진료 건수 (최근 8주)
    riskDistribution: { grade: RiskGrade; count: number }[];   // 위험도별 환자 분포
    phq9Severity: { label: string; count: number }[];          // PHQ-9 중증도 분포 (label 은 assessment_results.severity 값)
}
