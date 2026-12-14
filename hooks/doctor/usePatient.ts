// 환자 조회 훅 (목록·헤더·척도·사전 문진·감정 그래프)
import { QueryClient, useQuery } from "@tanstack/react-query"
import {
    getAssessmentsApi, getEmotionReportApi, getIntakeApi, getPatientProfileApi, getPatientsApi
} from "@/api/doctor/patient.api"
import { errorStatus } from "@/lib/doctor"
import { EmotionPeriod, Instrument, PatientTab } from "@/types/doctor/patient.type"

export const usePatients = (params: { tab?: PatientTab; date?: string; q?: string } = {}) =>
    useQuery({ queryKey: ["doctor", "patients", params], queryFn: () => getPatientsApi(params) })

// 환자 상세 헤더. 403(담당 아님)·404(환자 없음)는 다시 시도해도 같으므로 바로 오류를 보여 준다
export const usePatientProfile = (patientId: number) =>
    useQuery({
        queryKey: ["doctor", "patient", patientId, "profile"],
        queryFn: () => getPatientProfileApi(patientId),
        retry: (count, error) => !["403", "404"].includes(errorStatus(error)) && count < 3,
    })

// 모든 환자의 헤더(profile)를 다시 조회 (위험도·진료 회차가 바뀌는 동작 뒤에 부른다)
// 위험 알림 API는 eventId 만 받아 어느 환자인지 모르므로 환자 구분 없이 profile 키만 고른다
export const invalidatePatientProfiles = (queryClient: QueryClient) =>
    queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] === "doctor" && queryKey[1] === "patient" && queryKey[3] === "profile",
    })

export const useAssessments = (patientId: number, instrument: Instrument, months = 3) =>
    useQuery({
        queryKey: ["doctor", "patient", patientId, "assessments", instrument, months],
        queryFn: () => getAssessmentsApi(patientId, instrument, months),
    })

export const useIntake = (patientId: number) =>
    useQuery({
        queryKey: ["doctor", "patient", patientId, "intake"],
        queryFn: () => getIntakeApi(patientId),
        // 사전 문진 없음(404)·담당 아님(403)은 다시 시도해도 같으므로 바로 빈 상태를 보여 준다
        retry: (count, error) => !["403", "404"].includes(errorStatus(error)) && count < 3,
    })

export const useEmotionReport = (patientId: number, period: EmotionPeriod) =>
    useQuery({
        queryKey: ["doctor", "patient", patientId, "emotion-report", period],
        queryFn: () => getEmotionReportApi(patientId, period),
    })
