"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, FileText, House, LucideIcon, TriangleAlert, Users } from "lucide-react"
import Avatar from "@/components/doctor/Avatar"
import { cn } from "@/lib/utils"
import { useToday } from "@/lib/doctor"
import { useDashboardSummary, useDoctorProfile } from "@/hooks/doctor/useDashboard"

interface MenuItem {
    label: string
    icon: LucideIcon
    href?: string                          // 없으면 '준비 중' (디자인 링크가 #)
    isActive?: (pathname: string) => boolean
    badge?: boolean
}

const MENU: MenuItem[] = [
    { label: "홈", icon: House, href: "/dashboard", isActive: (p) => p === "/dashboard" },
    { label: "환자 목록", icon: Users, href: "/dashboard/patients", isActive: (p) => p.startsWith("/dashboard/patients") },
    { label: "일정 관리", icon: CalendarDays },
    { label: "위험 알림", icon: TriangleAlert, badge: true },   // 화면-23 위기 알림 목록: 명세 미정 (결정-39)
    { label: "메모", icon: FileText },
]

const ITEM = "flex h-[34px] items-center gap-2.5 rounded-r8 px-3 text-body-l"

// 주 메뉴 (디자인 nav: 폭 180px, 흰 카드, 반경 16)
export default function Sidebar() {
    const pathname = usePathname()
    const today = useToday()
    const { data: summary } = useDashboardSummary(today)
    const { data: doctor } = useDoctorProfile()

    return (
        <aside className="sticky top-0 h-screen w-45 shrink-0 py-4">
            <nav aria-label="주 메뉴" className="flex h-full flex-col gap-1.5 overflow-y-auto rounded-r16 bg-white px-3 pt-5 pb-4">
                <Link href="/dashboard" className="px-3 pt-1 text-heading-2 tracking-[-0.5px] text-text-strong">
                    마<span className="relative">인<span className="absolute top-px left-[3px] size-1 rounded-full bg-logo-accent" /></span>
                    <span className="border-b-2 border-logo-accent">드브</span>릿지
                </Link>
                <div className="h-[18px]" />

                {MENU.map(({ label, icon: Icon, href, isActive, badge }) => {
                    const content = (
                        <>
                            <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                            <span>{label}</span>
                            {badge && !!summary?.openRiskCount && (
                                <span className="ml-auto flex h-4 min-w-[18px] items-center justify-center rounded-full bg-risk-high text-micro-s font-bold text-white">
                                    {summary.openRiskCount}
                                </span>
                            )}
                        </>
                    )
                    if (!href) {
                        return (
                            <span key={label} aria-disabled="true" title="준비 중" className={cn(ITEM, "cursor-not-allowed font-medium text-text-body")}>
                                {content}
                            </span>
                        )
                    }
                    const active = isActive?.(pathname) ?? false
                    return (
                        <Link
                            key={label}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={cn(ITEM, active ? "bg-brand-soft font-bold text-brand-strong" : "font-medium text-text-body hover:bg-page")}
                        >
                            {content}
                        </Link>
                    )
                })}

                {doctor && (
                    <div className="mt-auto flex items-center gap-2.5 border-t border-line px-1 pt-3.5">
                        <Avatar name={doctor.name} className="size-[34px] text-caption-s" />
                        <div className="min-w-0">
                            <div className="text-body-m-bold text-text-strong">{doctor.name} {doctor.position}</div>
                            <div className="mt-0.5 text-micro text-text-weak">
                                {[doctor.specialty, doctor.roomName].filter(Boolean).join(" · ")}
                            </div>
                        </div>
                    </div>
                )}
            </nav>
        </aside>
    )
}
