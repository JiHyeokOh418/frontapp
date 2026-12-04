"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ADMIN_LOGIN_FLAG } from "@/lib/admin"
import SocialButtons from "../../_component/SocialButtons"
import { loginErrorMessage } from "../../_component/loginErrors"

// D-01 로그인: 소셜 로그인 전용 (이메일 로그인 없음)
export default function LoginContainer() {
    const router = useRouter()
    const error = useSearchParams().get("error")
    const errorMessage = loginErrorMessage(error)
    // 관리자 로그인(A1)에서 시작한 소셜 로그인이 실패해 돌아온 경우 → 관리자 로그인 화면에 오류를 보여 준다
    const toAdmin = error !== null && sessionStorage.getItem(ADMIN_LOGIN_FLAG) !== null

    useEffect(() => {
        if (!toAdmin || error === null) return
        sessionStorage.removeItem(ADMIN_LOGIN_FLAG)
        router.replace(`/admin/login?error=${encodeURIComponent(error)}`)
    }, [toAdmin, error, router])

    if (toAdmin) return null

    return (
        <section className="w-[360px] rounded-r14 border border-line bg-white px-7 py-8">
            <div className="flex flex-col items-center gap-3">
                <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-micro font-semibold text-brand-strong">의료진 전용</span>
                <h1 className="text-body-l text-text-body">소셜 로그인으로 간편하게 시작</h1>
            </div>

            {errorMessage && (
                <p role="alert" className="mt-4 text-center text-caption text-risk-high">{errorMessage}</p>
            )}

            <div className="mt-5">
                <SocialButtons mode="login" />
            </div>

            {/* [API 없음] 약관 본문 API가 없어 링크 없이 밑줄만 */}
            <p className="mt-4 text-center text-micro text-text-weak">
                로그인 시 <span className="underline">이용약관</span> 및 <span className="underline">개인정보처리방침</span>에 동의하게 됩니다.
            </p>

            <div className="mt-5 border-t border-line pt-5 text-center text-caption text-text-sub">
                아직 계정이 없으신가요?{" "}
                <Link href="/join" className="ml-1 font-bold text-brand-strong underline underline-offset-2">의사 회원가입</Link>
            </div>
        </section>
    )
}
