"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { refreshApi } from "@/api/auth/auth.api"
import { getMeApi } from "@/api/user/me.api"
import { getMyVerificationApi } from "@/api/doctor/verification.api"
import useAuthStore from "@/stores/useAuthStore"
import { UserResponseDTO } from "@/types/auth/auth.type"

// 내 정보 조회. 실패(401)하면 토큰 재발급 후 한 번 더, 그래도 실패하면 null
const loadMe = async (): Promise<UserResponseDTO | null> => {
    try {
        return await getMeApi()
    } catch {
        try {
            await refreshApi()
            return await getMeApi()
        } catch {
            return null
        }
    }
}

// 로그인 후 분기: 백엔드가 로그인·가입 모두 FRONTEND_URL('/')로 돌려보내므로 첫 화면에서 갈 곳을 정한다
// [가정] FRONTEND_URL 이 '/' 가 아니면 팀원에게 값을 확인한다
// - 의사 → /dashboard
// - 승인 전(patient): 신청 전 → /join/info, 대기·반려·승인 후 재로그인 필요 → /join/pending
// - 로그인 안 됨 → /login
export default function AuthRedirect() {
    const router = useRouter()
    const { setUser, setIsAuthenticated } = useAuthStore()

    useEffect(() => {
        const redirect = async () => {
            const user = await loadMe()
            setUser(user)
            setIsAuthenticated(user !== null)

            if (!user) return router.replace("/login")
            if (user.role === "doctor") return router.replace("/dashboard")

            try {
                const { verification, reloginRequired } = await getMyVerificationApi()
                router.replace(verification === null && !reloginRequired ? "/join/info" : "/join/pending")
            } catch {
                router.replace("/login")
            }
        }
        redirect()
    }, [router, setUser, setIsAuthenticated])

    return (
        <div className="flex min-h-screen items-center justify-center bg-page text-body-l text-text-weak">
            로그인 정보를 확인하고 있어요...
        </div>
    )
}
