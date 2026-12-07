// 의사 웹 - 환자 (목록·헤더·척도·사전 문진·감정 리포트)
// 필드 기준: realrealERD-snapshot_2026-11-24.json + backapp feat/doctor-main doctor_schema.py (camelCase)
// [API 없음] = 디자인에는 있지만 응답에 없는 값 (mock으로만 채움, 실제 서버 응답에서는 undefined)
// [ERD에 없음] = ERD 칼럼으로도 만들 수 없는 값

/** risk_events.level */
export type RiskLevel = "low" | "medium" | "high";

/**
 * 화면 위험도 4단계 [ERD에 없음]: 디자인은 높음·주의·관찰·안정, ERD는 3단계
 * [가정] high=높음, medium=주의, low=관찰, 확인 안 한 알림 없음(null)=안정
 */
export type RiskGrade = RiskLevel | "none";

/** users.gender */
export type Gender = "male" | "female";

/** assessment_results.instrument */
export type Instrument = "phq9" | "gad7" | "isi" | "bdi2";

/** 응답 안에 들어가는 환자 요약 (DoctorPatientBriefDTO) */
export interface PatientBriefDTO {
    id: number;            // users.id
    name: string | null;   // users.name
}

/** 환자 목록 탭 (GET /doctor/patients?tab=) */
export type PatientTab = "all" | "waiting" | "booked";

/** 진료 상태 [ERD에 없음]: 진료 중 · 초진 예정 · 종결 (care_relations.ended_at, appointments.visit_type 에서 계산한다고 가정) */
export type CareStatus = "active" | "first_scheduled" | "ended";

/** GET /doctor/patients 1행 (DoctorPatientResponseDTO + 디자인 열) */
export interface DoctorPatientDTO {
    id: number;
    name: string | null;
    gender: Gender | null;
    birthDate: string | null;                  // users.birth_date (YYYY-MM-DD)
    riskLevel: RiskLevel | null;               // 확인 안 한 알림 중 가장 높은 등급
    appointment: {                             // 그날 예약
        appointmentId: number;
        scheduledAt: string;
        status: string;
    } | null;
    chartNo?: string | null;                   // [API 없음] patient_charts.chart_no
    latestPhq9?: number | null;                // [API 없음] assessment_results 최근 PHQ-9
    phq9Change?: number | null;                // [API 없음] 직전 대비 차이 (null = 신규)
    openRiskCount?: number;                    // [API 없음] 미확인 알림 수
    lastVisitAt?: string | null;               // [API 없음] 최근 진료 (appointments.completed_at)
    nextAppointmentAt?: string | null;         // [API 없음] 다음 예약
    chatCount7d?: number;                      // [API 없음] AI 상담(7일) 횟수
    careStatus?: CareStatus;                   // [API 없음]
}

/** GET /doctor/patients/{id} 환자 상세 헤더 (DoctorPatientProfileResponseDTO). 차트·진료 이력은 내 병원 기준 */
export interface PatientProfileDTO {
    id: number;
    name: string | null;
    gender: Gender | null;
    birthDate: string | null;
    chartNo: string | null;          // patient_charts.chart_no
    riskLevel: RiskLevel | null;     // 확인 안 한 알림 중 가장 높은 등급 (없으면 null)
    visitCount: number;              // 내 병원 진료 완료(completed) 예약 수. 0 이면 초진, N 이면 '재진 N회차'
    firstVisitAt: string | null;     // 내 병원 첫 진료 완료 예약의 예약 시각 (없으면 null)
}

/** 척도 측정 1회 (AssessmentPointDTO) */
export interface AssessmentPointDTO {
    assessedAt: string;
    totalScore: number;
    severity: string | null;   // assessment_results.severity (VARCHAR, 예: moderate)
}

/** GET /doctor/patients/{id}/assessments?instrument=&months= (AssessmentTrendResponseDTO) */
export interface AssessmentTrendDTO {
    patientId: number;
    instrument: Instrument;
    months: number;
    points: AssessmentPointDTO[];        // 오래된 순
    latest: AssessmentPointDTO | null;
    previous: AssessmentPointDTO | null;
}

/** 사전 문진 척도 카드 (IntakeScoreDTO) */
export interface IntakeScoreDTO {
    instrument: Instrument;
    totalScore: number | null;
    severity: string | null;
    assessedAt: string | null;
}

/** 사전 문진 문항별 응답 (IntakeAnswerDTO) */
export interface IntakeAnswerDTO {
    itemKey: string;
    label: string;
    instrument: Instrument | null;
    itemNo: number | null;
    answerType: string;
    options: unknown;
    required: boolean;
    status: "pending" | "done" | "skipped";
    skipReason: string | null;
    value: unknown;              // 척도 문항은 0~3 숫자
}

/** GET /doctor/patients/{id}/intake (IntakeResultResponseDTO) */
export interface IntakeResultDTO {
    patient: PatientBriefDTO;
    sessionId: number;
    status: string;
    startedAt: string | null;
    endedAt: string | null;
    scores: IntakeScoreDTO[];    // phq9, gad7, isi 순서
    answers: IntakeAnswerDTO[];
    chiefComplaint: string | null;
    findings: unknown;
    contextSummary: string | null;
    history: { id: number; status: string; startedAt: string | null }[];
}

/** emotion_analyses.dominant */
export type EmotionType = "anger" | "joy" | "anxiety" | "embarrassment" | "sadness" | "hurt";

/** 감정 리포트 기간 */
export type EmotionPeriod = "week" | "month" | "3months";

/** GET /doctor/patients/{id}/emotion-report?period= (EmotionReportResponseDTO) */
export interface EmotionReportDTO {
    patientId: number;
    period: EmotionPeriod;
    startDate: string;
    endDate: string;
    summary: {
        avgMoodScore: number | null;     // 1~5
        moodChange: number | null;
        recordedDays: number;
        totalDays: number;
        topEmotion: EmotionType | null;
    };
    dailyMoods: { date: string; moodScore: number; moodTag: string | null }[];
    weeklyEmotions: { weekStart: string; total: number; ratios: Partial<Record<EmotionType, number>> }[];
    keywords: { keyword: string; count: number }[];
    timeSlots: { slot: "dawn" | "morning" | "afternoon" | "evening"; count: number }[];
}
