// 환자 앱 캘린더 일정 훅. 보내기 성공 → 일정 조회 전체를 다시 조회
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
    createPatientScheduleApi, deletePatientScheduleApi, getPatientSchedulesApi, updatePatientScheduleApi
} from "@/api/doctor/schedule.api"
import { DoctorScheduleCreateDTO, DoctorScheduleUpdateDTO } from "@/types/doctor/schedule.type"

const scheduleKeys = { all: ["doctor", "schedules"] as const }

export const usePatientSchedules = (patientId: number, month: string) =>
    useQuery({ queryKey: [...scheduleKeys.all, patientId, month], queryFn: () => getPatientSchedulesApi(patientId, month) })

const useInvalidateSchedules = () => {
    const queryClient = useQueryClient()
    return () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all })
}

export const useCreatePatientSchedule = () => {
    const onSuccess = useInvalidateSchedules()
    return useMutation({
        mutationFn: ({ patientId, body }: { patientId: number; body: DoctorScheduleCreateDTO }) => createPatientScheduleApi(patientId, body),
        onSuccess,
    })
}

export const useUpdatePatientSchedule = () => {
    const onSuccess = useInvalidateSchedules()
    return useMutation({
        mutationFn: ({ scheduleId, body }: { scheduleId: number; body: DoctorScheduleUpdateDTO }) => updatePatientScheduleApi(scheduleId, body),
        onSuccess,
    })
}

export const useDeletePatientSchedule = () => {
    const onSuccess = useInvalidateSchedules()
    return useMutation({ mutationFn: (scheduleId: number) => deletePatientScheduleApi(scheduleId), onSuccess })
}
