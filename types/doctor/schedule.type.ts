// 의사 웹 - 환자 앱 캘린더 일정 (backapp doctor_schedule_schema.py)

/**
 * 의사가 넣을 수 있는 종류: counseling 상담 / notice 안내 / exam 검사
 * (schedule_type 의 appointment·personal 은 조회 결과에 오지 않는다 → [API 없음] 환자 개인 일정 줄)
 */
export type DoctorScheduleType = "counseling" | "notice" | "exam";

/** GET /doctor/patients/{id}/schedules?month= 1건 (DoctorScheduleResponseDTO) */
export interface DoctorScheduleDTO {
    scheduleId: number;
    scheduleType: DoctorScheduleType;
    title: string;
    memo: string | null;
    startAt: string;
    endAt: string | null;
    remindAt: string | null;
    appointmentId: number | null;
    createdBy: number;
    editable: boolean;            // 내가 넣은 상담·안내·검사 일정만 true
}

/** POST /doctor/patients/{id}/schedules. 시각은 +09:00 를 붙인다 */
export interface DoctorScheduleCreateDTO {
    scheduleType: DoctorScheduleType;
    title: string;                // 100자
    startAt: string;
    endAt?: string | null;
    memo?: string | null;         // 255자
    remindAt?: string | null;     // 시작 전이어야 한다
}

/** PUT /doctor/schedules/{id}: 보낸 값만 수정 (endAt·memo·remindAt 은 null 이면 지움) */
export type DoctorScheduleUpdateDTO = Partial<DoctorScheduleCreateDTO>;
