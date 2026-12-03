// 진료 예약 (D-15 ~ D-19)
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { MOCK_TODAY } from "@/lib/doctor"
import { todayCounts } from "@/mocks/doctor/dashboard.mock"
import { patientAppointments, todayAppointments } from "@/mocks/doctor/appointment.mock"
import { patients } from "@/mocks/doctor/patient.mock"
import {
    AppointmentCreateDTO, AppointmentDetailDTO, AppointmentRescheduleDTO, AppointmentStatusUpdate,
    DoctorAppointmentDTO, PatientAppointmentsDTO
} from "@/types/doctor/appointment.type"

// 오늘 예약 일정: GET /doctor/appointments?date=
export const getAppointmentsApi = async (date: string): Promise<DoctorAppointmentDTO[]> => {
    if (USE_MOCK) return mockResponse(todayAppointments.filter((a) => a.scheduledAt.startsWith(date)))
    return doctorRequest<DoctorAppointmentDTO[]>("/appointments", { query: { date } })
}

// 환자별 예약: GET /doctor/patients/{patientId}/appointments?month=
// 디자인은 전체 이력(총 7건)을 보여 준다. 백엔드는 month 가 없으면 이번 달만 준다 (보고 항목)
export const getPatientAppointmentsApi = async (patientId: number, month?: string): Promise<PatientAppointmentsDTO> => {
    if (USE_MOCK) {
        const items = patientAppointments
            .filter((a) => a.patient.id === patientId && (!month || a.scheduledAt.startsWith(month)))
            .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt))
        return mockResponse({
            patient: { id: patientId, name: patients.find((p) => p.id === patientId)?.name ?? null },
            month: month ?? MOCK_TODAY.slice(0, 7),
            rescheduleCount: items.flatMap((a) => a.changes).filter((c) => c.changeType === "reschedule").length,
            cancelCount: items.filter((a) => a.status === "cancelled").length,
            noShowCount: items.filter((a) => a.status === "no_show").length,
            items,
        })
    }
    return doctorRequest<PatientAppointmentsDTO>(`/patients/${patientId}/appointments`, { query: { month } })
}

const mockNow = () => `${MOCK_TODAY}T${new Date().toTimeString().slice(0, 5)}:00+09:00`

const findMock = (appointmentId: number) => {
    const found = patientAppointments.find((a) => a.appointmentId === appointmentId)
    if (!found) throw new Error("예약을 찾을 수 없습니다.")
    return found
}

// 예약 추가: POST /doctor/appointments
export const createAppointmentApi = async (body: AppointmentCreateDTO): Promise<AppointmentDetailDTO> => {
    if (USE_MOCK) {
        const patient = patients.find((p) => p.id === body.patientId)
        const hasVisit = patientAppointments.some((a) => a.patient.id === body.patientId && a.status === "completed")
        const created: AppointmentDetailDTO = {
            appointmentId: Date.now(),
            scheduledAt: body.scheduledAt,
            endAt: body.endAt ?? null,
            patient: { id: body.patientId, name: patient?.name ?? null },
            visitType: hasVisit ? "return" : "first",   // 임의결정 D-26
            kind: body.kind ?? "treatment",
            contactMethod: body.contactMethod ?? "phone", // 임의결정 D-29
            roomId: body.roomId ?? null,
            status: "booked",
            tests: body.tests ?? null,
            patientNote: null,
            completedAt: null,
            changes: [],
        }
        patientAppointments.push(created)
        if (body.scheduledAt.startsWith(MOCK_TODAY)) {
            todayAppointments.push({ ...created, patient: { ...created.patient, gender: patient?.gender, birthDate: patient?.birthDate } })
            todayAppointments.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
            todayCounts.todayCount += 1
        }
        return mockResponse(created)
    }
    return doctorRequest<AppointmentDetailDTO>("/appointments", { method: "POST", body })
}

// 일정 변경: PUT /doctor/appointments/{appointmentId}
export const rescheduleAppointmentApi = async (
    appointmentId: number, body: AppointmentRescheduleDTO
): Promise<AppointmentDetailDTO> => {
    if (USE_MOCK) {
        const target = findMock(appointmentId)
        target.changes.push({
            id: Date.now(), changeType: "reschedule", fromAt: target.scheduledAt, toAt: body.scheduledAt,
            reason: body.reason ?? null, requestedBy: "doctor", changedBy: 137, createdAt: mockNow(),
        })
        target.scheduledAt = body.scheduledAt
        target.endAt = body.endAt ?? null
        target.status = "booked"
        return mockResponse(target)
    }
    return doctorRequest<AppointmentDetailDTO>(`/appointments/${appointmentId}`, { method: "PUT", body })
}

// 예약 취소: POST /doctor/appointments/{appointmentId}/cancel (디자인에 버튼 없음 → 훅만)
export const cancelAppointmentApi = async (appointmentId: number, reason?: string): Promise<AppointmentDetailDTO> => {
    if (USE_MOCK) {
        const target = findMock(appointmentId)
        target.changes.push({
            id: Date.now(), changeType: "cancel", fromAt: target.scheduledAt, toAt: null,
            reason: reason ?? null, requestedBy: "doctor", changedBy: 137, createdAt: mockNow(),
        })
        target.status = "cancelled"
        return mockResponse(target)
    }
    return doctorRequest<AppointmentDetailDTO>(`/appointments/${appointmentId}/cancel`, { method: "POST", body: { reason } })
}

// 진료 상태 변경: PUT /doctor/appointments/{appointmentId}/status (디자인에 버튼 없음 → 훅만)
export const updateAppointmentStatusApi = async (
    appointmentId: number, status: AppointmentStatusUpdate
): Promise<AppointmentDetailDTO> => {
    if (USE_MOCK) {
        const target = findMock(appointmentId)
        target.status = status
        if (status === "completed") target.completedAt = mockNow()
        return mockResponse(target)
    }
    return doctorRequest<AppointmentDetailDTO>(`/appointments/${appointmentId}/status`, { method: "PUT", body: { status } })
}
