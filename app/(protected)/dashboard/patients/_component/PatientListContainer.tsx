"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ChevronDown, Search } from "lucide-react"
import Avatar from "@/components/doctor/Avatar"
import Card from "@/components/doctor/Card"
import RiskBadge from "@/components/doctor/RiskBadge"
import { RequestCheckLink } from "@/components/doctor/PageHeader"
import ScoreDelta from "@/components/doctor/ScoreDelta"
import StatusChip, { ChipTone } from "@/components/doctor/StatusChip"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ageOf, formatMD, formatMDTime, GENDER_LABEL, RISK_GRADE_LABEL, riskGrade, useToday } from "@/lib/doctor"
import { usePatients } from "@/hooks/doctor/usePatient"
import { CareStatus, RiskGrade } from "@/types/doctor/patient.type"

const PAGE_SIZE = 10
const GRADES: RiskGrade[] = ["high", "medium", "low", "none"]
const CARE_STATUS: Record<CareStatus, { label: string; tone: ChipTone }> = {
    active: { label: "진료 중", tone: "done" },
    first_scheduled: { label: "초진 예정", tone: "plan" },
}

// 표 열 폭: 디자인을 1280에서 렌더링한 실측 비율 (합 100%)
const COLUMNS = [
    ["환자", "w-[13.2%]"], ["차트번호", "w-[9.2%]"], ["위험도", "w-[8.6%]"], ["PHQ-9 (최근)", "w-[11%]"],
    ["미확인 알림", "w-[9.6%]"], ["최근 진료", "w-[8.3%]"], ["다음 예약", "w-[10.8%]"], ["AI 상담(7일)", "w-[10.1%]"],
    ["상태", "w-[10.1%]"], ["", "w-[9.1%]"],
] as const

const TD = "h-[46px] border-t border-line px-2.5 text-caption whitespace-nowrap"

// 필터 선택 상자 (디자인: '진료 상태 전체 ˅')
function FilterSelect({ label, value, onChange, options }: {
    label: string; value: string; onChange: (v: string) => void; options: [string, string][]
}) {
    return (
        <label className="relative flex h-8 items-center gap-1.5 rounded-r8 border border-border-input bg-white pr-7 pl-2.5 text-caption">
            <span className="text-text-weak">{label}</span>
            <select value={value} onChange={(e) => onChange(e.target.value)} className="appearance-none bg-transparent font-semibold outline-none">
                {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
            </select>
            <ChevronDown size={14} strokeWidth={1.7} aria-hidden="true" className="pointer-events-none absolute right-2.5" />
        </label>
    )
}

// F-02 환자 목록: GET /doctor/patients?tab=&date=&q=
// 위험도 칩·진료 상태·페이지 나누기는 API에 없어 받은 목록을 화면에서 거른다 (디자인 기준)
export default function PatientListContainer() {
    const router = useRouter()
    const today = useToday()
    const q = useSearchParams().get("q") ?? ""
    const [grade, setGrade] = useState<RiskGrade | "all">("all")
    const [careStatus, setCareStatus] = useState<CareStatus | "all">("all")
    const [page, setPage] = useState(1)

    const { data: patients = [], isLoading } = usePatients({ q: q || undefined })

    const byStatus = patients.filter((p) => careStatus === "all" || p.careStatus === careStatus)
    const filtered = byStatus.filter((p) => grade === "all" || riskGrade(p.riskLevel) === grade)
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const current = Math.min(page, totalPages)
    const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

    const onSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const next = String(new FormData(e.currentTarget).get("q") ?? "").trim()
        setPage(1)
        router.replace(next ? `/dashboard/patients?q=${encodeURIComponent(next)}` : "/dashboard/patients")
    }

    const chip = (key: RiskGrade | "all", label: string, count: number) => (
        <button
            key={key}
            type="button"
            aria-pressed={grade === key}
            onClick={() => { setGrade(key); setPage(1) }}
            className={cn(
                "h-[30px] rounded-full border px-3.5 text-body-s font-bold",
                grade === key ? "border-text-strong bg-text-strong text-white" : "border-border-input bg-white text-text-strong"
            )}
        >
            {label}<span className="ml-1 font-medium">{count}</span>
        </button>
    )

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2.5 pt-1">
                <div className="mr-auto">
                    <h1 className="text-heading-1">환자 목록</h1>
                    <p className="mt-1 text-caption-bold font-normal text-text-sub">담당 환자 {patients.length}명</p>
                </div>
                {/* 엑셀 내보내기: API 없음 → 준비 중 */}
                <Button size="md" variant="outline" disabled title="준비 중" className="border-border-input disabled:opacity-100">엑셀 내보내기</Button>
                <RequestCheckLink />
            </div>

            <div className="flex gap-2">
                {chip("all", "전체", byStatus.length)}
                {GRADES.map((g) => chip(g, RISK_GRADE_LABEL[g], byStatus.filter((p) => riskGrade(p.riskLevel) === g).length))}
            </div>

            <Card>
                <div className="mb-3.5 flex items-center gap-2">
                    <form onSubmit={onSearch} role="search" className="w-[200px]">
                        <label className="flex h-8 items-center gap-2 rounded-r8 border border-border-input px-2.5 text-text-sub">
                            <Search size={15} strokeWidth={1.7} aria-hidden="true" />
                            <input key={q} name="q" type="search" defaultValue={q} aria-label="이름, 차트번호 검색" placeholder="이름, 차트번호"
                                className="min-w-0 flex-1 bg-transparent text-caption text-text-strong outline-none" />
                        </label>
                    </form>
                    <FilterSelect
                        label="진료 상태" value={careStatus}
                        onChange={(v) => { setCareStatus(v as CareStatus | "all"); setPage(1) }}
                        options={[["all", "전체"], ...Object.entries(CARE_STATUS).map(([k, v]) => [k, v.label] as [string, string])]}
                    />
                    {/* 구분: 값 목록이 정해지지 않음 → '전체'만 */}
                    <FilterSelect label="구분" value="all" onChange={() => {}} options={[["all", "전체"]]} />
                    {/* 정렬: 서버 정렬(위험도 → 최근 알림 시각, 임의결정 D-01) 그대로 */}
                    <span className="ml-auto">
                        <FilterSelect label="정렬" value="risk" onChange={() => {}} options={[["risk", "위험도 높은 순"]]} />
                    </span>
                </div>

                <div className="-mx-5">
                    <table className="w-full table-fixed border-collapse">
                        <thead>
                            <tr>
                                {COLUMNS.map(([label, width], i) => (
                                    <th key={i} scope="col" className={cn("h-[34px] bg-surface-sub px-2.5 text-left text-caption-s font-medium whitespace-nowrap text-text-sub", width)}>
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((p) => {
                                const age = ageOf(p.birthDate, today)
                                const status = CARE_STATUS[p.careStatus]
                                return (
                                    // 행 어디를 눌러도 상세로 (12-09). 키보드·새 탭은 [상세] 링크가 맡는다
                                    <tr
                                        key={p.id}
                                        onClick={(e) => {
                                            // 행 안 링크·버튼 클릭, 드래그로 글자 선택한 경우는 무시
                                            if ((e.target as HTMLElement).closest("a, button") || window.getSelection()?.toString()) return
                                            router.push(`/dashboard/patients/${p.id}`)
                                        }}
                                        className="cursor-pointer hover:bg-surface-sub"
                                    >
                                        <td className={TD}>
                                            <div className="flex items-center gap-2.5">
                                                <Avatar name={p.name} />
                                                <div className="min-w-0">
                                                    <div className="truncate text-body-m-bold">{p.name}</div>
                                                    <div className="text-micro text-text-weak">
                                                        {[p.gender && GENDER_LABEL[p.gender], age !== null && `${age}세`].filter(Boolean).join(" · ")}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className={cn(TD, "text-caption-s text-text-sub")}>{p.chartNo ?? "—"}</td>
                                        <td className={TD}><RiskBadge grade={riskGrade(p.riskLevel)} /></td>
                                        <td className={TD}>
                                            {p.latestPhq9 != null ? <><b>{p.latestPhq9}점</b> <ScoreDelta value={p.phq9Change} className="text-caption-s" /></> : "—"}
                                        </td>
                                        <td className={cn(TD, p.openRiskCount ? "font-bold text-risk-high" : "text-text-weak")}>
                                            {p.openRiskCount ? `${p.openRiskCount}건` : "—"}
                                        </td>
                                        <td className={TD}>{p.lastVisitAt ? formatMD(p.lastVisitAt) : "—"}</td>
                                        <td className={TD}>{p.nextAppointmentAt ? formatMDTime(p.nextAppointmentAt) : "—"}</td>
                                        <td className={TD}>{`${p.chatCount7d}회`}</td>
                                        <td className={TD}><StatusChip tone={status.tone} className="text-micro">{status.label}</StatusChip></td>
                                        <td className={cn(TD, "text-right")}>
                                            <Link href={`/dashboard/patients/${p.id}`}
                                                className={cn(buttonVariants({ variant: "outline" }), "h-[30px] rounded-r8 border-border-input px-3 text-caption font-bold")}>
                                                상세
                                            </Link>
                                        </td>
                                    </tr>
                                )
                            })}
                            {!isLoading && rows.length === 0 && (
                                <tr><td colSpan={COLUMNS.length} className={cn(TD, "text-center text-text-weak")}>조건에 맞는 환자가 없습니다.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2.5">
                    <span className="text-caption-bold font-normal text-text-sub">{filtered.length}명 중 {rows.length}명 표시</span>
                    <nav aria-label="페이지" className="flex gap-1.5">
                        <PageButton label="이전" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</PageButton>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                            <PageButton key={n} label={String(n)} active={n === current} onClick={() => setPage(n)}>{n}</PageButton>
                        ))}
                        <PageButton label="다음" disabled={current === totalPages} onClick={() => setPage(current + 1)}>›</PageButton>
                    </nav>
                </div>
            </Card>
        </div>
    )
}

function PageButton({ children, label, active = false, disabled = false, onClick }: {
    children: React.ReactNode; label: string; active?: boolean; disabled?: boolean; onClick: () => void
}) {
    return (
        <button
            type="button" aria-label={label} aria-current={active ? "page" : undefined} disabled={disabled} onClick={onClick}
            className={cn(
                "size-[30px] rounded-r6 border text-caption font-bold disabled:cursor-not-allowed",
                active ? "border-brand bg-brand text-white" : "border-border-input bg-white text-text-strong"
            )}
        >
            {children}
        </button>
    )
}
