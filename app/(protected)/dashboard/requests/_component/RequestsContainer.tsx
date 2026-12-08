"use client"

import { useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import EmptyState from "@/components/doctor/EmptyState"
import PageHeader from "@/components/doctor/PageHeader"
import PillTabs from "@/components/doctor/PillTabs"
import Skeleton from "@/components/doctor/Skeleton"
import { apiErrorMessage, useToday } from "@/lib/doctor"
import { useCareRequests } from "@/hooks/doctor/useCareRequest"
import { AppointmentDetailDTO } from "@/types/doctor/appointment.type"
import { CareRequestTab } from "@/types/doctor/careRequest.type"
import { BookedCard, ClosedCard, ConnectedCard, PendingCard } from "./RequestCard"

const TABS: CareRequestTab[] = ["pending", "connected", "closed"]
const EMPTY: Record<CareRequestTab, [string, string?]> = {
    pending: ["응답을 기다리는 진료 요청이 없습니다.", "새 요청이 오면 이 목록에 표시됩니다."],
    connected: ["연결된 진료 요청이 없습니다."],
    closed: ["최근 30일 안에 종료된 요청이 없습니다."],
}

// D4 진료 요청 확인: 환자가 앱에서 보낸 요청에 응답(가능/어려움)하고 예약을 확정한다
// 시안 오른쪽 '다른 상태 예시' 칸은 설명용이라 넣지 않는다. 확정·만료 카드는 해당 탭 목록에 보인다
// [API 없음] 실시간 갱신이 없어 새 요청은 '새로고침'을 눌러야 보인다
export default function RequestsContainer() {
    const today = useToday()
    const router = useRouter()
    const pathname = usePathname()
    const param = useSearchParams().get("tab") as CareRequestTab | null
    const tab = param && TABS.includes(param) ? param : "pending"
    const pending = useCareRequests("pending")          // 탭 숫자용으로 늘 조회
    const current = useCareRequests(tab)
    // 방금 확정한 예약 (목록 응답에는 예약 일시·진료실이 없다)
    const [confirmed, setConfirmed] = useState<Record<number, AppointmentDetailDTO>>({})

    return (
        <div className="flex flex-col gap-4">
            <PageHeader
                title="진료 요청 확인"
                description="환자가 앱에서 보낸 진료 요청에 응답하고 예약을 확정합니다."
                back={<button type="button" onClick={() => router.back()} className={adminButton("secondary", "sm", "mb-1")}>‹ 이전 화면</button>}
                action={null}
            />
            <div className="flex items-center gap-3">
                <PillTabs
                    label="진료 요청 상태" value={tab}
                    onChange={(t) => router.replace(`${pathname}?tab=${t}`, { scroll: false })}
                    options={[
                        { value: "pending", label: `응답 대기 ${pending.data?.length ?? 0}` },
                        { value: "connected", label: "연결됨" },
                        { value: "closed", label: "종료" },
                    ]}
                />
                <button type="button" onClick={() => { pending.refetch(); current.refetch() }} disabled={current.isFetching}
                    className={adminButton("secondary", "sm")}>
                    새로고침
                </button>
            </div>

            <div role="tabpanel" className="flex max-w-[920px] flex-col gap-4">
                {current.isPending && (
                    <div aria-label="불러오는 중" aria-busy="true" className="grid grid-cols-2 gap-4">
                        {[0, 1].map((i) => (
                            <div key={i} className="flex h-[220px] flex-col gap-2.5 rounded-r16 border border-line bg-white p-5">
                                <Skeleton className="h-3.5 w-2/5" /><Skeleton className="w-[70%]" /><Skeleton className="w-[55%]" />
                            </div>
                        ))}
                    </div>
                )}
                {current.isError && <p role="alert" className="rounded-r16 border border-line bg-white p-5 text-caption text-risk-high">{apiErrorMessage(current.error)}</p>}
                {current.data?.length === 0 && (
                    <EmptyState className="rounded-r16 border border-line bg-white px-5 py-20" title={EMPTY[tab][0]} description={EMPTY[tab][1]} />
                )}
                {/* 응답 대기는 마감이 가까운 요청부터 */}
                {(tab === "pending" ? current.data?.toSorted((a, b) => a.expiresAt.localeCompare(b.expiresAt)) : current.data)?.map((r) => {
                    if (tab === "pending") return <PendingCard key={r.requestId} request={r} today={today} onExpire={pending.refetch} />
                    if (tab === "closed") return <ClosedCard key={r.requestId} request={r} />
                    if (r.requestStatus === "booked") return <BookedCard key={r.requestId} request={r} appointment={confirmed[r.requestId]} />
                    return (
                        <ConnectedCard key={r.requestId} request={r} today={today}
                            onConfirmed={(a) => setConfirmed((prev) => ({ ...prev, [r.requestId]: a }))} />
                    )
                })}
            </div>
        </div>
    )
}
