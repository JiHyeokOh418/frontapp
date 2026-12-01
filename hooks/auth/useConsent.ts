// 동의 항목·내 동의 상태 훅
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getConsentPoliciesApi, getMyConsentsApi, updateMyConsentsApi } from "@/api/consent/consent.api"
import { ConsentUpdateDTO } from "@/types/consent/consent.type"

export const consentKeys = {
    policies: ["consent", "policies"] as const,
    me: ["consent", "me"] as const,
}

export const useConsentPolicies = () => useQuery({ queryKey: consentKeys.policies, queryFn: getConsentPoliciesApi })

export const useMyConsents = () => useQuery({ queryKey: consentKeys.me, queryFn: getMyConsentsApi })

export const useUpdateMyConsents = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (body: ConsentUpdateDTO) => updateMyConsentsApi(body),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: consentKeys.me }),
    })
}
