"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Building2, ClipboardCheck, House, LogOut, LucideIcon } from "lucide-react"
import AdminLogo from "@/app/admin/_component/AdminLogo"
import { cn } from "@/lib/utils"
import { useAdminLogout, useAdminMe } from "@/hooks/admin/useAdmin"
import { useVerifications } from "@/hooks/admin/useAdminVerification"

interface MenuItem {
    label: string
    icon: LucideIcon
    href: string
    isActive: (pathname: string) => boolean
    badge?: boolean
}

const MENU: MenuItem[] = [
    { label: "홈", icon: House, href: "/admin", isActive: (p) => p === "/admin" },
    { label: "승인 신청", icon: ClipboardCheck, href: "/admin/verifications", isActive: (p) => p.startsWith("/admin/verifications"), badge: true },
    { label: "병원 관리", icon: Building2, href: "/admin/hospitals", isActive: (p) => p.startsWith("/admin/hospitals") },
]

// 관리자 메뉴 (디자인 AdminSidebar: 폭 180px, 흰 카드, 반경 16). 배치는 의사 웹 Sidebar 와 같다
export default function AdminSidebar() {
    const pathname = usePathname()
    const { data: me } = useAdminMe()
    const { data: pending } = useVerifications({ status: "pending" })
    const { logout, isPending } = useAdminLogout()
    const pendingCount = pending?.length ?? 0

    return (
        <aside className="sticky top-0 h-screen w-45 shrink-0 py-4">
            <nav aria-label="관리자 메뉴" className="flex h-full flex-col gap-1.5 overflow-y-auto rounded-r16 bg-white px-3 pt-5 pb-4">
                <Link href="/admin" className="px-0.5 pt-1">
                    <AdminLogo badge />
                </Link>
                <div className="h-[18px]" />

                {MENU.map(({ label, icon: Icon, href, isActive, badge }) => {
                    const active = isActive(pathname)
                    return (
                        <Link
                            key={label}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "flex h-[34px] items-center gap-2.5 rounded-r8 px-3 text-body-l",
                                active ? "bg-brand-soft font-bold text-brand-strong" : "font-medium text-text-body hover:bg-page"
                            )}
                        >
                            <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                            <span>{label}</span>
                            {badge && pendingCount > 0 && (
                                <span
                                    aria-label={`대기 ${pendingCount}건`}
                                    className="ml-auto flex h-4 min-w-[18px] items-center justify-center rounded-full bg-brand px-[5px] text-micro-s font-bold text-white"
                                >
                                    {pendingCount}
                                </span>
                            )}
                        </Link>
                    )
                })}

                <div className="mt-auto flex flex-col gap-2.5 border-t border-line px-1 pt-3.5">
                    {me && (
                        <div className="flex items-center gap-2.5">
                            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-tag-bg text-caption-s font-bold text-text-body">관리</span>
                            <div className="min-w-0">
                                <div className="text-body-m-bold text-text-strong">{me.name ?? "관리자"}</div>
                                <div className="mt-0.5 truncate text-micro text-text-weak">{me.email}</div>
                            </div>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={logout}
                        disabled={isPending}
                        className="flex h-8 items-center gap-2 rounded-r8 px-2 text-caption font-medium text-text-sub hover:bg-page disabled:cursor-not-allowed"
                    >
                        <LogOut size={15} strokeWidth={1.7} aria-hidden="true" />
                        로그아웃
                    </button>
                </div>
            </nav>
        </aside>
    )
}
