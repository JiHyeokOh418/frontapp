// 내 정보·로그아웃 훅
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { getMeApi } from "@/api/user/me.api"
import { logoutApi } from "@/api/auth/auth.api"
import useAuthStore from "@/stores/useAuthStore"

export const meKeys = { all: ["auth", "me"] as const }

export const useMe = () => useQuery({ queryKey: meKeys.all, queryFn: getMeApi })

// 로그아웃: 성공·실패와 상관없이 저장된 로그인 정보와 캐시를 지우고 로그인 화면(관리자 웹은 /admin/login)으로 이동한다
export const useLogout = (loginPath = "/login") => {
    const router = useRouter()
    const queryClient = useQueryClient()
    const { setUser, setIsAuthenticated } = useAuthStore()
    const { mutate, isPending } = useMutation({
        mutationFn: logoutApi,
        onSettled: () => {
            setUser(null)
            setIsAuthenticated(false)
            queryClient.clear()
            router.replace(loginPath)
        },
    })
    return { logout: () => mutate(), isPending }
}
