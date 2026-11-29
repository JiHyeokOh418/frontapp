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

/** 사이드바 의사 정보 [API 없음]: users.name, doctor_profiles.specialty, rooms.name */
export interface DoctorProfileDTO {
    name: string;
    position: string | null;     // [ERD에 없음] 직함 (디자인 '원장')
    specialty: string | null;
    roomName: string | null;
}

/** 의사 메인 통계 [API 없음]: 디자인에만 있는 카드들 */
export interface DashboardStatsDTO {
    patientCount: { active: number; ended: number };          // 담당 환자 (care_relations.ended_at)
    riskEventCount7d: number;                                  // 위험 감지 알림(7일) 전체
    phq9Change: { improved: number; notImproved: number };     // PHQ-9 변화(지난 진료 대비)
    gender: { female: number; male: number };
    ageGroups: { label: string; count: number }[];             // 연령대
    weeklyVisits: { weekStart: string; count: number }[];      // 주간 진료 건수 (최근 8주)
    riskDistribution: { grade: RiskGrade; count: number }[];   // 위험도별 환자 분포
    phq9Severity: { label: string; count: number }[];          // PHQ-9 중증도 분포
}
