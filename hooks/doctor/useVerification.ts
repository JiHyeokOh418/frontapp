// 의사 회원가입(승인 신청) 훅 D-03·D-04
import { useRef, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { applyVerificationApi, getMyVerificationApi, searchHospitalsApi, uploadVerificationFileApi } from "@/api/doctor/verification.api"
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
    licenseFile: File
    verification: Omit<VerificationCreateDTO, "licenseFileUrl">   // licenseFileUrl 은 업로드로 받은 fileKey 로 채운다
}

// D-03 '가입 신청': 이름 저장 → 동의 저장 → 면허증 업로드 → 받은 fileKey 로 승인 신청
// (업로드·승인 신청 모두 가입 필수 동의가 저장돼 있어야 통과한다. 없으면 403)
// step: 버튼 문구용 진행 단계 (업로드 중 / 신청 중)
export const useSubmitDoctorJoin = () => {
    const queryClient = useQueryClient()
    const [step, setStep] = useState<"upload" | "apply" | null>(null)
    // 업로드는 됐는데 신청이 실패해 다시 누르면, 같은 파일은 받은 키를 다시 쓴다 (고아 파일 줄이기)
    // 같은 파일인지는 name·size·lastModified 로 본다 (지웠다가 같은 파일을 다시 골라도 재사용)
    const uploaded = useRef<{ file: File; fileKey: string } | null>(null)
    const isSameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified

    const mutation = useMutation({
        mutationFn: async ({ name, consentTypes, licenseFile, verification }: DoctorJoinRequest) => {
            await updateMeApi({ name })
            if (consentTypes.length > 0) {
                await updateMyConsentsApi({ items: consentTypes.map((consentType) => ({ consentType, agreed: true })) })
            }
            if (!uploaded.current || !isSameFile(uploaded.current.file, licenseFile)) {
                setStep("upload")
                const { fileKey } = await uploadVerificationFileApi(licenseFile, "license")
                uploaded.current = { file: licenseFile, fileKey }
            }
            setStep("apply")
            return applyVerificationApi({ ...verification, licenseFileUrl: uploaded.current.fileKey })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: meKeys.all })
            queryClient.invalidateQueries({ queryKey: consentKeys.me })
            queryClient.invalidateQueries({ queryKey: verificationKeys.me })
        },
        onSettled: () => setStep(null),
    })
    return { ...mutation, step }
}
