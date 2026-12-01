// 회원 정보제공 동의 (D-03 동의 목록). 의사 승인 신청 전에 필수 동의를 먼저 저장해야 한다 (없으면 403 CONSENT_REQUIRED)
import { mockResponse, USE_MOCK } from "@/api/doctor/request"
import { consentPolicies, myConsents } from "@/mocks/consent/consent.mock"
import { ApiResponseDTO } from "@/types/common/common.type"
import { ConsentPolicyDTO, ConsentUpdateDTO, MyConsentsDTO } from "@/types/consent/consent.type"

// 동의 항목 목록: GET /consents/policies (로그인했으면 내 role 기준 isRequired)
export const getConsentPoliciesApi = async (): Promise<ConsentPolicyDTO[]> => {
    if (USE_MOCK) return mockResponse(consentPolicies)
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/consents/policies`, {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(`getConsentPoliciesApi ${response.status}`)
    }
    const datas: ApiResponseDTO<ConsentPolicyDTO[]> = await response.json()
    return datas.data ?? []
}

// 내 동의 상태: GET /consents/me
export const getMyConsentsApi = async (): Promise<MyConsentsDTO> => {
    if (USE_MOCK) return mockResponse(myConsents)
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/consents/me`, {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(`getMyConsentsApi ${response.status}`)
    }
    const datas: ApiResponseDTO<MyConsentsDTO> = await response.json()
    return datas.data as MyConsentsDTO
}

// 동의 저장: POST /consents/me (항목마다 consentType·agreed 를 따로 보낸다)
export const updateMyConsentsApi = async (body: ConsentUpdateDTO): Promise<MyConsentsDTO> => {
    if (USE_MOCK) {
        body.items.forEach(({ consentType, agreed }) => {
            const target = myConsents.items.find((item) => item.consentType === consentType)
            if (target) target.agreed = agreed
        })
        myConsents.requiredCompleted = myConsents.items.every((item) => !item.isRequired || item.agreed)
        return mockResponse(myConsents)
    }
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/consents/me`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(body)
    })

    if (!response.ok) {
        throw new Error("동의 내용을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.")
    }
    const datas: ApiResponseDTO<MyConsentsDTO> = await response.json()
    return datas.data as MyConsentsDTO
}
