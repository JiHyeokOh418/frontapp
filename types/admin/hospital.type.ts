// 관리자 병원 관리 A6·A7 (backapp admin_schema.py, hospital_owner_schema.py)

/**
 * GET /admin/hospitals 1행 (AdminHospitalResponseDTO)
 * GET /admin/hospitals/{id} (C12) 도 같은 형식으로 본다 [가정: 백엔드 병합 대기]
 */
export interface AdminHospitalDTO {
    hospitalId: number;
    name: string;
    address: string | null;
    ownerId: number | null;
    ownerName: string | null;
    doctorCount: number;        // 정지된 의사 포함
    isSuspended: boolean;
}

/** GET /admin/hospitals 검색 조건 */
export interface HospitalListQuery {
    q?: string;
    suspended?: boolean;        // 없으면 전체
    offset?: number;
    limit?: number;             // 1~100
}

/** GET /admin/hospitals/{id}/doctors 1행 (C13, HospitalDoctorResponseDTO) [백엔드 병합 대기] */
export interface HospitalDoctorDTO {
    doctorId: number;           // 의사 회원 id (users.id)
    name: string | null;
    email: string | null;
    specialty: string | null;
    isOwner: boolean;
    isSuspended: boolean;
    joinedAt: string;
}

/** PUT /admin/hospitals/{id}/owner (OwnerAssignRequestDTO) */
export interface OwnerAssignRequestDTO {
    doctorId: number;
}

/** 오너 변경 응답 (OwnerAssignResponseDTO) */
export interface OwnerAssignDTO {
    hospitalId: number;
    ownerId: number;
    assignedAt: string;
}
