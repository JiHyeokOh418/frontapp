import { UserResponseDTO } from "@/types/auth/auth.type";
import { create } from "zustand";
import { combine, persist } from "zustand/middleware";

// 로그인 상태 (GET /users/me 결과)
const useAuthStore = create(
    persist(
        combine(
            {
                user: null as UserResponseDTO | null,
                isAuthenticated: false as boolean
            },
            (set) => ({
                setIsAuthenticated: (status: boolean) => set({isAuthenticated: status}),
                setUser: (user: UserResponseDTO | null) => set({user: user})
            })
        ),
        {
            name: "auth-store",
            partialize: (state) => ({
                isAuthenticated: state.isAuthenticated,
                user: state.user
            })
        }
    )
)


export default useAuthStore;
