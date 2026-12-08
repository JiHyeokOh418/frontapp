// 위험 감지 훅. 보내기 성공 → 위험 감지 조회 전체와 메인 요약(미확인 수)을 다시 조회
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
    addRiskActionApi, getPatientRiskEventsApi, getRiskEventDetailApi, getRiskEventsApi, reviewRiskEventApi
} from "@/api/doctor/risk.api"
import { dashboardKeys } from "./useDashboard"
import { invalidatePatientProfiles } from "./usePatient"
import { RiskActionCreateDTO, RiskStatus } from "@/types/doctor/risk.type"

const riskKeys = { all: ["doctor", "risk"] as const }

export const useRiskEvents = (status: RiskStatus | "all" = "open") =>
    useQuery({ queryKey: [...riskKeys.all, "list", status], queryFn: () => getRiskEventsApi(status) })

export const usePatientRiskEvents = (patientId: number, days = 30) =>
    useQuery({ queryKey: [...riskKeys.all, "patient", patientId, days], queryFn: () => getPatientRiskEventsApi(patientId, days) })

export const useRiskEventDetail = (eventId: number | undefined) =>
    useQuery({
        queryKey: [...riskKeys.all, "detail", eventId],
        queryFn: () => getRiskEventDetailApi(eventId as number),
        enabled: eventId !== undefined,
    })

const useInvalidateRisk = () => {
    const queryClient = useQueryClient()
    return () => Promise.all([
        queryClient.invalidateQueries({ queryKey: riskKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
        invalidatePatientProfiles(queryClient),   // 환자 헤더 위험도 뱃지
    ])
}

export const useReviewRiskEvent = () => {
    const onSuccess = useInvalidateRisk()
    return useMutation({ mutationFn: (eventId: number) => reviewRiskEventApi(eventId), onSuccess })
}

export const useAddRiskAction = () => {
    const onSuccess = useInvalidateRisk()
    return useMutation({
        mutationFn: ({ eventId, body }: { eventId: number; body: RiskActionCreateDTO }) => addRiskActionApi(eventId, body),
        onSuccess,
    })
}
