"use client"

import { useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { CircleCheck, Search } from "lucide-react"
import Card from "@/components/doctor/Card"
import EmptyState from "@/components/doctor/EmptyState"
import PageHeader from "@/components/doctor/PageHeader"
import PillTabs from "@/components/doctor/PillTabs"
import RiskBadge from "@/components/doctor/RiskBadge"
import Skeleton from "@/components/doctor/Skeleton"
import { FilterSelect } from "@/app/admin/(console)/_component/ListControls"
import { Button } from "@/components/ui/button"
import { USE_MOCK } from "@/api/client"
import { cn } from "@/lib/utils"
import {
    apiErrorMessage, formatRelative, MOCK_TODAY, RISK_GRADE_LABEL, RISK_ORIGIN_LABEL, RISK_STATUS_LABEL, useToday
} from "@/lib/doctor"
import { useReviewRiskEvent, useRiskEvents } from "@/hooks/doctor/useRisk"
import { RiskLevel } from "@/types/doctor/patient.type"
import { RiskEventDTO, RiskOrigin, RiskStatus } from "@/types/doctor/risk.type"
import RiskDetailPanel from "./RiskDetailPanel"

type StatusTab = "open" | "on_hold" | "reviewed" | "all"
const TABS: StatusTab[] = ["open", "on_hold", "reviewed", "all"]
const PAGE_SIZE = 10
const HOUR = 3600 * 1000
const LEVEL_ORDER: Record<RiskLevel, number> = { high: 0, medium: 1, low: 2 }
const SUB_CHIP = "rounded-r6 border border-line-strong px-2 py-0.5 text-micro text-text-sub"

// D2 위험 알림: 담당 환자 전체의 위험 감지를 한곳에서 보고 처리한다
// [API 없음] 요약 숫자·검색·위험도/출처 필터·페이지 API가 없어 받은 목록으로 화면에서 계산한다
// [API 없음] 실시간 갱신 없음 (화면을 열 때·처리한 뒤에 다시 조회)
export default function RiskListContainer() {
    const today = useToday()
    const router = useRouter()
    const pathname = usePathname()
    const params = useSearchParams()
    const [now] = useState(() => (USE_MOCK ? Date.parse(`${MOCK_TODAY}T10:00:00+09:00`) : Date.now()))

    const tabParam = params.get("status") as StatusTab | null
    const tab = tabParam && TABS.includes(tabParam) ? tabParam : "open"
    const level = (params.get("level") ?? "") as RiskLevel | ""
    const origin = (params.get("origin") ?? "") as RiskOrigin | ""
    const q = params.get("q") ?? ""
    const page = Math.max(1, Number(params.get("page")) || 1)
    const eventId = Number(params.get("eventId")) || undefined

    // 필터·고른 줄은 주소에 둔다. 필터를 바꾸면 1쪽으로
    const setQuery = (next: Record<string, string | null>, keepPage = false) => {
        const query = new URLSearchParams(params)
        if (!keepPage) query.delete("page")
        Object.entries(next).forEach(([k, v]) => (v ? query.set(k, v) : query.delete(k)))
        router.replace(`${pathname}?${query}`, { scroll: false })
    }

    // ponytail: 목록 API가 상태 1개씩만 받아 4번 부른다 (건수·'전체' 탭용). 상태 여러 개·건수 API가 생기면 한 번으로 줄인다
    const queries: Record<RiskStatus, ReturnType<typeof useRiskEvents>> = {
        open: useRiskEvents("open"),
        on_hold: useRiskEvents("on_hold"),
        reviewed: useRiskEvents("reviewed"),
        escalated: useRiskEvents("escalated"),
    }
    const used = tab === "all" ? Object.values(queries) : [queries[tab]]
    const isPending = used.some((x) => x.isPending)
    const error = used.find((x) => x.isError)?.error
    const open = queries.open.data ?? []

    const rows = used
        .flatMap((x) => x.data ?? [])
        .filter((e) => (!level || e.level === level) && (!origin || e.origin === origin) && (!q.trim() || e.patient.name?.includes(q.trim())))
        .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || b.createdAt.localeCompare(a.createdAt))  // 서버 정렬과 같게
    const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
    const shown = rows.slice((Math.min(page, pageCount) - 1) * PAGE_SIZE, Math.min(page, pageCount) * PAGE_SIZE)

    const dueSoon = open.filter((e) => e.dueAt && Date.parse(e.dueAt) - now <= 24 * HOUR)
    const count = (lv: RiskLevel) => open.filter((e) => e.level === lv).length
    const summary: [string, number, string][] = [
        ["미확인", open.length, `높음 ${count("high")} · 주의 ${count("medium")}`],
        ["오늘 감지", open.filter((e) => e.createdAt.startsWith(today)).length, "미확인 중 오늘 00시 이후"],
        ["24시간 안에 확인 필요", dueSoon.length, "미확인 중 확인 기한 기준"],
    ]

    return (
        <div className="flex flex-col gap-4">
            <PageHeader title="위험 알림" description="담당 환자 전체의 위험 감지를 한곳에서 보고 처리합니다." />

            <div className="grid grid-cols-3 gap-4">
                {summary.map(([label, value, hint]) => (
                    <Card key={label} className="flex flex-col gap-1.5 rounded-r16 border border-line px-5 py-[18px]">
                        <span className="text-caption text-text-sub">{label}</span>
                        {queries.open.isPending
                            ? <Skeleton className="h-[30px] w-14 rounded-r6" />
                            : <span className="text-display text-text-strong">{value}<span className="ml-0.5 text-body-l font-medium text-text-sub">건</span></span>}
                        <span className="text-caption text-text-weak">{hint}</span>
                    </Card>
                ))}
            </div>

            <div className={cn("grid items-start gap-4", eventId ? "grid-cols-[minmax(0,1fr)_440px]" : "grid-cols-1")}>
                <Card className="flex flex-col gap-3.5 rounded-r16 border border-line">
                    <PillTabs
                        label="처리 상태" value={tab} onChange={(t) => setQuery({ status: t === "open" ? null : t })}
                        options={[
                            { value: "open", label: `미확인 ${open.length}` },
                            { value: "on_hold", label: `보류 ${queries.on_hold.data?.length ?? 0}` },
                            { value: "reviewed", label: "확인함" },
                            { value: "all", label: "전체" },
                        ]}
                    />
                    <div className="flex gap-2">
                        <label className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-r8 border border-border-input px-2.5 text-text-weak">
                            <Search size={15} strokeWidth={1.7} aria-hidden="true" />
                            <input
                                type="search" aria-label="환자 이름 검색" placeholder="환자 이름 검색" value={q}
                                onChange={(e) => setQuery({ q: e.target.value || null })}
                                className="min-w-0 flex-1 bg-transparent text-body-l text-text-strong outline-none"
                            />
                        </label>
                        <FilterSelect
                            label="위험도" value={level} onChange={(v) => setQuery({ level: v || null })}
                            options={[{ value: "", label: "전체" }, ...(["high", "medium", "low"] as const).map((v) => ({ value: v, label: RISK_GRADE_LABEL[v] }))]}
                        />
                        <FilterSelect
                            label="출처" value={origin} onChange={(v) => setQuery({ origin: v || null })}
                            options={[{ value: "", label: "전체" }, ...(Object.keys(RISK_ORIGIN_LABEL) as RiskOrigin[]).map((v) => ({ value: v, label: RISK_ORIGIN_LABEL[v] }))]}
                        />
                    </div>

                    {isPending && (
                        <div aria-label="불러오는 중" aria-busy="true">
                            {Array.from({ length: 4 }, (_, i) => (
                                <div key={i} className="flex items-center gap-2.5 border-b border-line py-3.5">
                                    <Skeleton className="h-[18px] w-11 rounded-full" /><Skeleton className="w-12" /><Skeleton className="flex-1" />
                                    <Skeleton className="h-[26px] w-12 rounded-r8" />
                                </div>
                            ))}
                        </div>
                    )}
                    {error && <p role="alert" className="py-4 text-caption text-risk-high">{apiErrorMessage(error)}</p>}
                    {!isPending && !error && rows.length === 0 && (
                        tab === "open" && !level && !origin && !q ? (
                            <EmptyState
                                className="py-16"
                                icon={<CircleCheck size={28} strokeWidth={1.8} aria-hidden="true" className="mb-0.5 text-logo-accent" />}
                                title="확인할 위험 감지 알림이 없습니다."
                                description="보류·확인함 탭에서 지난 알림을 볼 수 있습니다."
                            />
                        ) : <EmptyState className="py-16" title="조건에 맞는 알림이 없습니다." />
                    )}

                    <ul>
                        {shown.map((e) => (
                            <RiskRow key={e.id} event={e} today={today} now={now} selected={e.id === eventId} showStatus={tab === "all"}
                                onSelect={() => setQuery({ eventId: String(e.id) }, true)} />
                        ))}
                    </ul>

                    {rows.length > 0 && (
                        <nav aria-label="페이지" className="flex justify-center gap-1 pt-1">
                            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                                <button key={n} type="button" aria-current={n === page ? "page" : undefined}
                                    onClick={() => setQuery({ page: n === 1 ? null : String(n) }, true)}
                                    className={cn("size-7 rounded-r8 text-caption", n === page ? "bg-brand-soft font-bold text-brand-strong" : "text-text-sub hover:bg-page")}>
                                    {n}
                                </button>
                            ))}
                        </nav>
                    )}
                </Card>

                {eventId && <RiskDetailPanel key={eventId} eventId={eventId} onClose={() => setQuery({ eventId: null }, true)} />}
            </div>
        </div>
    )
}

// 목록 줄: 위험 뱃지 + 이름 + 근거 + 출처 칩 + 추가 칩 + 시각 + '확인' (홈 '위험 감지 알림' 줄과 같은 부품·순서)
function RiskRow({ event, today, now, selected, showStatus, onSelect }: {
    event: RiskEventDTO; today: string; now: number; selected: boolean; showStatus: boolean; onSelect: () => void
}) {
    const review = useReviewRiskEvent()
    const hoursLeft = event.dueAt ? Math.floor((Date.parse(event.dueAt) - now) / HOUR) : null
    const reviewable = event.status === "open" || event.status === "on_hold"

    return (
        <li className={cn("flex items-center gap-2.5 border-b border-line py-[13px]", selected && "-mx-3 rounded-r10 border-transparent bg-brand-soft px-3")}>
            <button type="button" onClick={onSelect} aria-pressed={selected} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <RiskBadge grade={event.level} />
                <span className="shrink-0 text-body-m-bold text-text-strong">{event.patient.name}</span>
                <span className="min-w-0 flex-1 truncate text-body-s text-text-body">{event.evidence}</span>
                <span className="shrink-0 rounded-r6 bg-tag-bg px-2 py-0.5 text-micro text-text-sub">{RISK_ORIGIN_LABEL[event.origin]}</span>
                {event.isRepeated && <span className={SUB_CHIP}>반복</span>}
                {event.isUncertain && <span className={SUB_CHIP}>판단 불확실</span>}
                {reviewable && hoursLeft !== null && (
                    <span className={SUB_CHIP}>{hoursLeft >= 0 ? `확인 기한 ${hoursLeft}시간 남음` : "확인 기한 지남"}</span>
                )}
                {showStatus && <span className={SUB_CHIP}>{RISK_STATUS_LABEL[event.status]}</span>}
                <span className="shrink-0 text-caption text-text-weak">{formatRelative(event.createdAt, today)}</span>
            </button>
            {reviewable && (
                <Button size="md" variant="outline" disabled={review.isPending} onClick={() => review.mutate(event.id)}
                    className="h-7 rounded-r8 border-line-strong px-3 text-caption font-normal">
                    확인
                </Button>
            )}
            {review.isError && <span role="alert" className="text-micro text-risk-high">{apiErrorMessage(review.error)}</span>}
        </li>
    )
}
