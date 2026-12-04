// 관리자 승인 신청 훅 (A3·A4·A5, 사이드바 대기 배지)
import { useMutation, useQuery } from "@tanstack/react-query"
import {
    approveVerificationApi, getVerificationDetailApi, getVerificationsApi, rejectVerificationApi
} from "@/api/admin/verification.api"
import { VerificationListQuery } from "@/types/admin/verification.type"
import { adminKeys, adminRetry, useInvalidateAdmin } from "./useAdmin"

const verificationKeys = {
    list: (query: VerificationListQuery) =>
        [...adminKeys.all, "verifications", "list", query.status, query.requestType ?? "", query.q ?? ""] as const,
    detail: (id: number) => [...adminKeys.all, "verifications", "detail", id] as const,
}

// refetchInterval: 알림 종 버튼처럼 새 신청을 주기적으로 확인할 때만 넘긴다
export const useVerifications = (query: VerificationListQuery, { refetchInterval }: { refetchInterval?: number } = {}) =>
    useQuery({ queryKey: verificationKeys.list(query), queryFn: () => getVerificationsApi(query), retry: adminRetry, refetchInterval })

export const useVerificationDetail = (id: number) =>
    useQuery({
        queryKey: verificationKeys.detail(id),
        queryFn: () => getVerificationDetailApi(id),
        retry: adminRetry,
        enabled: Number.isFinite(id),
    })

export const useApproveVerification = () => {
    const onSuccess = useInvalidateAdmin()
    return useMutation({ mutationFn: (id: number) => approveVerificationApi(id), onSuccess })
}

export const useRejectVerification = () => {
    const onSuccess = useInvalidateAdmin()
    return useMutation({
        mutationFn: ({ id, rejectReason }: { id: number; rejectReason: string }) => rejectVerificationApi(id, { rejectReason }),
        onSuccess,
    })
}
