"use client"

import { useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Inbox } from "lucide-react"
import { adminErrorMessage, VERIFICATION_STATUS_LABEL } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { useVerifications } from "@/hooks/admin/useAdminVerification"
import { VerificationStatus } from "@/types/doctor/verification.type"
import { VerificationRequestType } from "@/types/admin/verification.type"
import { AdminCard, PageHeader, StateMessage } from "../../_component/AdminUI"
import { FilterSelect, SearchBox } from "../../_component/ListControls"
import VerificationTable from "../../_component/VerificationTable"

const TABS: VerificationStatus[] = ["pending", "approved", "rejected"]

const TYPE_OPTIONS: { value: VerificationRequestType | "all"; label: string }[] = [
    { value: "all", label: "전체" },
    { value: "doctor", label: "일반 의사" },
    { value: "owner", label: "오너" },
]

const EMPTY_TITLE: Record<VerificationStatus, string> = {
    pending: "대기 중인 신청이 없어요",
    approved: "승인한 신청이 없어요",
    rejected: "반려한 신청이 없어요",
}

// A4 승인 신청 목록 (탭은 주소 ?status=pending|approved|rejected)
// - 탭 숫자: 세 상태를 같은 조건(유형·검색어)으로 따로 조회한 배열 길이. 현재 탭 표도 같은 조회를 쓴다
// - 서버는 오래된 신청부터 준다 → 디자인처럼 최신 신청부터 보여 준다
// ponytail: 백엔드가 배열 전체를 주므로(페이지 없음) 줄을 모두 그린다. 수백 건이 되면 백엔드 페이지 추가 필요
export default function VerificationListContainer() {
    const router = useRouter()
    const pathname = usePathname()
    const statusParam = useSearchParams().get("status")
    const tab: VerificationStatus = TABS.find((s) => s === statusParam) ?? "pending"

    const [type, setType] = useState<VerificationRequestType | "all">("all")
    const [q, setQ] = useState("")
    const filter = { requestType: type === "all" ? undefined : type, q: q || undefined }

    const lists = {
        pending: useVerifications({ status: "pending", ...filter }),
        approved: useVerifications({ status: "approved", ...filter }),
        rejected: useVerifications({ status: "rejected", ...filter }),
    }
    const current = lists[tab]
    const rows = [...(current.data ?? [])].reverse()
    const filtered = type !== "all" || q !== ""

    return (
        <div className="flex flex-col gap-4">
            <PageHeader title="승인 신청" description="의사 계정 승인과 병원 오너 승인 신청을 확인해요" />

            <div className="flex items-center gap-2">
                <div role="tablist" aria-label="신청 상태" className="flex gap-2">
                    {TABS.map((s) => {
                        const selected = s === tab
                        return (
                            <button
                                key={s}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                onClick={() => router.replace(`${pathname}?status=${s}`, { scroll: false })}
                                className={cn(
                                    "h-[30px] rounded-full border px-3.5 text-body-s font-bold",
                                    selected ? "border-text-strong bg-text-strong text-white" : "border-border-input bg-white text-text-strong hover:bg-page"
                                )}
                            >
                                {VERIFICATION_STATUS_LABEL[s]}
                                <span className="ml-1 font-medium">{lists[s].data?.length ?? "–"}</span>
                            </button>
                        )
                    })}
                </div>
                <div className="ml-auto flex items-center gap-2">
                    <FilterSelect label="신청 유형" value={type} options={TYPE_OPTIONS} onChange={setType} />
                    <SearchBox onSearch={setQ} />
                </div>
            </div>

            <AdminCard className="pt-4" role="tabpanel" aria-label={`${VERIFICATION_STATUS_LABEL[tab]} 신청`}>
                <div className="mb-3 text-caption text-text-sub">
                    총 <b className="text-text-strong">{current.data?.length ?? 0}</b>건
                </div>
                {current.isPending ? (
                    <StateMessage>신청 목록을 불러오고 있어요...</StateMessage>
                ) : current.isError ? (
                    <StateMessage role="alert">{adminErrorMessage(current.error)}</StateMessage>
                ) : rows.length === 0 ? (
                    <div className="flex flex-col items-center gap-2.5 py-[72px] text-text-sub">
                        <span className="flex size-12 items-center justify-center rounded-full bg-tag-bg">
                            <Inbox size={22} strokeWidth={1.7} aria-hidden="true" />
                        </span>
                        <p className="text-title text-text-strong">{filtered ? "조건에 맞는 신청이 없어요" : EMPTY_TITLE[tab]}</p>
                        {tab === "pending" && !filtered && <p className="text-caption">새 신청이 들어오면 여기에 보여요.</p>}
                    </div>
                ) : (
                    <VerificationTable rows={rows} showRejectReason={tab === "rejected"} />
                )}
            </AdminCard>
        </div>
    )
}
