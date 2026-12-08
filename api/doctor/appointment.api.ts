// 진료 예약 (D-15 ~ D-19)
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { MOCK_TODAY } from "@/lib/doctor"
import { todayCounts } from "@/mocks/doctor/dashboard.mock"
import { monthAppointments, patientAppointments, rooms, todayAppointments } from "@/mocks/doctor/appointment.mock"
import { patients } from "@/mocks/doctor/patient.mock"
import {
    AppointmentCreateDTO, AppointmentDetailDTO, AppointmentRescheduleDTO, AppointmentStatusUpdate,
    DoctorAppointmentDTO, PatientAppointmentsDTO, RoomDTO
} from "@/types/doctor/appointment.type"

// mock: 화면별로 나뉜 배열을 합친다 (같은 예약이 두 배열에 있으면 하나만)
const allMock = (): DoctorAppointmentDTO[] => {
    const seen = new Set<number>()
    return [...todayAppointments, ...patientAppointments, ...monthAppointments]
        .filter((a) => !seen.has(a.appointmentId) && seen.add(a.appointmentId))
}

// 날짜별 예약 (메인 '오늘 예약 일정', 일정 관리 오른쪽 목록): GET /doctor/appointments?date=
// 서버와 같이 취소된 예약은 빠진다
export const getAppointmentsApi = async (date: string): Promise<DoctorAppointmentDTO[]> => {
    if (USE_MOCK) {
        return mockResponse(allMock()
            .filter((a) => a.scheduledAt.startsWith(date) && a.status !== "cancelled")
            .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)))
    }
    return doctorRequest<DoctorAppointmentDTO[]>("/appointments", { query: { date } })
}

// 기간 예약 (일정 관리 월·주 달력, 취소 포함, 최대 42일): GET /doctor/appointments/range?start=&end=
export const getAppointmentsInRangeApi = async (start: string, end: string): Promise<DoctorAppointmentDTO[]> => {
    if (USE_MOCK) {
        return mockResponse(allMock()
            .filter((a) => a.scheduledAt.slice(0, 10) >= start && a.scheduledAt.slice(0, 10) <= end)
            .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)))
    }
    return doctorRequest<DoctorAppointmentDTO[]>("/appointments/range", { query: { start, end } })
}

// 진료실 목록 (내 병원의 사용 중인 방): GET /doctor/rooms
export const getRoomsApi = async (): Promise<RoomDTO[]> => {
    if (USE_MOCK) return mockResponse(rooms)
    return doctorRequest<RoomDTO[]>("/rooms")
}

// 환자별 예약: GET /doctor/patients/{patientId}/appointments?month=
// 디자인은 전체 이력(총 7건)을 보여 준다. 백엔드는 month 가 없으면 이번 달만 준다 (보고 항목)
export const getPatientAppointmentsApi = async (patientId: number, month?: string): Promise<PatientAppointmentsDTO> => {
    if (USE_MOCK) {
        const mine = [...patientAppointments, ...monthAppointments].filter((a) => a.patient.id === patientId)
        const items = mine
            .filter((a) => !month || a.scheduledAt.startsWith(month))
            .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt))
        // 다음 예약: 서버와 같이 month와 관계없이 지금 이후 booked·waiting 중 가장 이른 1건
        const now = mockNow()
        const next = mine
            .filter((a) => (a.status === "booked" || a.status === "waiting") && a.scheduledAt > now)
            .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0]
        return mockResponse({
            patient: { id: patientId, name: patients.find((p) => p.id === patientId)?.name ?? null },
            month: month ?? MOCK_TODAY.slice(0, 7),
            rescheduleCount: items.flatMap((a) => a.changes).filter((c) => c.changeType === "reschedule").length,
            cancelCount: items.filter((a) => a.status === "cancelled").length,
            noShowCount: items.filter((a) => a.status === "no_show").length,
            items,
            nextAppointment: next ? {
                appointmentId: next.appointmentId,
                scheduledAt: next.scheduledAt,
                dDay: Math.round((Date.parse(next.scheduledAt.slice(0, 10)) - Date.parse(MOCK_TODAY)) / 86_400_000),
            } : null,
        })
    }
    return doctorRequest<PatientAppointmentsDTO>(`/patients/${patientId}/appointments`, { query: { month } })
}

const mockNow = () => `${MOCK_TODAY}T${new Date().toTimeString().slice(0, 5)}:00+09:00`

// mock 예약 찾기. 메인 배열의 예약은 상세 필드가 없어 빈 값으로 채운다 (같은 객체를 바꿔 모든 화면에 반영)
const findMock = (appointmentId: number): AppointmentDetailDTO => {
    const found = allMock().find((a) => a.appointmentId === appointmentId)
    if (!found) throw new Error("예약을 찾을 수 없습니다.")
    return Object.assign(found, { tests: null, patientNote: null, completedAt: null, changes: [], ...found })
}

// 예약 1건 상세 (일정 관리 예약 상세 팝업): GET /doctor/appointments/{appointmentId}
export const getAppointmentApi = async (appointmentId: number): Promise<AppointmentDetailDTO> => {
    if (USE_MOCK) return mockResponse(findMock(appointmentId))
    return doctorRequest<AppointmentDetailDTO>(`/appointments/${appointmentId}`)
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
            patient: { id: body.patientId, name: patient!.name, gender: patient!.gender, birthDate: patient!.birthDate },
            visitType: hasVisit ? "return" : "first",   // 임의결정 D-26
            kind: body.kind ?? "treatment",
            contactMethod: body.contactMethod ?? "phone", // 임의결정 D-29
            roomId: body.roomId ?? null,
            roomName: rooms.find((r) => r.id === body.roomId)?.name ?? null,
            status: "booked",
            tests: body.tests ?? null,
            patientNote: null,
            completedAt: null,
            changes: [],
        }
        patientAppointments.push(created)
        if (body.scheduledAt.startsWith(MOCK_TODAY)) {
            todayAppointments.push(created)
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

// 예약 취소: POST /doctor/appointments/{appointmentId}/cancel (일정 관리 예약 상세 팝업)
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

// 진료 상태 변경: PUT /doctor/appointments/{appointmentId}/status (일정 관리 예약 상세 팝업)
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
