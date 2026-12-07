// 의사 웹 - 병원 관리 (오너 의사 전용, backapp hospital_owner_api.py)
import { VerificationDTO } from "./verification.type";

/** GET /doctor/hospital/verifications/{id} (DoctorVerificationDetailResponseDTO) */
export interface HospitalVerificationDetailDTO {
    verification: VerificationDTO;
    licenseFileViewUrl: string | null;    // 없으면 '서류가 아직 업로드되지 않았어요'
    employmentFileViewUrl: string | null;
}

/** GET /doctor/hospital/doctors 1건 (HospitalDoctorResponseDTO). joinedAt 은 KST 변환이 없다 */
export interface HospitalMemberDTO {
    doctorId: number;
    name: string | null;
    email: string | null;
    specialty: string | null;
    isOwner: boolean;
    isSuspended: boolean;
    joinedAt: string;
}
