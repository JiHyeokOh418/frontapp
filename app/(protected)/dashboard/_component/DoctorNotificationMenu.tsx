"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Bell } from "lucide-react"
import { formatMDTime } from "@/lib/doctor"
import { cn } from "@/lib/utils"
import { useNotifications, useReadAllNotifications, useReadNotification } from "@/hooks/doctor/useNotification"
import { NotificationDTO } from "@/types/doctor/notification.type"

// [가정] 알림 종류별 이동 주소. 종료된 요청이면 그 탭에 없어서 목록 첫 항목이 선택된다
const hrefOf = (n: NotificationDTO) =>
    n.notificationType === "appointment" ? "/dashboard/schedule"
        : n.requestId === null ? null
        : n.notificationType === "request" ? `/dashboard/requests?tab=pending&id=${n.requestId}`
        : n.notificationType === "chat" ? `/dashboard/requests?tab=connected&id=${n.requestId}`
        : null

// 의사 알림 (종 버튼 + 목록): AdminNotificationMenu 와 같은 구조
// - GET /notifications (최근 20건, 30초마다 다시 조회). 위기 알림은 안 나온다 → 위험 알림 화면에서 본다
// - 줄을 누르면 POST /notifications/{id}/read (안 읽은 것만) 후 진료 요청·일정 화면으로 이동, 그 밖의 종류는 읽음만
// - 모두 읽음: POST /notifications/read-all
export default function DoctorNotificationMenu() {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const router = useRouter()
    const { data, isPending, isError } = useNotifications()
    const read = useReadNotification()
    const readAll = useReadAllNotifications()

    const rows = data?.items ?? []
    const unread = data?.unreadCount ?? 0

    const onRow = (n: NotificationDTO) => {
        if (!n.readAt) read.mutate(n.notificationId)
        const href = hrefOf(n)
        if (!href) return
        setOpen(false)
        router.push(href)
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
                aria-label={unread > 0 ? `알림 ${unread}개 안 읽음` : "알림"}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className={cn(
                    "relative flex size-8 items-center justify-center rounded-r8 border border-border-input bg-white text-text-strong hover:bg-surface-sub",
                    open && "border-brand"
                )}
            >
                <Bell size={17} strokeWidth={1.7} aria-hidden="true" />
                {unread > 0 && (
                    <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 min-w-4 rounded-full bg-risk-high px-1 text-center text-micro-s leading-4 font-bold text-white">
                        {unread > 9 ? "9+" : unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute top-full right-0 z-20 mt-2 w-[340px] rounded-r12 border border-line bg-white shadow-popup">
                    <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                        <h2 className="text-title text-text-strong">알림</h2>
                        <span className="text-caption text-text-sub">안 읽음 {unread}건</span>
                        <button
                            type="button"
                            onClick={() => readAll.mutate()}
                            disabled={unread === 0 || readAll.isPending}
                            className="ml-auto text-caption font-bold text-brand-strong hover:underline disabled:cursor-not-allowed disabled:text-text-weak disabled:no-underline"
                        >
                            모두 읽음
                        </button>
                    </div>
                    <ul className="max-h-[360px] overflow-y-auto">
                        {isPending && <li className="px-4 py-6 text-center text-body-s text-text-sub">알림을 불러오고 있어요...</li>}
                        {isError && <li role="alert" className="px-4 py-6 text-center text-body-s text-text-sub">알림을 불러오지 못했어요.</li>}
                        {data && rows.length === 0 && <li className="px-4 py-6 text-center text-body-s text-text-sub">새 알림이 없어요.</li>}
                        {rows.map((n) => {
                            const fresh = !n.readAt
                            return (
                                <li key={n.notificationId} className="border-b border-line last:border-b-0">
                                    <button
                                        type="button"
                                        onClick={() => onRow(n)}
                                        className={cn("flex w-full gap-2.5 px-4 py-3 text-left hover:bg-surface-sub", fresh && "bg-brand-soft hover:bg-brand-soft")}
                                    >
                                        <span aria-hidden="true" className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", fresh ? "bg-brand" : "bg-transparent")} />
                                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                            <span className={cn("text-body-s", fresh ? "font-bold text-text-strong" : "text-text-body")}>
                                                {fresh && <span className="sr-only">새 알림, </span>}
                                                {n.title}
                                            </span>
                                            {n.content && <span className="truncate text-caption text-text-sub">{n.content}</span>}
                                            <span className="text-caption-s text-text-sub">{formatMDTime(n.createdAt)}</span>
                                        </span>
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            )}
        </div>
    )
}
