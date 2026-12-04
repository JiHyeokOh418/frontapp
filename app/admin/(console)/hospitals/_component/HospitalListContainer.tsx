"use client"

import { useCallback, useState } from "react"
import Link from "next/link"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { adminErrorMessage } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { useHospitals } from "@/hooks/admin/useAdminHospital"
import { AdminCard, PageHeader, StateMessage, TD, TH } from "../../_component/AdminUI"
import { SuspendChip } from "../../_component/AdminChips"
import { FilterSelect, SearchBox } from "../../_component/ListControls"
import SuspendDialog, { SuspendTarget } from "../../_component/SuspendDialog"

/** 한 페이지 줄 수 (디자인 '24곳 중 1–8 표시') */
const LIMIT = 8

type StatusFilter = "all" | "active" | "suspended"
const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "전체" },
    { value: "active", label: "정상" },
    { value: "suspended", label: "정지" },
]
const SUSPENDED_QUERY: Record<StatusFilter, boolean | undefined> = { all: undefined, active: false, suspended: true }

const PAGE_BUTTON = "size-[30px] rounded-r6 border text-caption font-bold disabled:cursor-not-allowed disabled:opacity-40"

// A6 병원 관리 목록 (GET /admin/hospitals, 병원 이름순, 페이지 8줄)
// - 검색·상태를 바꾸면 첫 페이지로. '등록된 병원 N곳' = 지금 조건의 totalCount
// - 정지(사유 필수)·해제 팝업은 A7 과 같이 쓴다
export default function HospitalListContainer() {
    const [q, setQ] = useState("")
    const [status, setStatus] = useState<StatusFilter>("all")
    const [page, setPage] = useState(0)
    const [target, setTarget] = useState<SuspendTarget | null>(null)

    const { data, isPending, isError, error } = useHospitals({
        q: q || undefined, suspended: SUSPENDED_QUERY[status], offset: page * LIMIT, limit: LIMIT,
    })
    const rows = data?.items ?? []
    const total = data?.totalCount ?? 0
    const totalPages = data?.totalPages ?? 0
    // 정지·해제로 상태 필터 결과가 줄어 지금 페이지가 비면 마지막 페이지로 (렌더 중 보정: React 권장 방식)
    if (data && page > 0 && page > totalPages - 1) setPage(Math.max(totalPages - 1, 0))

    const search = useCallback((next: string) => {
        setQ(next)
        setPage(0)
    }, [])
    const changeStatus = (next: StatusFilter) => {
        setStatus(next)
        setPage(0)
    }

    return (
        <div className="flex flex-col gap-4">
            <PageHeader
                title="병원 관리"
                description={data && `등록된 병원 ${total}곳`}
                actions={
                    <div className="flex items-center gap-2">
                        <SearchBox onSearch={search} />
                        <FilterSelect label="상태" value={status} options={STATUS_OPTIONS} onChange={changeStatus} />
                    </div>
                }
            />

            <AdminCard>
                {isPending ? (
                    <StateMessage>병원 목록을 불러오고 있어요...</StateMessage>
                ) : isError ? (
                    <StateMessage role="alert">{adminErrorMessage(error)}</StateMessage>
                ) : rows.length === 0 ? (
                    <StateMessage>{q || status !== "all" ? "조건에 맞는 병원이 없어요" : "등록된 병원이 없어요"}</StateMessage>
                ) : (
                    <>
                        <div className="-mx-5 overflow-x-auto">
                            <table className="w-full min-w-[900px] border-collapse">
                                <thead>
                                    <tr>
                                        {["병원 이름", "주소", "오너", "소속 의사", "상태", "관리"].map((c) => (
                                            <th key={c} scope="col" className={TH}>{c}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((h) => (
                                        <tr key={h.hospitalId}>
                                            <td className={TD}>
                                                <Link href={`/admin/hospitals/${h.hospitalId}`} className="text-body-m-bold text-text-strong hover:underline">{h.name}</Link>
                                            </td>
                                            <td className={cn(TD, "text-text-sub")}>{h.address ?? "—"}</td>
                                            <td className={TD}>{h.ownerName ?? "없음"}</td>
                                            <td className={TD}>{h.doctorCount}명</td>
                                            <td className={TD}><SuspendChip suspended={h.isSuspended} /></td>
                                            <td className={cn(TD, "text-right")}>
                                                <button
                                                    type="button"
                                                    aria-label={`${h.name} ${h.isSuspended ? "정지 해제" : "정지"}`}
                                                    onClick={() => setTarget({ kind: "hospital", id: h.hospitalId, name: h.name, isSuspended: h.isSuspended })}
                                                    className={adminButton("secondary", "sm", h.isSuspended ? undefined : "text-risk-high")}
                                                >
                                                    {h.isSuspended ? "해제" : "정지"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-3.5 flex items-center justify-between">
                            <span className="text-caption-bold font-normal text-text-sub">
                                {total}곳 중 {page * LIMIT + 1}–{page * LIMIT + rows.length} 표시
                            </span>
                            <nav aria-label="페이지" className="flex gap-1.5">
                                <button type="button" aria-label="이전" disabled={page === 0} onClick={() => setPage(page - 1)}
                                    className={cn(PAGE_BUTTON, "border-border-input bg-white text-text-strong")}>‹</button>
                                {/* ponytail: 페이지 번호를 모두 그린다. 병원이 수백 곳이 되면 앞뒤 몇 개만 보이게 */}
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        aria-label={`${i + 1}페이지`}
                                        aria-current={i === page ? "page" : undefined}
                                        onClick={() => setPage(i)}
                                        className={cn(PAGE_BUTTON, i === page ? "border-brand bg-brand text-white" : "border-border-input bg-white text-text-strong")}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button type="button" aria-label="다음" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}
                                    className={cn(PAGE_BUTTON, "border-border-input bg-white text-text-strong")}>›</button>
                            </nav>
                        </div>
                    </>
                )}
            </AdminCard>

            {target && <SuspendDialog target={target} onClose={() => setTarget(null)} />}
        </div>
    )
}
