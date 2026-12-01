// 의사 회원가입(승인 신청) D-03·D-04 (backapp doctor_verification_schema.py)
import { ConsentType } from "@/types/consent/consent.type"

/** doctor_verifications.status */
export type VerificationStatus = "pending" | "approved" | "rejected";

/** GET /doctor/hospitals?q= (HospitalResponseDTO) */
export interface HospitalDTO {
    hospitalId: number;
    name: string;
    address: string | null;
    sido: string | null;
    sigungu: string | null;
}

/** POST /doctor/verifications (DoctorVerificationCreateDTO) */
export interface VerificationCreateDTO {
    hospitalId: number;
    licenseNumber: string;        // 1~50자
    specialty: string;            // 50자 이하
    licenseFileUrl: string;       // 500자 이하. [API 없음] 파일 업로드 API가 없어 파일 이름을 보낸다
    licenseConsent: boolean;      // 의사 면허 정보 수집·이용 동의 (false면 400)
}

/** 신청 1건 (DoctorVerificationResponseDTO) */
export interface VerificationDTO {
    id: number;
    userId: number;
    userName: string | null;
    userEmail: string | null;
    hospitalId: number;
    hospitalName: string | null;
    licenseNumber: string;
    specialty: string | null;
    licenseFileUrl: string | null;
    status: VerificationStatus;
    rejectReason: string | null;
    reviewedAt: string | null;
    createdAt: string;
}

/** GET /doctor/verifications/me (MyVerificationResponseDTO). verification 이 null 이면 신청 전 */
export interface MyVerificationDTO {
    verification: VerificationDTO | null;
    reloginRequired: boolean;     // 승인됐지만 토큰 role 이 아직 patient → 다시 로그인
}

/**
 * D-03 화면 폼 값 (프론트 전용. 저장할 때 UserUpdateDTO·ConsentUpdateDTO·VerificationCreateDTO 로 나눠 보낸다)
 * - licenseIssuedAt: [API 없음] 백엔드 DTO에 없어 화면 검사만 한다
 */
export interface DoctorJoinFormDTO {
    name: string;
    hospitalId: number | null;
    specialty: string;
    licenseNumber: string;
    licenseIssuedAt: string;
    licenseFile: File | null;
    consents: Partial<Record<ConsentType, boolean>>;
    licenseConsent: boolean;
}
