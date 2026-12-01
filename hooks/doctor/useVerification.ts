// 의사 회원가입(승인 신청) 훅 D-03·D-04
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { applyVerificationApi, getMyVerificationApi, searchHospitalsApi } from "@/api/doctor/verification.api"
import { updateMeApi } from "@/api/user/me.api"
import { updateMyConsentsApi } from "@/api/consent/consent.api"
import { ConsentType } from "@/types/consent/consent.type"
import { VerificationCreateDTO } from "@/types/doctor/verification.type"
import { meKeys } from "@/hooks/auth/useMe"
import { consentKeys } from "@/hooks/auth/useConsent"

const verificationKeys = {
    hospitals: ["doctor", "hospitals"] as const,
    me: ["doctor", "verifications", "me"] as const,
}

// 병원 검색: 검색어가 있을 때만 요청 (입력 300ms 지연은 화면에서)
export const useHospitalSearch = (q: string) =>
    useQuery({
        queryKey: [...verificationKeys.hospitals, q],
        queryFn: () => searchHospitalsApi(q),
        enabled: q.length > 0,
    })

export const useMyVerification = () => useQuery({ queryKey: verificationKeys.me, queryFn: getMyVerificationApi })

interface DoctorJoinRequest {
    name: string
    consentTypes: ConsentType[]          // /consents/me 로 보낼 필수 동의
    verification: VerificationCreateDTO
}

// D-03 '가입 신청': 이름 저장 → 동의 저장 → 승인 신청 순서로 보낸다
// (승인 신청은 가입 필수 동의가 저장돼 있어야 통과한다. 없으면 403 CONSENT_REQUIRED)
export const useSubmitDoctorJoin = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async ({ name, consentTypes, verification }: DoctorJoinRequest) => {
            await updateMeApi({ name })
            if (consentTypes.length > 0) {
                await updateMyConsentsApi({ items: consentTypes.map((consentType) => ({ consentType, agreed: true })) })
            }
            return applyVerificationApi(verification)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: meKeys.all })
            queryClient.invalidateQueries({ queryKey: consentKeys.me })
            queryClient.invalidateQueries({ queryKey: verificationKeys.me })
        },
    })
}
