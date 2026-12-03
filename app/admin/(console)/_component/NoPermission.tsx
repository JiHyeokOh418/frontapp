"use client"

import { Lock } from "lucide-react"
import AdminLogo from "@/app/admin/_component/AdminLogo"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { useAdminLogout } from "@/hooks/admin/useAdmin"

// A2 권한 없음: GET /admin/me 가 403 일 때 관리자 레이아웃이 사이드바 없이 보여 준다 (주소는 그대로)
// '다른 계정으로 로그인' = 로그아웃 후 /admin/login (로그아웃하지 않으면 proxy 가 다시 /admin 으로 보낸다)
export default function NoPermission() {
    const { logout, isPending } = useAdminLogout()

    return (
        <div className="flex min-h-screen min-w-[1280px] flex-col items-center justify-center gap-5 bg-page px-4 py-10">
            <AdminLogo badge />
            <main className="flex w-[400px] flex-col items-center rounded-r16 border border-line bg-white px-7 pt-9 pb-7 text-center">
                <span className="flex size-[52px] items-center justify-center rounded-full bg-tag-bg text-text-body">
                    <Lock size={24} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <h1 className="mt-[18px] text-notice-title text-text-strong">관리자 권한이 없는 계정이에요</h1>
                <p className="mt-2 text-body-l leading-[1.6] text-text-sub">관리자로 등록된 계정으로 다시 로그인해 주세요.</p>
                <button
                    type="button"
                    onClick={logout}
                    disabled={isPending}
                    className={adminButton("primary", "md", "mt-6 h-11 w-full")}
                >
                    다른 계정으로 로그인
                </button>
            </main>
        </div>
    )
}
