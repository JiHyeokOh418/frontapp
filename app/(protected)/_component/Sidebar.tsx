"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
    Building2, CalendarDays, ChevronUp, FileText, House, LogOut, LucideIcon, TriangleAlert, UserRound, Users
} from "lucide-react"
import Avatar from "@/components/doctor/Avatar"
import { cn } from "@/lib/utils"
import { useToday } from "@/lib/doctor"
import { useDashboardSummary, useDoctorProfile } from "@/hooks/doctor/useDashboard"
import { useIsHospitalOwner } from "@/hooks/doctor/useHospital"
import { useLogout, useMe } from "@/hooks/auth/useMe"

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
    { label: "일정 관리", icon: CalendarDays, href: "/dashboard/schedule", isActive: (p) => p.startsWith("/dashboard/schedule") },
    // 화면-23 위기 알림 목록 (결정-39 미정) → 12-07 디자인 D2 로 구현. 숫자 = 미확인(open) 건수
    { label: "위험 알림", icon: TriangleAlert, badge: true, href: "/dashboard/risk", isActive: (p) => p.startsWith("/dashboard/risk") },
    { label: "메모", icon: FileText, href: "/dashboard/memo", isActive: (p) => p.startsWith("/dashboard/memo") },
]

// 오너 의사에게만 (구분선 아래)
const HOSPITAL_MENU: MenuItem = {
    label: "병원 관리", icon: Building2, href: "/dashboard/hospital", isActive: (p) => p.startsWith("/dashboard/hospital"),
}

const ITEM = "flex h-[34px] items-center gap-2.5 rounded-r8 px-3 text-body-l"

// 주 메뉴 (디자인 nav: 폭 180px, 흰 카드, 반경 16)
export default function Sidebar() {
    const pathname = usePathname()
    const today = useToday()
    const { data: summary } = useDashboardSummary(today)
    const { data: doctor } = useDoctorProfile()
    const isOwner = useIsHospitalOwner()

    return (
        <aside className="sticky top-0 h-screen w-45 shrink-0 py-4">
            <nav aria-label="주 메뉴" className="flex h-full flex-col gap-1.5 overflow-y-auto rounded-r16 bg-white px-3 pt-5 pb-4">
                <Link href="/dashboard" className="px-3 pt-1 text-heading-2 tracking-[-0.5px] text-text-strong">
                    마<span className="relative">인<span className="absolute top-px left-[3px] size-1 rounded-full bg-logo-accent" /></span>
                    <span className="border-b-2 border-logo-accent">드브</span>릿지
                </Link>
                <div className="h-[18px]" />

                {[...MENU, ...(isOwner ? [HOSPITAL_MENU] : [])].map(({ label, icon: Icon, href, isActive, badge }) => {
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
                    const link = (
                        <Link
                            key={label}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={cn(ITEM, active ? "bg-brand-soft font-bold text-brand-strong" : "font-medium text-text-body hover:bg-page")}
                        >
                            {content}
                        </Link>
                    )
                    return href === HOSPITAL_MENU.href
                        ? [<hr key="hospital-line" className="mx-1.5 my-2.5 border-line" />, link]
                        : link
                })}

                <AccountMenu
                    name={doctor?.name ?? null}
                    position={doctor?.position ?? null}
                    sub={doctor ? [doctor.specialty, doctor.roomName].filter(Boolean).join(" · ") : null}
                />
            </nav>
        </aside>
    )
}

// 맨 아래 의사 영역: 누르면 위로 '내 정보'·'로그아웃' 메뉴. 바깥 클릭·Esc 로 닫힌다
// 이름: 의사 프로필(mock 전용, [API 없음]) → 없으면 GET /users/me 의 name
function AccountMenu({ name, position, sub }: { name: string | null; position: string | null; sub: string | null }) {
    const router = useRouter()
    const { data: me } = useMe()
    const { mutate: logout, isPending } = useLogout()
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const displayName = name ?? me?.name ?? "의사"

    useEffect(() => {
        if (!open) return
        const onClick = (e: MouseEvent) => {
            if (!ref.current?.contains(e.target as Node)) setOpen(false)
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        document.addEventListener("mousedown", onClick)
        document.addEventListener("keydown", onKey)
        return () => {
            document.removeEventListener("mousedown", onClick)
            document.removeEventListener("keydown", onKey)
        }
    }, [open])

    const onLogout = () => logout(undefined, { onSettled: () => router.replace("/login") })

    return (
        <div ref={ref} className="relative mt-auto">
            {open && (
                <div role="menu" aria-label="계정 메뉴" className="absolute inset-x-0 bottom-full mb-1.5 origin-bottom rounded-r12 border border-line bg-white p-1">
                    {/* [화면 없음] 내 정보 화면이 아직 없다 */}
                    <span role="menuitem" aria-disabled="true" title="준비 중"
                        className="flex h-[34px] cursor-not-allowed items-center gap-2 rounded-r8 px-2.5 text-body-l text-text-weak">
                        <UserRound size={15} strokeWidth={1.7} aria-hidden="true" />
                        내 정보
                    </span>
                    <button type="button" role="menuitem" onClick={onLogout} disabled={isPending}
                        className="flex h-[34px] w-full items-center gap-2 rounded-r8 px-2.5 text-body-l text-risk-high hover:bg-page disabled:cursor-not-allowed">
                        <LogOut size={15} strokeWidth={1.7} aria-hidden="true" />
                        {isPending ? "로그아웃 중..." : "로그아웃"}
                    </button>
                </div>
            )}
            <button
                type="button"
                aria-label="계정 메뉴 열기"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center gap-2.5 border-t border-line px-1 pt-3.5 text-left"
            >
                <Avatar name={displayName} className="size-[34px] text-caption-s" />
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-m-bold text-text-strong">{[displayName, position].filter(Boolean).join(" ")}</span>
                    {sub && <span className="mt-0.5 block truncate text-micro text-text-weak">{sub}</span>}
                </span>
                <ChevronUp size={14} strokeWidth={2} aria-hidden="true" className="shrink-0 text-text-weak" />
            </button>
        </div>
    )
}
