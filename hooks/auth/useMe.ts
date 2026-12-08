// 내 정보·로그아웃 훅
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getMeApi } from "@/api/user/me.api"
import { logoutApi } from "@/api/auth/auth.api"
import useAuthStore from "@/stores/useAuthStore"

export const meKeys = { all: ["auth", "me"] as const }

export const useMe = () => useQuery({ queryKey: meKeys.all, queryFn: getMeApi })

// 로그아웃: 성공·실패와 상관없이 저장된 로그인 정보와 캐시를 지운다 (이동은 화면에서)
export const useLogout = () => {
    const queryClient = useQueryClient()
    const { setUser, setIsAuthenticated } = useAuthStore()
    return useMutation({
        mutationFn: logoutApi,
        onSettled: () => {
            setUser(null)
            setIsAuthenticated(false)
            queryClient.clear()
        },
    })
}
