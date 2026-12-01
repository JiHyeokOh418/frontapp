"use client"

import Link from "next/link"
import { Info } from "lucide-react"
import JoinStepper from "../../_component/JoinStepper"
import SocialButtons from "../../_component/SocialButtons"

// D-02 회원가입 1: 소셜 계정 선택 (가입도 로그인과 같은 소셜 주소로 이동)
export default function JoinSocialContainer() {
    return (
        <>
            <JoinStepper step={1} />
            <section className="w-[400px] rounded-r14 border border-line bg-white px-8 py-8">
                <h1 className="text-center text-heading-1 text-text-strong">의사 회원가입</h1>
                <p className="mt-2 text-center text-body-l text-text-sub">
                    사용할 소셜 계정을 선택해 주세요.<br />
                    다음 단계에서 의사 정보와 면허증을 제출해요.
                </p>

                <div className="mt-6">
                    <SocialButtons mode="join" />
                </div>

                <p className="mt-4 flex gap-2 rounded-r8 bg-brand-soft px-3.5 py-3 text-caption text-text-body">
                    <Info size={15} className="mt-px shrink-0 text-brand" aria-hidden="true" />
                    의사 계정은 면허 확인이 끝난 뒤 사용할 수 있어요. 환자는 모바일 앱에서 가입해 주세요.
                </p>

                <div className="mt-5 border-t border-line pt-5 text-center text-caption text-text-sub">
                    이미 계정이 있으신가요?{" "}
                    <Link href="/login" className="ml-1 font-bold text-brand-strong underline underline-offset-2">로그인</Link>
                </div>
            </section>
        </>
    )
}
