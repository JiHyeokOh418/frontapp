// 병원 관리 훅 (오너 의사 전용)
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
    approveHospitalVerificationApi, getHospitalMembersApi, getHospitalVerificationApi, getHospitalVerificationsApi,
    rejectHospitalVerificationApi
} from "@/api/doctor/hospital.api"
import { errorStatus } from "@/lib/doctor"
import { VerificationStatus } from "@/types/doctor/verification.type"

const hospitalKeys = { all: ["doctor", "hospital"] as const }

// 403 은 '오너 아님'이라 다시 시도하지 않는다
const noRetryOn403 = (count: number, error: unknown) => errorStatus(error) !== "403" && count < 3

export const useHospitalVerifications = (status: VerificationStatus = "pending") =>
    useQuery({
        queryKey: [...hospitalKeys.all, "verifications", status],
        queryFn: () => getHospitalVerificationsApi(status, 0, 100),
        retry: noRetryOn403,
    })

export const useHospitalVerification = (verificationId: number | null) =>
    useQuery({
        queryKey: [...hospitalKeys.all, "verification", verificationId],
        queryFn: () => getHospitalVerificationApi(verificationId as number),
        enabled: verificationId !== null,
    })

export const useHospitalMembers = () =>
    useQuery({
        queryKey: [...hospitalKeys.all, "members"],
        queryFn: () => getHospitalMembersApi(0, 100),
        retry: noRetryOn403,
    })

/**
 * 오너 여부. [API 없음] 전용 필드가 없어 오너 전용 목록(소속 의사)이 열리는지로 판단한다.
 * undefined = 아직 모름 (불러오는 중), false = 403 등으로 실패
 */
export const useIsHospitalOwner = (): boolean | undefined => {
    const { isSuccess, isError } = useHospitalMembers()
    return isSuccess ? true : isError ? false : undefined
}

const useInvalidateHospital = () => {
    const queryClient = useQueryClient()
    return () => queryClient.invalidateQueries({ queryKey: hospitalKeys.all })
}

export const useApproveHospitalVerification = () => {
    const onSettled = useInvalidateHospital()
    return useMutation({ mutationFn: (id: number) => approveHospitalVerificationApi(id), onSettled })
}

export const useRejectHospitalVerification = () => {
    const onSettled = useInvalidateHospital()
    return useMutation({
        mutationFn: ({ id, reason }: { id: number; reason: string }) => rejectHospitalVerificationApi(id, reason),
        onSettled,
    })
}
