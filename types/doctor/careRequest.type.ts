// 의사 웹 - 진료 요청 확인 (backapp care_request_schema.py)
import { PatientBriefDTO } from "./patient.type";
import { AppointmentCreateDTO } from "./appointment.type";

/** 목록 탭: pending 응답 대기 / connected 연결됨 / closed 종료(최근 30일) */
export type CareRequestTab = "pending" | "connected" | "closed";

export type CareRequestStatus = "requested" | "contacting" | "connected" | "booked" | "cancelled" | "expired" | "crisis";
export type RequestContactStatus = "sent" | "available" | "declined" | "no_response";

/**
 * GET /doctor/care-requests?tab= 1건 (HospitalCareRequestDTO)
 * 연결 전 환자 나이·성별은 이번 범위가 아니다
 */
export interface CareRequestDTO {
    requestId: number;
    requestCode: string;              // R-000123
    requestType: "consult" | "treatment";
    sido: string | null;
    sigungu: string | null;
    preferredTime: string | null;
    memo: string | null;
    requestStatus: CareRequestStatus;
    contactStatus: RequestContactStatus;
    sentAt: string;
    expiresAt: string;                // 응답 마감 (sentAt + 제한 시간, 기본 60초)
    respondedAt: string | null;
    patient: PatientBriefDTO | null;  // 우리 병원과 연결되기 전에는 null
    requestMode: "nearby" | "direct"; // 근처 병원 / 병원 지정(직접 요청)
    isNewPatient: boolean | null;     // 연결 후에만: 우리 병원 진료 완료 0회면 true. 연결 전 null (결정-50)
    /** 우리 병원과 연결된 뒤에만: 이 요청으로 잡은 가장 최근 예약 (12-09 결정 D1) */
    appointment: {
        appointmentId: number;
        scheduledAt: string;
        endAt: string | null;
        contactMethod: "phone" | "chat";
        status: "booked" | "completed" | "cancelled" | "no_show" | "waiting" | "in_progress";
        createdAt: string;
    } | null;
}

/** GET·POST /care-requests/{id}/messages 1건 (RequestMessageDTO) */
export interface RequestMessageDTO {
    messageId: number;
    senderId: number;
    senderRole: "patient" | "doctor";
    senderName: string | null;
    content: string;
    createdAt: string;
    readAt: string | null;
}

/** POST /doctor/care-requests/{id}/appointment (contactMethod 필수) */
export type CareAppointmentCreateDTO = Omit<AppointmentCreateDTO, "patientId" | "tests" | "contactMethod"> & {
    contactMethod: "phone" | "chat";
};
