import { UserResponseDTO } from "@/types/auth/auth.type";
import { create } from "zustand";
import { combine } from "zustand/middleware";

// 로그인 상태 (GET /users/me 결과)
// 브라우저에 저장하지 않는다 (병원 공용 PC). 새로고침하면 '/'(AuthRedirect)·useMe 가 GET /users/me 로 다시 채운다
const useAuthStore = create(
    combine(
        {
            user: null as UserResponseDTO | null,
            isAuthenticated: false as boolean
        },
        (set) => ({
            setIsAuthenticated: (status: boolean) => set({isAuthenticated: status}),
            setUser: (user: UserResponseDTO | null) => set({user: user})
        })
    )
)

export default useAuthStore;
