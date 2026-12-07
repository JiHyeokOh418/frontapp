// 의사 웹 - 진료 예약 (appointments, appointment_changes)
import { Gender, PatientBriefDTO } from "./patient.type";

/** appointments.status */
export type AppointmentStatus = "booked" | "completed" | "cancelled" | "no_show" | "waiting" | "in_progress";

/** GET /doctor/appointments?date= 1건 (DoctorAppointmentResponseDTO) */
export interface DoctorAppointmentDTO {
    appointmentId: number;
    scheduledAt: string;
    endAt: string | null;
    patient: PatientBriefDTO & {
        gender?: Gender | null;        // [API 없음] 디자인 '남·23세'
        birthDate?: string | null;     // [API 없음]
    };
    visitType: "first" | "return" | null;
    kind: "treatment" | "psych_test";
    contactMethod: "phone" | "chat";
    roomId: number | null;
    roomName?: string | null;          // [API 없음] rooms.name (GET /doctor/rooms 는 명세 표에 없음)
    status: AppointmentStatus;
}

/** 예약 변경 이력 (AppointmentChangeResponseDTO) */
export interface AppointmentChangeDTO {
    id: number;
    changeType: "reschedule" | "cancel";
    fromAt: string | null;
    toAt: string | null;
    reason: string | null;
    requestedBy: "patient" | "doctor";
    changedBy: number | null;
    createdAt: string;
}

/** 예약 1건 상세 (AppointmentDetailResponseDTO) */
export interface AppointmentDetailDTO extends DoctorAppointmentDTO {
    tests: string[] | null;
    patientNote: string | null;
    completedAt: string | null;
    changes: AppointmentChangeDTO[];
}

/** 다음 예약 (NextAppointmentDTO): 지금 이후 내 예약 중 booked·waiting 상태로 가장 이른 1건 (month와 무관) */
export interface NextAppointmentDTO {
    appointmentId: number;
    scheduledAt: string;
    dDay: number;               // 예약 날짜 - 오늘 (KST 날짜 기준, 오늘이면 0)
}

/** GET /doctor/patients/{id}/appointments?month= (PatientAppointmentsResponseDTO) */
export interface PatientAppointmentsDTO {
    patient: PatientBriefDTO;
    month: string;
    rescheduleCount: number;
    cancelCount: number;
    noShowCount: number;
    items: AppointmentDetailDTO[];
    nextAppointment: NextAppointmentDTO | null;
}

/** POST /doctor/appointments (AppointmentCreateDTO). 시각은 +09:00 시간대를 꼭 붙인다 */
export interface AppointmentCreateDTO {
    patientId: number;
    scheduledAt: string;
    endAt?: string;
    kind?: "treatment" | "psych_test";
    contactMethod?: "phone" | "chat";
    roomId?: number;
    tests?: string[];
}

/** PUT /doctor/appointments/{id} (AppointmentRescheduleDTO) */
export interface AppointmentRescheduleDTO {
    scheduledAt: string;
    endAt?: string;
    reason?: string;
}

/** PUT /doctor/appointments/{id}/status */
export type AppointmentStatusUpdate = "waiting" | "in_progress" | "completed" | "no_show";

/** GET /doctor/rooms 1건 (RoomResponseDTO): 내 병원의 사용 중인 방 */
export interface RoomDTO {
    id: number;
    name: string;
    roomType: "consult" | "exam";
}

/** GET /doctor/calendar?month= (CalendarResponseDTO): 예약이 있는 날만, 취소 제외 건수 */
export interface CalendarDTO {
    month: string;
    days: { date: string; treatmentCount: number; psychTestCount: number }[];
}
