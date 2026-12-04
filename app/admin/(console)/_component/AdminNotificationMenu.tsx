"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { formatKstDate, REQUEST_TYPE_LABEL } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { useVerifications } from "@/hooks/admin/useAdminVerification"
import useAdminNotificationStore from "@/stores/useAdminNotificationStore"

/** 목록에 보여 줄 신청 수 (나머지는 '승인 신청 전체 보기') */
const SHOW = 10
/** [가정] 새 신청 확인 간격 */
const REFETCH_MS = 30_000

// 관리자 알림 (종 버튼 + 목록): 대기 중인 승인 신청을 알림으로 보여 준다
// - GET /admin/doctor-verifications?status=pending (사이드바 배지·홈과 같은 캐시, 30초마다 다시 조회)
// - [API 없음] 관리자 알림은 서버에 없어서, 마지막으로 열어 본 시각보다 늦게 들어온 신청을 '새 알림'으로 센다
// - 누르면 신청 상세(/admin/verifications/{id})로 이동
export default function AdminNotificationMenu() {
    const [open, setOpen] = useState(false)
    // 이번에 열기 전의 마지막 확인 시각 (열려 있는 동안 '새 알림' 표시를 유지하려고 따로 둔다)
    const [seenBefore, setSeenBefore] = useState<string | null>(null)
    const ref = useRef<HTMLDivElement>(null)
    const { lastSeenAt, setLastSeenAt } = useAdminNotificationStore()
    const { data, isPending, isError } = useVerifications({ status: "pending" }, { refetchInterval: REFETCH_MS })

    const rows = [...(data ?? [])].reverse() // 백엔드는 오래된 순 → 최신순
    const isNew = (createdAt: string, since: string | null) => since === null || Date.parse(createdAt) > Date.parse(since)
    const newCount = rows.filter((v) => isNew(v.createdAt, lastSeenAt)).length

    const toggle = () => {
        if (!open) {
            setSeenBefore(lastSeenAt)
            setLastSeenAt(new Date().toISOString())
        }
        setOpen(!open)
    }

    // 바깥을 누르거나 Esc 를 누르면 닫는다
    useEffect(() => {
        if (!open) return
        const onPointerDown = (e: PointerEvent) => {
            if (!ref.current?.contains(e.target as Node)) setOpen(false)
        }
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        document.addEventListener("pointerdown", onPointerDown)
        document.addEventListener("keydown", onKeyDown)
        return () => {
            document.removeEventListener("pointerdown", onPointerDown)
            document.removeEventListener("keydown", onKeyDown)
        }
    }, [open])

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                aria-label={newCount > 0 ? `알림, 새 승인 신청 ${newCount}건` : "알림"}
                aria-expanded={open}
                onClick={toggle}
                className={cn(
                    "relative flex size-8 items-center justify-center rounded-r8 border border-border-input bg-white text-text-strong hover:bg-surface-sub",
                    open && "border-brand"
                )}
            >
                <Bell size={17} strokeWidth={1.7} aria-hidden="true" />
                {newCount > 0 && (
                    <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 min-w-4 rounded-full bg-risk-high px-1 text-center text-micro-s leading-4 font-bold text-white">
                        {newCount > 9 ? "9+" : newCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute top-full right-0 z-20 mt-2 w-[340px] rounded-r12 border border-line bg-white shadow-popup">
                    <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                        <h2 className="text-title text-text-strong">알림</h2>
                        <span className="text-caption text-text-sub">승인 대기 {rows.length}건</span>
                    </div>
                    <ul className="max-h-[360px] overflow-y-auto">
                        {isPending && <li className="px-4 py-6 text-center text-body-s text-text-sub">알림을 불러오고 있어요...</li>}
                        {isError && <li role="alert" className="px-4 py-6 text-center text-body-s text-text-sub">알림을 불러오지 못했어요.</li>}
                        {data && rows.length === 0 && <li className="px-4 py-6 text-center text-body-s text-text-sub">대기 중인 승인 신청이 없어요.</li>}
                        {rows.slice(0, SHOW).map((v) => {
                            const fresh = isNew(v.createdAt, seenBefore)
                            return (
                                <li key={v.id} className="border-b border-line last:border-b-0">
                                    <Link
                                        href={`/admin/verifications/${v.id}`}
                                        onClick={() => setOpen(false)}
                                        className={cn("flex gap-2.5 px-4 py-3 hover:bg-surface-sub", fresh && "bg-brand-soft hover:bg-brand-soft")}
                                    >
                                        <span aria-hidden="true" className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", fresh ? "bg-brand" : "bg-transparent")} />
                                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                            <span className={cn("text-body-s", fresh ? "font-bold text-text-strong" : "text-text-body")}>
                                                {fresh && <span className="sr-only">새 알림, </span>}
                                                새 {REQUEST_TYPE_LABEL[v.requestType]} 승인 신청이 들어왔어요
                                            </span>
                                            <span className="truncate text-caption text-text-sub">
                                                {v.userName ?? "이름 없음"} · {v.hospitalName ?? "병원 정보 없음"}
                                            </span>
                                            <span className="text-caption-s text-text-sub">{formatKstDate(v.createdAt)} 신청</span>
                                        </span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                    <Link
                        href="/admin/verifications"
                        onClick={() => setOpen(false)}
                        className="block border-t border-line px-4 py-2.5 text-center text-caption font-bold text-brand-strong hover:bg-surface-sub"
                    >
                        승인 신청 전체 보기
                    </Link>
                </div>
            )}
        </div>
    )
}
