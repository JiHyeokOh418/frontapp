// 환자 목록·헤더·척도·사전 문진(D-7)·감정 그래프(D-8)
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { assessments, emotionReport, intake, patients, profileExtra } from "@/mocks/doctor/patient.mock"
import {
    AssessmentTrendDTO, DoctorPatientDTO, EmotionPeriod, EmotionReportDTO, Instrument,
    IntakeResultDTO, PatientProfileDTO, PatientTab
} from "@/types/doctor/patient.type"

const brief = (patientId: number) => {
    const patient = patients.find((p) => p.id === patientId)
    return { id: patientId, name: patient?.name ?? null }
}

// 환자 목록·검색: GET /doctor/patients?tab=&date=&q=
export const getPatientsApi = async (
    { tab = "all", date, q }: { tab?: PatientTab; date?: string; q?: string } = {}
): Promise<DoctorPatientDTO[]> => {
    if (USE_MOCK) {
        const keyword = q?.trim() ?? ""
        return mockResponse(patients.filter((p) =>
            (tab === "all" || p.appointment?.status === tab) &&
            (!keyword || p.name?.includes(keyword) || p.chartNo?.includes(keyword))
        ))
    }
    return doctorRequest<DoctorPatientDTO[]>("/patients", { query: { tab, date, q } })
}

// 환자 상세 헤더: GET /doctor/patients/{patientId} (403 담당 환자 아님, 404 환자 없음)
export const getPatientProfileApi = async (patientId: number): Promise<PatientProfileDTO> => {
    if (!USE_MOCK) return doctorRequest<PatientProfileDTO>(`/patients/${patientId}`)
    const patient = patients.find((p) => p.id === patientId)
    if (!patient) throw new Error("doctorRequest GET /patients 404")
    const extra = profileExtra[patientId] ?? { visitCount: 0, firstVisitAt: null }
    return mockResponse({
        id: patient.id,
        name: patient.name,
        gender: patient.gender,
        birthDate: patient.birthDate,
        chartNo: patient.chartNo ?? null,
        riskLevel: patient.riskLevel,
        ...extra,
    })
}

// 척도 경과: GET /doctor/patients/{patientId}/assessments?instrument=&months=
export const getAssessmentsApi = async (
    patientId: number, instrument: Instrument, months = 3
): Promise<AssessmentTrendDTO> => {
    if (USE_MOCK) {
        const points = assessments[instrument]
        return mockResponse({
            patientId,
            instrument,
            months,
            points,
            latest: points.at(-1) ?? null,
            previous: points.at(-2) ?? null,
        })
    }
    return doctorRequest<AssessmentTrendDTO>(`/patients/${patientId}/assessments`, { query: { instrument, months } })
}

// 설문 결과(사전 문진): GET /doctor/patients/{patientId}/intake
export const getIntakeApi = async (patientId: number): Promise<IntakeResultDTO> => {
    if (USE_MOCK) return mockResponse({ ...intake, patient: brief(patientId) })
    return doctorRequest<IntakeResultDTO>(`/patients/${patientId}/intake`)
}

// 감정 그래프: GET /doctor/patients/{patientId}/emotion-report?period=
export const getEmotionReportApi = async (patientId: number, period: EmotionPeriod): Promise<EmotionReportDTO> => {
    if (USE_MOCK) return mockResponse({ ...emotionReport, patientId, period })
    return doctorRequest<EmotionReportDTO>(`/patients/${patientId}/emotion-report`, { query: { period } })
}
