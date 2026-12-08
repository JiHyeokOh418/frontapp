// 진료 예약 훅. 보내기 성공 → 예약 목록과 메인 요약을 다시 조회
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
    cancelAppointmentApi, createAppointmentApi, getAppointmentApi, getAppointmentsApi, getAppointmentsInRangeApi,
    getPatientAppointmentsApi, getRoomsApi, rescheduleAppointmentApi, updateAppointmentStatusApi
} from "@/api/doctor/appointment.api"
import { dashboardKeys } from "./useDashboard"
import { invalidatePatientProfiles } from "./usePatient"
import { AppointmentCreateDTO, AppointmentRescheduleDTO, AppointmentStatusUpdate } from "@/types/doctor/appointment.type"

export const appointmentKeys = { all: ["doctor", "appointments"] as const }

export const useAppointments = (date: string) =>
    useQuery({ queryKey: [...appointmentKeys.all, "date", date], queryFn: () => getAppointmentsApi(date) })

export const usePatientAppointments = (patientId: number, month?: string) =>
    useQuery({
        queryKey: [...appointmentKeys.all, "patient", patientId, month ?? "all"],
        queryFn: () => getPatientAppointmentsApi(patientId, month),
    })

// 기간 예약 (일정 관리 월·주 달력). 예약 키 아래에 두어 예약을 바꾸면 함께 다시 조회
export const useAppointmentsInRange = (start: string, end: string) =>
    useQuery({ queryKey: [...appointmentKeys.all, "range", start, end], queryFn: () => getAppointmentsInRangeApi(start, end) })

// 예약 1건 상세 (예약 상세 팝업)
export const useAppointment = (appointmentId: number) =>
    useQuery({ queryKey: [...appointmentKeys.all, "detail", appointmentId], queryFn: () => getAppointmentApi(appointmentId) })

// 진료실은 자주 바뀌지 않는다 (기본 staleTime 5분)
export const useRooms = () => useQuery({ queryKey: ["doctor", "rooms"], queryFn: getRoomsApi })

const useInvalidateAppointments = () => {
    const queryClient = useQueryClient()
    return () => Promise.all([
        queryClient.invalidateQueries({ queryKey: appointmentKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
    ])
}

export const useCreateAppointment = () => {
    const onSuccess = useInvalidateAppointments()
    return useMutation({ mutationFn: (body: AppointmentCreateDTO) => createAppointmentApi(body), onSuccess })
}

export const useRescheduleAppointment = () => {
    const onSuccess = useInvalidateAppointments()
    return useMutation({
        mutationFn: ({ appointmentId, body }: { appointmentId: number; body: AppointmentRescheduleDTO }) =>
            rescheduleAppointmentApi(appointmentId, body),
        onSuccess,
    })
}

export const useCancelAppointment = () => {
    const onSuccess = useInvalidateAppointments()
    return useMutation({
        mutationFn: ({ appointmentId, reason }: { appointmentId: number; reason?: string }) =>
            cancelAppointmentApi(appointmentId, reason),
        onSuccess,
    })
}

// 상태 변경(완료 등)은 재진 회차·첫 진료일이 바뀌므로 환자 헤더도 다시 조회
export const useUpdateAppointmentStatus = () => {
    const queryClient = useQueryClient()
    const invalidateAppointments = useInvalidateAppointments()
    return useMutation({
        mutationFn: ({ appointmentId, status }: { appointmentId: number; status: AppointmentStatusUpdate }) =>
            updateAppointmentStatusApi(appointmentId, status),
        onSuccess: () => Promise.all([invalidateAppointments(), invalidatePatientProfiles(queryClient)]),
    })
}
