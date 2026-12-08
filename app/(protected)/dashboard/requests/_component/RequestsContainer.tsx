"use client"

import { useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import Card from "@/components/doctor/Card"
import EmptyState from "@/components/doctor/EmptyState"
import PageHeader from "@/components/doctor/PageHeader"
import PillTabs from "@/components/doctor/PillTabs"
import Skeleton from "@/components/doctor/Skeleton"
import { apiErrorMessage, useToday } from "@/lib/doctor"
import { useCareRequests } from "@/hooks/doctor/useCareRequest"
import { AppointmentDetailDTO } from "@/types/doctor/appointment.type"
import { CareRequestTab } from "@/types/doctor/careRequest.type"
import { BookedCard, ClosedCard, ConnectedCard, PendingCard, RequestListItem } from "./RequestCard"

const TABS: CareRequestTab[] = ["pending", "connected", "closed"]
const EMPTY: Record<CareRequestTab, [string, string?]> = {
    pending: ["응답을 기다리는 진료 요청이 없습니다.", "새 요청이 오면 이 목록에 표시됩니다."],
    connected: ["연결된 진료 요청이 없습니다."],
    closed: ["최근 30일 안에 종료된 요청이 없습니다."],
}

// D4 진료 요청 확인: 환자가 앱에서 보낸 요청에 응답(가능/어려움)하고 예약을 확정한다
// 받은편지함 배치 (참고: Intercom·Front 문의함, 이 앱의 위험 알림 화면): 왼쪽 요청 목록 + 오른쪽 고른 요청 상세
// - 응답 대기는 마감이 가까운 요청부터, 고른 요청이 없으면 맨 위 요청을 연다
// - 주소: /dashboard/requests?tab=pending|connected|closed&id=요청 id (새로고침·뒤로 가기에도 유지)
// [API 없음] 실시간 갱신이 없어 새 요청은 '새로고침'을 눌러야 보인다
export default function RequestsContainer() {
    const today = useToday()
    const router = useRouter()
    const pathname = usePathname()
    const params = useSearchParams()
    const param = params.get("tab") as CareRequestTab | null
    const tab = param && TABS.includes(param) ? param : "pending"
    const pending = useCareRequests("pending")          // 탭 숫자용으로 늘 조회
    const current = useCareRequests(tab)
    // 방금 확정한 예약 (목록 응답에는 예약 일시·진료실이 없다)
    const [confirmed, setConfirmed] = useState<Record<number, AppointmentDetailDTO>>({})

    const go = (nextTab: CareRequestTab, id?: number) =>
        router.replace(`${pathname}?tab=${nextTab}${id ? `&id=${id}` : ""}`, { scroll: false })
    const rows = tab === "pending" ? current.data?.toSorted((a, b) => a.expiresAt.localeCompare(b.expiresAt)) : current.data
    const selected = rows?.find((r) => r.requestId === Number(params.get("id"))) ?? rows?.[0]

    return (
        <div className="flex flex-col gap-4">
            <PageHeader
                title="진료 요청 확인"
                description="환자가 앱에서 보낸 진료 요청에 응답하고 예약을 확정합니다."
                back={<button type="button" onClick={() => router.back()} className={adminButton("secondary", "sm", "mb-1")}>‹ 이전 화면</button>}
                action={null}
            />

            <div className="grid grid-cols-[380px_minmax(0,1fr)] items-start gap-4">
                <Card className="flex flex-col gap-3.5 rounded-r16 border border-line">
                    <div className="flex items-center justify-between gap-2">
                        <PillTabs
                            label="진료 요청 상태" value={tab} onChange={(t) => go(t)}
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

                    <div role="tabpanel" aria-label="진료 요청 목록">
                        {current.isPending && (
                            <div aria-label="불러오는 중" aria-busy="true">
                                {Array.from({ length: 4 }, (_, i) => (
                                    <div key={i} className="flex items-center gap-2.5 border-b border-line px-2.5 py-3">
                                        <Skeleton className="size-8 rounded-full" /><Skeleton className="flex-1" /><Skeleton className="h-[26px] w-14 rounded-full" />
                                    </div>
                                ))}
                            </div>
                        )}
                        {current.isError && <p role="alert" className="py-4 text-caption text-risk-high">{apiErrorMessage(current.error)}</p>}
                        {rows?.length === 0 && <EmptyState className="py-16" title={EMPTY[tab][0]} description={EMPTY[tab][1]} />}
                        {rows?.map((r) => (
                            <RequestListItem key={r.requestId} request={r} pending={tab === "pending"}
                                selected={r.requestId === selected?.requestId} onSelect={() => go(tab, r.requestId)} />
                        ))}
                    </div>
                </Card>

                <div>
                    {current.isPending && (
                        <div aria-hidden="true" className="flex h-[320px] flex-col gap-2.5 rounded-r16 border border-line bg-white p-5">
                            <Skeleton className="h-3.5 w-2/5" /><Skeleton className="w-[70%]" /><Skeleton className="w-[55%]" />
                        </div>
                    )}
                    {rows?.length === 0 && (
                        <EmptyState className="rounded-r16 border border-line bg-white px-5 py-20" title="고를 요청이 없습니다." description="왼쪽 목록에서 요청을 고르면 여기에 내용이 보입니다." />
                    )}
                    {selected && (
                        tab === "pending" ? <PendingCard key={selected.requestId} request={selected} today={today} onExpire={pending.refetch} />
                            : tab === "closed" ? <ClosedCard request={selected} />
                                : selected.requestStatus === "booked" ? <BookedCard request={selected} appointment={confirmed[selected.requestId]} />
                                    : (
                                        <ConnectedCard key={selected.requestId} request={selected} today={today}
                                            onConfirmed={(a) => setConfirmed((prev) => ({ ...prev, [selected.requestId]: a }))} />
                                    )
                    )}
                </div>
            </div>
        </div>
    )
}
