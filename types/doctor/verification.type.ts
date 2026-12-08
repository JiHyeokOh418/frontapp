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
    hasOwner: boolean;            // 대표 의사(오너)가 이미 있는 병원 → 오너 신청 불가
}

/** POST /doctor/verifications, PUT /doctor/verifications/me (DoctorVerificationCreateDTO) */
export interface VerificationCreateDTO {
    hospitalId: number;
    licenseNumber: string;        // 1~50자
    specialty: string;            // 50자 이하
    licenseFileUrl: string;       // POST /doctor/verifications/files 로 받은 fileKey (다른 값이면 400)
    licenseConsent: boolean;      // 의사 면허 정보 수집·이용 동의 (false면 400)
    requestType?: "doctor" | "owner";   // 없으면 doctor. 수정(PUT)에서는 원래 신청 종류와 같아야 한다 (다르면 400)
    employmentFileUrl?: string | null;  // 오너 신청의 재직증명서 키
}

/** 승인 서류 종류: 면허증 · 재직증명서(병원 오너 신청) */
export type VerificationFileKind = "license" | "employment";

/** POST /doctor/verifications/files 응답. fileKey 를 승인 신청 licenseFileUrl 에 넣는다 */
export interface VerificationFileUploadDTO {
    fileKey: string;
    fileUrl: null;                // 비공개 저장이라 주소는 오지 않는다 (보기 주소는 상세 조회의 *ViewUrl)
    originalFilename: string;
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
    requestType?: "doctor" | "owner";
    employmentFileUrl?: string | null;
    status: VerificationStatus;
    rejectReason: string | null;
    reviewedAt: string | null;
    createdAt: string;
}

/** GET /doctor/verifications/me (MyVerificationResponseDTO). verification 이 null 이면 신청 전 */
export interface MyVerificationDTO {
    verification: VerificationDTO | null;
    reloginRequired: boolean;     // 승인됐지만 토큰 role 이 아직 patient → 다시 로그인
    hospitalHasOwner: boolean;    // 신청한 병원에 대표 의사(오너)가 있는지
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
    requestType: "doctor" | "owner";   // 일반 의사 / 병원 대표(오너). 수정에서는 바꿀 수 없다
    employmentFile: File | null;       // 오너 신청일 때만 재직증명서
    consents: Partial<Record<ConsentType, boolean>>;
    licenseConsent: boolean;
}
