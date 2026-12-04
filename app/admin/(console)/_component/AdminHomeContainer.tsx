"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { adminErrorMessage, formatKstDate, useAdminToday } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { useVerifications } from "@/hooks/admin/useAdminVerification"
import { useHospitals } from "@/hooks/admin/useAdminHospital"
import { AdminCard, PageHeader, StateMessage } from "./AdminUI"
import VerificationTable from "./VerificationTable"

/** 최근 대기 신청 줄 수 */
const RECENT = 5

function SummaryCard({ label, dot, value, unit, href, linkLabel }: {
    label: string; dot: string; value: number | undefined; unit: string; href: string; linkLabel: string
}) {
    return (
        <section className="flex flex-col gap-2.5 rounded-r14 border border-line bg-white px-5 py-[18px]">
            <div className="flex items-center gap-1.5 text-caption font-medium text-text-sub">
                <span aria-hidden className={cn("size-[7px] rounded-full", dot)} />
                {label}
            </div>
            <div className="text-display-l text-text-strong">
                {value ?? "—"}
                <span className="ml-[3px] text-title font-medium text-text-sub">{unit}</span>
            </div>
            <Link href={href} className="mt-0.5 inline-flex items-center gap-0.5 self-start text-caption font-bold text-brand-strong hover:underline">
                {linkLabel}<ChevronRight aria-hidden className="size-3.5" />
            </Link>
        </section>
    )
}

// A3 관리자 홈: 요약 카드 3개 + 최근 대기 신청 5건(최신순)
// - 대기 신청은 한 번만 받아 유형별로 센다 (사이드바 배지와 같은 쿼리라 캐시를 같이 씀)
// - 정지된 병원 수는 limit 1 조회의 totalCount
export default function AdminHomeContainer() {
    const today = useAdminToday()
    const pending = useVerifications({ status: "pending" })
    const suspended = useHospitals({ suspended: true, limit: 1 })

    const rows = pending.data ?? []
    const count = (type: "doctor" | "owner") => pending.data && rows.filter((v) => v.requestType === type).length
    const recent = [...rows].reverse().slice(0, RECENT) // 백엔드는 오래된 순

    return (
        <div className="flex flex-col gap-4">
            <PageHeader title="홈" description={`${formatKstDate(today)} 기준`} />

            <div className="grid grid-cols-3 gap-4">
                <SummaryCard label="승인 대기 의사 신청" dot="bg-risk-medium" value={count("doctor")} unit="건"
                    href="/admin/verifications" linkLabel="대기 목록 보기" />
                <SummaryCard label="승인 대기 오너 신청" dot="bg-brand" value={count("owner")} unit="건"
                    href="/admin/verifications" linkLabel="대기 목록 보기" />
                <SummaryCard label="정지된 병원" dot="bg-risk-high" value={suspended.data?.totalCount} unit="곳"
                    href="/admin/hospitals" linkLabel="병원 관리 보기" />
            </div>

            <AdminCard
                title="최근 대기 신청"
                action={<Link href="/admin/verifications" className={adminButton("secondary", "sm")}>전체 보기</Link>}
            >
                {pending.isPending ? (
                    <StateMessage>대기 신청을 불러오고 있어요...</StateMessage>
                ) : pending.isError ? (
                    <StateMessage role="alert">{adminErrorMessage(pending.error)}</StateMessage>
                ) : recent.length === 0 ? (
                    <StateMessage>대기 중인 신청이 없어요</StateMessage>
                ) : (
                    <VerificationTable rows={recent} />
                )}
            </AdminCard>
        </div>
    )
}
