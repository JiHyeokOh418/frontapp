// mock: 내 정보 (의사 가입 신청자. 승인 전이라 role 은 patient)
import { UserResponseDTO } from "@/types/auth/auth.type"

export const me: UserResponseDTO = {
    id: 501,
    email: "hongildong@kakao.com",
    nickname: null,
    role: "patient",
    socialProvider: "kakao",
    name: "홍길동",
    gender: null,
    birthDate: null,
    doctorId: null,
    pointBalance: 0,
    createdAt: "2026-11-20T09:30:00+09:00",
}
