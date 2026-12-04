"use client"

import { useSearchParams } from "next/navigation"
import { socialLoginUrl } from "@/api/auth/auth.api"
import { SOCIAL, SocialIcon } from "@/app/(auth)/_component/SocialButtons"
import { loginErrorMessage } from "@/app/(auth)/_component/loginErrors"
import AdminLogo from "@/app/admin/_component/AdminLogo"
import { ADMIN_LOGIN_FLAG } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { SocialProvider } from "@/types/auth/auth.type"

// 디자인 순서: 카카오 → 네이버 → 구글
const PROVIDERS: SocialProvider[] = ["kakao", "naver", "google"]

// A1 관리자 로그인: 의사 로그인과 같은 소셜 로그인 주소를 쓴다 (백엔드는 바꾸지 않음)
// 이동 직전에 관리자 표시를 남긴다 → 백엔드가 '/'로 돌려보내면 AuthRedirect 가 /admin 으로 보낸다
// 관리자인지는 /admin 레이아웃의 GET /admin/me 가 판단한다 (아니면 A2)
export default function AdminLoginContainer() {
    const errorMessage = loginErrorMessage(useSearchParams().get("error"))

    const login = (provider: SocialProvider) => {
        sessionStorage.setItem(ADMIN_LOGIN_FLAG, "1")
        window.location.assign(socialLoginUrl(provider))
    }

    return (
        <div className="flex min-h-screen min-w-[1280px] items-center justify-center bg-page px-4 py-10">
            <main className="flex w-[360px] flex-col rounded-r16 border border-line bg-white px-7 pt-9 pb-7">
                <div className="flex justify-center"><AdminLogo /></div>
                <div className="mt-3.5 flex justify-center">
                    <span className="rounded-full bg-brand-soft px-2.5 py-[3px] text-caption-s font-bold text-brand-strong">관리자 전용</span>
                </div>
                <h1 className="mt-4 text-center text-heading-2 text-text-strong">관리자 로그인</h1>
                <p className="mt-1.5 text-center text-body-s text-text-sub">소셜 계정으로 로그인해 주세요.</p>

                {errorMessage && (
                    <p role="alert" className="mt-4 text-center text-caption text-risk-high">{errorMessage}</p>
                )}

                <div className="mt-6 flex flex-col gap-2.5">
                    {PROVIDERS.map((provider) => (
                        <button
                            key={provider}
                            type="button"
                            onClick={() => login(provider)}
                            className={cn(
                                "flex h-[46px] items-center justify-center gap-2 rounded-r10 border border-transparent text-title transition-opacity hover:opacity-90",
                                SOCIAL[provider].button
                            )}
                        >
                            <SocialIcon provider={provider} />
                            {SOCIAL[provider].name}로 로그인
                        </button>
                    ))}
                </div>

                <p className="mt-5 text-center text-caption text-text-weak">관리자로 등록된 계정만 들어올 수 있어요.</p>
            </main>
        </div>
    )
}
