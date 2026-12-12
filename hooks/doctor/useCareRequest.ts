// 진료 요청 확인 훅. 응답·확정 성공 → 요청 목록(과 예약)을 다시 조회
import { useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
    confirmCareAppointmentApi, getCareRequestsApi, getRequestMessagesApi, respondCareRequestApi, sendRequestMessageApi,
    subscribeRequestMessagesApi
} from "@/api/doctor/careRequest.api"
import { appointmentKeys } from "./useAppointment"
import { dashboardKeys } from "./useDashboard"
import { CareAppointmentCreateDTO, CareRequestTab } from "@/types/doctor/careRequest.type"

const careRequestKeys = { all: ["doctor", "care-requests"] as const }

export const useCareRequests = (tab: CareRequestTab) =>
    useQuery({ queryKey: [...careRequestKeys.all, "list", tab], queryFn: () => getCareRequestsApi(tab) })

// 예약 채팅 메시지. 화면에 있는 동안 실시간 연결을 열어 두고, 새 메시지·읽음 이벤트가 오면 다시 조회
export const useRequestMessages = (requestId: number) => {
    const queryClient = useQueryClient()

    useEffect(() => subscribeRequestMessagesApi(requestId, () => {
        queryClient.invalidateQueries({ queryKey: [...careRequestKeys.all, "messages", requestId] })
    }), [queryClient, requestId])

    return useQuery({ queryKey: [...careRequestKeys.all, "messages", requestId], queryFn: () => getRequestMessagesApi(requestId) })
}

const useInvalidate = () => {
    const queryClient = useQueryClient()
    return () => queryClient.invalidateQueries({ queryKey: careRequestKeys.all })
}

export const useRespondCareRequest = () => {
    const onSettled = useInvalidate()   // 409(마감·다른 병원 연결)여도 목록을 새로 받는다
    return useMutation({
        mutationFn: ({ requestId, response }: { requestId: number; response: "available" | "declined" }) =>
            respondCareRequestApi(requestId, response),
        onSettled,
    })
}

export const useSendRequestMessage = () => {
    const onSuccess = useInvalidate()
    return useMutation({
        mutationFn: ({ requestId, content }: { requestId: number; content: string }) => sendRequestMessageApi(requestId, content),
        onSuccess,
    })
}

export const useConfirmCareAppointment = () => {
    const queryClient = useQueryClient()
    const invalidate = useInvalidate()
    return useMutation({
        mutationFn: ({ requestId, body }: { requestId: number; body: CareAppointmentCreateDTO }) =>
            confirmCareAppointmentApi(requestId, body),
        onSuccess: () => Promise.all([
            invalidate(),
            queryClient.invalidateQueries({ queryKey: appointmentKeys.all }),
            queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
        ]),
    })
}
