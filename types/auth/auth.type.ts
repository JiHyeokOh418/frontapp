// 로그인·내 정보 (backapp user_schema.py, user_enum.py)
import { Gender } from "@/types/doctor/patient.type"

/** users.social_provider */
export type SocialProvider = "kakao" | "naver" | "google";

/** users.role (의사 신청자는 승인 전까지 patient) */
export type UserRole = "patient" | "doctor";

/** GET /users/me (UserResponseDTO) */
export interface UserResponseDTO {
    id: number;
    email: string;
    nickname: string | null;
    role: UserRole;
    socialProvider: SocialProvider;
    name: string | null;
    gender: Gender | null;
    birthDate: string | null;   // YYYY-MM-DD
    doctorId: number | null;
    pointBalance: number;
    createdAt: string;
}

/** PUT /users/me (UserUpdateDTO): 보낸 값만 수정. nickname·name 50자 이하 */
export interface UserUpdateDTO {
    nickname?: string;
    name?: string;
    gender?: Gender;
    birthDate?: string;
}
