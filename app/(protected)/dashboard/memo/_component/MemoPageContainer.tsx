"use client"

import { useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { FileText, Search } from "lucide-react"
import Avatar from "@/components/doctor/Avatar"
import Card from "@/components/doctor/Card"
import EmptyState from "@/components/doctor/EmptyState"
import PageHeader from "@/components/doctor/PageHeader"
import PillTabs from "@/components/doctor/PillTabs"
import Skeleton from "@/components/doctor/Skeleton"
import { MemoCard, MemoComposer } from "@/components/doctor/MemoParts"
import { cn } from "@/lib/utils"
import { apiErrorMessage, formatMD } from "@/lib/doctor"
import { usePatients } from "@/hooks/doctor/usePatient"
import { useMemoSummary, usePatientMemos } from "@/hooks/doctor/useDoctorMemo"
import { MemoCategory } from "@/types/doctor/memo.type"

type CategoryTab = "all" | MemoCategory

// D3 메모: 왼쪽 담당 환자 → 오른쪽 그 환자의 메모
// 왼쪽 줄의 메모 수·마지막 작성일은 GET /doctor/memos/summary 1번 (환자마다 따로 부르지 않음)
export default function MemoPageContainer() {
    const router = useRouter()
    const pathname = usePathname()
    const params = useSearchParams()
    const patientId = Number(params.get("patientId")) || null
    const category = (params.get("category") ?? "all") as CategoryTab

    // 고른 환자·분류는 주소에 둔다 (새로고침·뒤로 가기에도 유지)
    const setQuery = (next: Record<string, string | null>) => {
        const q = new URLSearchParams(params)
        Object.entries(next).forEach(([k, v]) => (v ? q.set(k, v) : q.delete(k)))
        router.replace(`${pathname}?${q}`, { scroll: false })
    }

    return (
        <div className="flex flex-col gap-4">
            <PageHeader title="메모" description="환자별 진료·상담 메모를 모아 봅니다." />
            <div className="grid grid-cols-[280px_minmax(0,1fr)] items-start gap-4">
                <PatientPicker selectedId={patientId} onSelect={(id) => setQuery({ patientId: String(id), category: null })} />
                <Card className="flex flex-col gap-4 rounded-r16 border border-line">
                    {patientId
                        ? <PatientMemos patientId={patientId} category={category} onCategory={(c) => setQuery({ category: c === "all" ? null : c })} />
                        : (
                            <EmptyState
                                className="py-[120px]"
                                icon={<FileText size={28} strokeWidth={1.7} aria-hidden="true" className="mb-1 text-text-weak" />}
                                title="왼쪽에서 환자를 고르세요."
                                description="메모는 환자 단위로 저장됩니다."
                            />
                        )}
                </Card>
            </div>
        </div>
    )
}

function PatientPicker({ selectedId, onSelect }: { selectedId: number | null; onSelect: (id: number) => void }) {
    const { data: patients, isPending, isError, error } = usePatients()
    const { data: summary } = useMemoSummary()
    const [q, setQ] = useState("")
    const keyword = q.trim()
    const rows = (patients ?? []).filter((p) => !keyword || p.name?.includes(keyword))

    return (
        <Card className="flex flex-col gap-2.5 rounded-r16 border border-line p-4">
            <h2 className="text-title text-text-strong">담당 환자</h2>
            <label className="flex h-[34px] items-center gap-2 rounded-r10 border border-line-strong px-2.5 text-text-weak">
                <Search size={15} strokeWidth={1.7} aria-hidden="true" />
                <input
                    type="search" aria-label="환자 이름 검색" placeholder="환자 이름 검색" value={q} onChange={(e) => setQ(e.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-body-l text-text-strong outline-none"
                />
            </label>
            {isPending && (
                <div aria-label="불러오는 중" aria-busy="true" className="flex flex-col gap-1.5">
                    {Array.from({ length: 5 }, (_, i) => (
                        <div key={i} className="flex items-center gap-2.5 p-2">
                            <Skeleton className="size-8 rounded-full" /><Skeleton className="flex-1" />
                        </div>
                    ))}
                </div>
            )}
            {isError && <p role="alert" className="py-4 text-caption text-risk-high">{apiErrorMessage(error)}</p>}
            {patients && rows.length === 0 && <p className="py-4 text-center text-caption text-text-weak">찾는 환자가 없습니다.</p>}
            <ul className="flex flex-col gap-0.5">
                {rows.map((p) => {
                    const selected = p.id === selectedId
                    const memo = summary?.find((s) => s.patientId === p.id)
                    return (
                        <li key={p.id}>
                            <button
                                type="button" aria-pressed={selected} onClick={() => onSelect(p.id)}
                                className={cn("flex w-full items-center gap-2.5 rounded-r10 px-2 py-[9px] text-left", selected ? "bg-brand-soft" : "hover:bg-page")}
                            >
                                <Avatar name={p.name} className={cn("size-8 text-caption-s", selected && "bg-white")} />
                                <span className="min-w-0">
                                    <span className={cn("block truncate text-body-l", selected ? "font-bold text-brand-strong" : "font-semibold text-text-strong")}>
                                        {p.name}
                                    </span>
                                    <span className="block text-micro text-text-weak">
                                        {memo ? `메모 ${memo.count} · ${formatMD(memo.lastWrittenAt)}` : "메모 없음"}
                                    </span>
                                </span>
                            </button>
                        </li>
                    )
                })}
            </ul>
        </Card>
    )
}

function PatientMemos({ patientId, category, onCategory }: {
    patientId: number; category: CategoryTab; onCategory: (c: CategoryTab) => void
}) {
    const { data, isPending, isError, error } = usePatientMemos(patientId)
    const items = data?.items ?? []
    const count = (c: MemoCategory) => items.filter((m) => m.category === c).length
    const shown = category === "all" ? items : items.filter((m) => m.category === category)  // 고정 먼저 (서버 정렬)

    return (
        <>
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-title text-text-strong">{data?.patient.name ?? ""} 메모</h2>
                <PillTabs
                    label="메모 분류" value={category} onChange={onCategory}
                    options={[
                        { value: "all", label: `전체 ${items.length}` },
                        { value: "clinic", label: `진료 ${count("clinic")}` },
                        { value: "counsel", label: `상담 ${count("counsel")}` },
                    ]}
                />
            </div>
            {/* 환자를 바꾸면 입력 중인 글을 비운다 */}
            <MemoComposer key={patientId} patientId={patientId} />
            {isPending && (
                <div aria-label="불러오는 중" aria-busy="true" className="flex flex-col gap-2.5">
                    <Skeleton className="h-[84px] rounded-r12" /><Skeleton className="h-[84px] rounded-r12" />
                </div>
            )}
            {isError && <p role="alert" className="py-6 text-center text-caption text-risk-high">{apiErrorMessage(error)}</p>}
            {data && shown.length === 0 && (
                <EmptyState title="아직 메모가 없습니다." description="위 입력칸에 첫 메모를 남겨 보세요." />
            )}
            <div className="flex flex-col gap-2.5">
                {shown.map((m) => <MemoCard key={m.id} memo={m} />)}
            </div>
        </>
    )
}
