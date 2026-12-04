// 플랫폼 관리자 공통 (backapp admin_schema.py)

/** GET /admin/me (AdminMeResponseDTO) */
export interface AdminMeDTO {
    adminId: number;
    userId: number;
    name: string | null;
    email: string | null;
}

/** suspensions.target_type */
export type SuspensionTargetType = "doctor" | "hospital";

/** POST /admin/hospitals/{id}/suspend, /admin/doctors/{id}/suspend 요청 (SuspendRequestDTO). reason 1자 이상 */
export interface SuspendRequestDTO {
    reason: string;
}

/** 정지·해제 응답 (SuspensionResponseDTO) */
export interface SuspensionDTO {
    suspensionId: number;
    targetType: SuspensionTargetType;
    targetId: number;
    reason: string;
    createdAt: string;
    liftedAt: string | null;
}
