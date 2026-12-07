// 환자 앱 캘린더 일정 (의사가 넣는 상담·안내·검사). backapp doctor_schedule_api.py
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { patientSchedules } from "@/mocks/doctor/schedule.mock"
import { DoctorScheduleCreateDTO, DoctorScheduleDTO, DoctorScheduleUpdateDTO } from "@/types/doctor/schedule.type"

// 조회: GET /doctor/patients/{patientId}/schedules?month= (month 가 없으면 서버 기준 범위)
// 환자 개인 일정(personal)·진료 예약 일정(appointment)은 오지 않는다 → [API 없음]
export const getPatientSchedulesApi = async (patientId: number, month?: string): Promise<DoctorScheduleDTO[]> => {
    if (USE_MOCK) {
        return mockResponse(patientSchedules
            .filter((s) => s.patientId === patientId && (!month || s.startAt.startsWith(month)))
            .sort((a, b) => a.startAt.localeCompare(b.startAt)))
    }
    return doctorRequest<DoctorScheduleDTO[]>(`/patients/${patientId}/schedules`, { query: { month } })
}

const findMock = (scheduleId: number) => {
    const found = patientSchedules.find((s) => s.scheduleId === scheduleId)
    if (!found) throw new Error("일정을 찾을 수 없습니다.")
    return found
}

// 추가: POST /doctor/patients/{patientId}/schedules
export const createPatientScheduleApi = async (patientId: number, body: DoctorScheduleCreateDTO): Promise<DoctorScheduleDTO> => {
    if (USE_MOCK) {
        const created = {
            scheduleId: Date.now(), patientId, scheduleType: body.scheduleType, title: body.title.trim(),
            memo: body.memo ?? null, startAt: body.startAt, endAt: body.endAt ?? null, remindAt: body.remindAt ?? null,
            appointmentId: null, createdBy: 137, editable: true,
        }
        patientSchedules.push(created)
        return mockResponse(created)
    }
    return doctorRequest<DoctorScheduleDTO>(`/patients/${patientId}/schedules`, { method: "POST", body })
}

// 수정: PUT /doctor/schedules/{scheduleId}
export const updatePatientScheduleApi = async (scheduleId: number, body: DoctorScheduleUpdateDTO): Promise<DoctorScheduleDTO> => {
    if (USE_MOCK) return mockResponse(Object.assign(findMock(scheduleId), body))
    return doctorRequest<DoctorScheduleDTO>(`/schedules/${scheduleId}`, { method: "PUT", body })
}

// 삭제: DELETE /doctor/schedules/{scheduleId}
export const deletePatientScheduleApi = async (scheduleId: number): Promise<void> => {
    if (USE_MOCK) {
        patientSchedules.splice(patientSchedules.indexOf(findMock(scheduleId)), 1)
        return mockResponse(undefined)
    }
    await doctorRequest<null>(`/schedules/${scheduleId}`, { method: "DELETE" })
}
