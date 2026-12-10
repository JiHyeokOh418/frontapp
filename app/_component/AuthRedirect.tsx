"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { SessionExpiredError } from "@/api/client"
import { getMeApi } from "@/api/user/me.api"
import { getMyVerificationApi } from "@/api/doctor/verification.api"
import { Button } from "@/components/ui/button"
import useAuthStore from "@/stores/useAuthStore"
import { ADMIN_LOGIN_FLAG } from "@/lib/admin"
import { UserResponseDTO } from "@/types/auth/auth.type"

// 내 정보 조회. 401 재발급·재요청은 backendFetch 가 맡고, 로그인이 끝났으면 null (서버 오류는 그대로 던진다)
const loadMe = (): Promise<UserResponseDTO | null> => getMeApi().catch((error) => {
    if (error instanceof SessionExpiredError) return null
    throw error
})

// 로그인 후 분기: 백엔드가 로그인·가입 모두 FRONTEND_URL('/')로 돌려보내므로 첫 화면에서 갈 곳을 정한다
// [가정] FRONTEND_URL 이 '/' 가 아니면 팀원에게 값을 확인한다
// - 의사 → /dashboard
// - 승인 전(patient): 신청 전 → /join/info, 대기·반려·승인 후 재로그인 필요 → /join/pending
// - 로그인 안 됨 → /login
// - 서버 오류 → 이동하지 않고 다시 시도 (쿠키가 남아 있어 /login 으로 보내면 proxy 가 '/' 로 되돌린다)
// - 관리자 로그인 표시가 있으면(A1 에서 시작) 표시를 지우고 → 로그인 됨 /admin, 안 됨 /admin/login
export default function AuthRedirect() {
    const router = useRouter()
    const { setUser, setIsAuthenticated } = useAuthStore()

    const [failed, setFailed] = useState(false)

    useEffect(() => {
        const redirect = async () => {
            // 관리자 로그인(A1)에서 시작한 로그인: 관리자인지는 /admin 레이아웃(GET /admin/me)이 판단한다
            const adminLogin = sessionStorage.getItem(ADMIN_LOGIN_FLAG) !== null
            const user = await loadMe()
            setUser(user)
            setIsAuthenticated(user !== null)

            if (adminLogin) {
                sessionStorage.removeItem(ADMIN_LOGIN_FLAG)
                return router.replace(user ? "/admin" : "/admin/login")
            }
            if (!user) return router.replace("/login")
            if (user.role === "doctor") return router.replace("/dashboard")

            const { verification, reloginRequired } = await getMyVerificationApi()
            router.replace(verification === null && !reloginRequired ? "/join/info" : "/join/pending")
        }
        redirect().catch(() => setFailed(true))
    }, [router, setUser, setIsAuthenticated])

    if (failed) {
        return (
            <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-page text-body-l text-text-weak">
                로그인 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.
                <Button size="md" onClick={() => window.location.reload()}>다시 시도</Button>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-page text-body-l text-text-weak">
            로그인 정보를 확인하고 있어요...
        </div>
    )
}
