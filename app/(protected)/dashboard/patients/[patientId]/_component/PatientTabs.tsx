"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { usePatientId } from "@/lib/doctor"
import { usePatientRiskEvents } from "@/hooks/doctor/useRisk"

const TABS = [
    ["개요", ""], ["AI 상담", "/counsel"], ["마음 일기", "/diary"], ["감정 그래프", "/mind"], ["설문 결과", "/survey"],
    ["위험 감지", "/risk"], ["예약 일정", "/reservation"], ["메모", "/memo"],
] as const

// 환자 상세 탭. '위험 감지' 숫자 = 최근 30일 확인 대기(open) 건수
export default function PatientTabs() {
    const patientId = usePatientId()
    const pathname = usePathname()
    const { data: risks = [] } = usePatientRiskEvents(patientId)
    const openCount = risks.filter((r) => r.status === "open").length
    const base = `/dashboard/patients/${patientId}`

    return (
        <nav aria-label="환자 상세 탭" className="flex border-b border-line-strong">
            {TABS.map(([label, path]) => {
                // 하위 주소(AI 상담 > 전체 대화)도 같은 탭으로 표시. 개요("")는 정확히 같을 때만
                const active = path ? pathname.startsWith(base + path) : pathname === base
                return (
                    <Link
                        key={label}
                        href={base + path}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "-mb-px inline-flex h-[38px] items-center border-b-2 px-3 text-body-s whitespace-nowrap",
                            active ? "border-brand font-bold text-brand-strong" : "border-transparent font-medium text-text-body"
                        )}
                    >
                        {label}
                        {path === "/risk" && openCount > 0 && (
                            <span className="ml-[5px] inline-flex h-3.5 w-4 items-center justify-center rounded-full bg-risk-high text-tiny font-bold text-white">
                                {openCount}
                            </span>
                        )}
                    </Link>
                )
            })}
        </nav>
    )
}
