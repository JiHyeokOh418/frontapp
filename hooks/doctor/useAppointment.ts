// 진료 예약 훅. 보내기 성공 → 예약 목록과 메인 요약을 다시 조회
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
    cancelAppointmentApi, createAppointmentApi, getAppointmentsApi, getPatientAppointmentsApi,
    rescheduleAppointmentApi, updateAppointmentStatusApi
} from "@/api/doctor/appointment.api"
import { dashboardKeys } from "./useDashboard"
import { AppointmentCreateDTO, AppointmentRescheduleDTO, AppointmentStatusUpdate } from "@/types/doctor/appointment.type"

const appointmentKeys = { all: ["doctor", "appointments"] as const }

export const useAppointments = (date: string) =>
    useQuery({ queryKey: [...appointmentKeys.all, "date", date], queryFn: () => getAppointmentsApi(date) })

export const usePatientAppointments = (patientId: number, month?: string) =>
    useQuery({
        queryKey: [...appointmentKeys.all, "patient", patientId, month ?? "all"],
        queryFn: () => getPatientAppointmentsApi(patientId, month),
    })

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

// 디자인에 버튼 없음 → 훅만
export const useCancelAppointment = () => {
    const onSuccess = useInvalidateAppointments()
    return useMutation({
        mutationFn: ({ appointmentId, reason }: { appointmentId: number; reason?: string }) =>
            cancelAppointmentApi(appointmentId, reason),
        onSuccess,
    })
}

// 디자인에 버튼 없음 → 훅만
export const useUpdateAppointmentStatus = () => {
    const onSuccess = useInvalidateAppointments()
    return useMutation({
        mutationFn: ({ appointmentId, status }: { appointmentId: number; status: AppointmentStatusUpdate }) =>
            updateAppointmentStatusApi(appointmentId, status),
        onSuccess,
    })
}
