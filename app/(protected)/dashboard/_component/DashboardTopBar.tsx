"use client"

import { FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatDateWeek } from "@/lib/doctor"

// 상단: 환자 검색 · 날짜 · 알림 · 진료 요청 확인
// 검색: Enter → 환자 목록(/dashboard/patients?q=) 에서 GET /doctor/patients?q= 로 보여 준다 (디자인에 결과 화면이 없어 이동으로 처리)
export default function DashboardTopBar({ today }: { today: string }) {
    const router = useRouter()

    const onSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const q = String(new FormData(e.currentTarget).get("q") ?? "").trim()
        router.push(q ? `/dashboard/patients?q=${encodeURIComponent(q)}` : "/dashboard/patients")
    }

    return (
        <div className="flex items-center gap-3.5">
            <form onSubmit={onSearch} role="search" className="w-[280px]">
                <label className="flex h-8 items-center gap-2 rounded-r8 border border-border-input bg-white px-3 text-text-sub">
                    <Search size={16} strokeWidth={1.7} aria-hidden="true" />
                    <span className="sr-only">환자 검색</span>
                    <input name="q" type="search" placeholder="환자 이름, 차트번호 검색" className="min-w-0 flex-1 bg-transparent text-caption text-text-strong outline-none" />
                </label>
            </form>
            <span className="ml-auto text-caption text-text-body">{formatDateWeek(today)}</span>
            {/* 알림 목록: 디자인에 화면 없음 → 준비 중 */}
            <button type="button" aria-label="알림 (준비 중)" title="준비 중" aria-disabled="true"
                className="flex size-8 cursor-not-allowed items-center justify-center rounded-r8 border border-border-input bg-white text-text-strong">
                <Bell size={17} strokeWidth={1.7} aria-hidden="true" />
            </button>
            {/* 진료 요청 확인: API 명세에서 화면 미정 → 버튼만 둔다 */}
            <Button size="md">+ 진료 요청 확인</Button>
        </div>
    )
}
