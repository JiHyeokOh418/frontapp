// 환자 조회 훅 (목록·헤더·척도·사전 문진·감정 그래프)
import { useQuery } from "@tanstack/react-query"
import {
    getAssessmentsApi, getEmotionReportApi, getIntakeApi, getPatientProfileApi, getPatientsApi
} from "@/api/doctor/patient.api"
import { EmotionPeriod, Instrument, PatientTab } from "@/types/doctor/patient.type"

export const usePatients = (params: { tab?: PatientTab; date?: string; q?: string } = {}) =>
    useQuery({ queryKey: ["doctor", "patients", params], queryFn: () => getPatientsApi(params) })

// [API 없음] mock
export const usePatientProfile = (patientId: number) =>
    useQuery({ queryKey: ["doctor", "patient", patientId, "profile"], queryFn: () => getPatientProfileApi(patientId) })

export const useAssessments = (patientId: number, instrument: Instrument, months = 3) =>
    useQuery({
        queryKey: ["doctor", "patient", patientId, "assessments", instrument, months],
        queryFn: () => getAssessmentsApi(patientId, instrument, months),
    })

export const useIntake = (patientId: number) =>
    useQuery({ queryKey: ["doctor", "patient", patientId, "intake"], queryFn: () => getIntakeApi(patientId) })

export const useEmotionReport = (patientId: number, period: EmotionPeriod) =>
    useQuery({
        queryKey: ["doctor", "patient", patientId, "emotion-report", period],
        queryFn: () => getEmotionReportApi(patientId, period),
    })
