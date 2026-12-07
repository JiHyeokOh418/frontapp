// 관리자 승인 신청 A4·A5 (backapp doctor_verification_schema.py, admin_enum.py)
import { VerificationDTO, VerificationStatus } from "@/types/doctor/verification.type"

/** 신청 종류 (owner_applications 행이 있으면 owner) */
export type VerificationRequestType = "doctor" | "owner";

/** 신청 1건 (DoctorVerificationResponseDTO). 의사 웹 VerificationDTO 에 관리자용 칸을 더한다 */
export interface AdminVerificationDTO extends VerificationDTO {
    requestType: VerificationRequestType;
    employmentFileUrl: string | null;   // 오너 신청일 때만 값이 있다
}

/** GET /admin/doctor-verifications 검색 조건. status 를 안 주면 서버는 pending */
export interface VerificationListQuery {
    status: VerificationStatus;
    requestType?: VerificationRequestType;
    q?: string;                          // 병원 이름
}

/** 상세의 병원 정보 (VerificationHospitalDTO) */
export interface VerificationHospitalDTO {
    hospitalId: number;
    name: string;
    address: string | null;
    ownerId: number | null;              // 오너 회원 id (없으면 null)
}

/** GET /admin/doctor-verifications/{id} (VerificationDetailResponseDTO) */
export interface VerificationDetailDTO {
    verification: AdminVerificationDTO;
    licenseFileViewUrl: string | null;      // 10분짜리 보기 주소. 제출 서류가 없으면 null
    employmentFileViewUrl: string | null;
    history: AdminVerificationDTO[];        // 같은 회원의 다른 신청 (최근 신청부터)
    hospital: VerificationHospitalDTO | null;
}

/** POST /admin/doctor-verifications/{id}/reject (DoctorVerificationRejectDTO). 1자 이상 */
export interface RejectRequestDTO {
    rejectReason: string;
}
