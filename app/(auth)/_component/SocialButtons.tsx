"use client"

import { socialLoginUrl } from "@/api/auth/auth.api"
import { ADMIN_LOGIN_FLAG } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { SocialProvider } from "@/types/auth/auth.type"

// 소셜 로고 (네이버 N · 카카오 말풍선 · 구글 G)
export function SocialIcon({ provider, className }: { provider: SocialProvider; className?: string }) {
    if (provider === "naver") {
        return (
            <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5 fill-current", className)}>
                <path d="M10.85 8.56 4.97 0H0v16h5.15V7.44L11.03 16H16V0h-5.15z" />
            </svg>
        )
    }
    if (provider === "kakao") {
        return (
            <svg viewBox="0 0 18 18" aria-hidden="true" className={cn("size-4 fill-current", className)}>
                <path d="M9 1.5C4.58 1.5 1 4.32 1 7.8c0 2.24 1.49 4.2 3.73 5.32-.16.6-.6 2.2-.69 2.54-.11.42.15.42.32.3.13-.09 2.1-1.43 2.95-2.01.55.08 1.11.12 1.69.12 4.42 0 8-2.82 8-6.3S13.42 1.5 9 1.5z" />
            </svg>
        )
    }
    return (
        <svg viewBox="0 0 48 48" aria-hidden="true" className={cn("size-4", className)}>
            <path className="fill-google-red" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path className="fill-google-blue" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path className="fill-google-yellow" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path className="fill-google-green" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
    )
}

// 버튼 색·이름 (네이버 초록 + 흰 글자, 카카오 노랑 + 검정 글자, 구글 흰 바탕 + 테두리)
export const SOCIAL: Record<SocialProvider, { name: string; button: string }> = {
    naver: { name: "네이버", button: "bg-naver text-white" },
    kakao: { name: "카카오", button: "bg-kakao text-text-strong" },
    google: { name: "구글", button: "border border-border-input bg-white text-text-strong" },
}

const PROVIDERS: SocialProvider[] = ["naver", "kakao", "google"]

// 소셜 로그인 버튼 3개. 로그인(D-01)과 가입(D-02)은 글자만 다르고 같은 주소로 이동한다
// (백엔드는 로그인·가입이 같은 주소. 돌아온 뒤 '/'에서 상태에 맞는 화면으로 보낸다)
export default function SocialButtons({ mode }: { mode: "login" | "join" }) {
    return (
        <div className="flex flex-col gap-2.5">
            {PROVIDERS.map((provider) => (
                <button
                    key={provider}
                    type="button"
                    onClick={() => {
                        // 관리자 로그인(A1)을 눌렀다가 돌아와 의사로 로그인하는 경우 관리자 표시를 지운다
                        sessionStorage.removeItem(ADMIN_LOGIN_FLAG)
                        window.location.href = socialLoginUrl(provider)
                    }}
                    className={cn(
                        "flex h-10 items-center justify-center gap-2 rounded-r8 text-body-m-bold transition-opacity hover:opacity-90",
                        SOCIAL[provider].button
                    )}
                >
                    <SocialIcon provider={provider} />
                    {mode === "login" ? `${SOCIAL[provider].name} 로그인` : `${SOCIAL[provider].name}로 가입하기`}
                </button>
            ))}
        </div>
    )
}
