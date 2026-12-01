// mock: 동의 항목 (디자인 D-03 기준으로 이용약관·개인정보 2개만 필수)
// [가정] 실제 백엔드는 승인 전 신청자(role=patient)에게 환자 기준 필수 4개(건강정보·만 14세 포함)를 돌려준다
import { ConsentPolicyDTO, MyConsentsDTO } from "@/types/consent/consent.type"

const policy = (consentType: ConsentPolicyDTO["consentType"], title: string, isRequired: boolean, isSensitive = false): ConsentPolicyDTO => ({
    consentType, title, isSensitive, isRequired, version: "2026-11-27",
})

export const consentPolicies: ConsentPolicyDTO[] = [
    policy("terms_of_service", "서비스 이용약관", true),
    policy("privacy_collection", "개인정보 수집·이용", true),
    policy("health_info", "건강정보 수집·이용", false, true),
    policy("age_14_over", "만 14세 이상 확인", false),
]

export const myConsents: MyConsentsDTO = {
    requiredCompleted: false,
    items: consentPolicies.map((p) => ({ ...p, agreed: false, agreedVersion: null, updatedAt: null })),
}
