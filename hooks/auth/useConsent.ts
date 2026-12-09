// 동의 항목 훅
import { useQuery } from "@tanstack/react-query"
import { getConsentPoliciesApi } from "@/api/consent/consent.api"

export const consentKeys = {
    policies: ["consent", "policies"] as const,
}

export const useConsentPolicies = () => useQuery({ queryKey: consentKeys.policies, queryFn: getConsentPoliciesApi })
