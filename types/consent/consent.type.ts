// 회원 정보제공 동의 (backapp consent_schema.py, consent_enum.py)

/** user_consents.consent_type */
export type ConsentType =
    | "terms_of_service"
    | "privacy_collection"
    | "health_info"
    | "medical_staff_sharing"
    | "ai_analysis"
    | "age_14_over"
    | "location"
    | "nearby_hospital_sharing"
    | "overseas_transfer"
    | "doctor_license";   // 의사 승인 신청 body 의 licenseConsent 로만 받는다 (/consents/me 로 보내면 400)

/** GET /consents/policies (ConsentPolicyResponseDTO). isRequired 는 로그인 사용자의 role 기준 */
export interface ConsentPolicyDTO {
    consentType: ConsentType;
    title: string;
    isSensitive: boolean;
    isRequired: boolean;
    version: string;
}

/** 내 동의 상태 1개 (ConsentStatusResponseDTO) */
export interface ConsentStatusDTO extends ConsentPolicyDTO {
    agreed: boolean;
    agreedVersion: string | null;
    updatedAt: string | null;
}

/** GET·POST /consents/me (MyConsentsResponseDTO) */
export interface MyConsentsDTO {
    requiredCompleted: boolean;
    items: ConsentStatusDTO[];
}

/** POST /consents/me (ConsentUpdateRequestDTO): 보낸 항목만 바뀐다 */
export interface ConsentUpdateDTO {
    items: { consentType: ConsentType; agreed: boolean }[];
}
