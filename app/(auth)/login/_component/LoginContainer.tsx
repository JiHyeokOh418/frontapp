"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import SocialButtons from "../../_component/SocialButtons"

// 백엔드가 소셜 로그인 실패 시 /login?error=... 로 넘기는 코드 → 보여줄 문구
const LOGIN_ERROR_MESSAGES: Record<string, string> = {
    patient_account: "환자 앱으로 가입한 계정은 의사 웹에서 쓸 수 없어요. 다른 소셜 계정으로 의사 회원가입을 해 주세요.",
    cancelled: "로그인을 취소했어요.",
    social_info_missing: "이메일 제공에 동의해야 가입할 수 있어요. 다시 시도해 주세요.",
    login_failed: "로그인 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
}

// D-01 로그인: 소셜 로그인 전용 (이메일 로그인 없음)
export default function LoginContainer() {
    const error = useSearchParams().get("error")
    // 모르는 코드가 오면 login_failed 문구를 보여 준다
    const errorMessage = error ? (LOGIN_ERROR_MESSAGES[error] ?? LOGIN_ERROR_MESSAGES.login_failed) : null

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
