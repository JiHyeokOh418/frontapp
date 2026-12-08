"use client"

import { ReactNode, useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ConfirmDialog } from "@/app/admin/(console)/_component/Dialog"
import Avatar from "@/components/doctor/Avatar"
import Card from "@/components/doctor/Card"
import EmptyState from "@/components/doctor/EmptyState"
import FormDialog from "@/components/doctor/FormDialog"
import PageHeader from "@/components/doctor/PageHeader"
import PillTabs from "@/components/doctor/PillTabs"
import Skeleton from "@/components/doctor/Skeleton"
import StatusChip, { ChipTone } from "@/components/doctor/StatusChip"
import { Button } from "@/components/ui/button"
import { apiErrorMessage, formatDotDate } from "@/lib/doctor"
import {
    useApproveHospitalVerification, useHospitalMembers, useHospitalVerification, useHospitalVerifications,
    useIsHospitalOwner, useRejectHospitalVerification
} from "@/hooks/doctor/useHospital"
import { useMyVerification } from "@/hooks/doctor/useVerification"
import { VerificationDTO, VerificationStatus } from "@/types/doctor/verification.type"

type Tab = "apply" | "members"
type Dialog = { type: "view" | "approve" | "reject"; target: VerificationDTO }

const TH = "px-3 py-2.5 text-left text-caption font-normal text-text-weak"
const TD = "px-3 py-3 text-body-s text-text-strong"
const SMALL = "h-7 rounded-r8 px-3 text-caption"
const STATUS_CHIP: Record<VerificationStatus, [ChipTone, string]> = { pending: ["wait", "대기"], approved: ["done", "승인"], rejected: ["danger", "반려"] }

function Table({ head, children }: { head: string[]; children: ReactNode }) {
    return (
        <table className="w-full border-collapse">
            <thead><tr className="border-b border-line">{head.map((h) => <th key={h} scope="col" className={TH}>{h}</th>)}</tr></thead>
            <tbody>{children}</tbody>
        </table>
    )
}

function Loading({ cols }: { cols: number }) {
    return (
        <div aria-label="불러오는 중" aria-busy="true" className="flex flex-col gap-3 py-2">
            {[0, 1, 2].map((i) => (
                <div key={i} className="flex gap-4">{Array.from({ length: cols }, (_, c) => <Skeleton key={c} className="flex-1" />)}</div>
            ))}
        </div>
    )
}

// D6 병원 관리: 우리 병원으로 들어오려는 의사 승인·반려 + 소속 의사 목록 (오너만)
// 오너가 아니면(403) 홈으로 보낸다. 서버도 403 으로 막는다
// 신청 목록: 대기 줄 먼저, 그 아래 승인·반려 줄을 처리 시각 최신순 (GET /doctor/hospital/verifications?status=)
export default function HospitalContainer() {
    const router = useRouter()
    const pathname = usePathname()
    const tab: Tab = useSearchParams().get("tab") === "members" ? "members" : "apply"
    const isOwner = useIsHospitalOwner()
    const { data: me } = useMyVerification()
    // ponytail: 상태별 3번 조회, 신청이 많아지면 status=all 백엔드 지원
    const applies = useHospitalVerifications()
    const approved = useHospitalVerifications("approved")
    const rejected = useHospitalVerifications("rejected")
    const members = useHospitalMembers()
    const approve = useApproveHospitalVerification()
    const reject = useRejectHospitalVerification()
    const [dialog, setDialog] = useState<Dialog | null>(null)

    useEffect(() => {
        if (isOwner === false) router.replace("/dashboard")
    }, [isOwner, router])
    if (!isOwner) return null

    const pendingRows = applies.data?.items ?? []
    const pastRows = [...(approved.data?.items ?? []), ...(rejected.data?.items ?? [])]
        .sort((a, b) => (b.reviewedAt ?? "").localeCompare(a.reviewedAt ?? ""))
    const applyRows = [...pendingRows, ...pastRows]
    const applyError = applies.error ?? approved.error ?? rejected.error
    const memberRows = members.data?.items ?? []
    const hospitalName = me?.verification?.hospitalName
    const open = (type: Dialog["type"], target: VerificationDTO) => { approve.reset(); reject.reset(); setDialog({ type, target }) }
    const close = () => setDialog(null)

    return (
        <div className="flex flex-col gap-4">
            <PageHeader title="병원 관리" description={`${hospitalName ?? "우리 병원"}에 들어오려는 의사를 승인합니다.`} />
            <PillTabs
                label="병원 관리" value={tab} onChange={(t) => router.replace(`${pathname}?tab=${t}`, { scroll: false })}
                options={[
                    { value: "apply", label: `승인 신청 ${applies.data?.totalCount ?? pendingRows.length}` },
                    { value: "members", label: `소속 의사 ${members.data?.totalCount ?? memberRows.length}` },
                ]}
            />

            <Card role="tabpanel" className="rounded-r16 border border-line">
                {tab === "apply" && (
                    <>
                        {applies.isPending && <Loading cols={6} />}
                        {applyError && <p role="alert" className="py-4 text-caption text-risk-high">{apiErrorMessage(applyError)}</p>}
                        {applies.data && approved.data && rejected.data && applyRows.length === 0 && (
                            <EmptyState className="py-16" title="승인을 기다리는 신청이 없습니다." description="의사가 이 병원으로 가입을 신청하면 여기에 표시됩니다." />
                        )}
                        {applyRows.length > 0 && (
                            <Table head={["신청일", "이름", "이메일", "면허번호", "진료과", "상태", "동작"]}>
                                {applyRows.map((v) => (
                                    <tr key={v.id} className="border-b border-line last:border-0">
                                        <td className={TD}>{formatDotDate(v.createdAt)}</td>
                                        <td className={`${TD} font-semibold`}>{v.userName ?? "—"}</td>
                                        <td className={TD}>{v.userEmail ?? "—"}</td>
                                        <td className={TD}>{v.licenseNumber}</td>
                                        <td className={TD}>{v.specialty ?? "—"}</td>
                                        <td className={TD}><StatusChip tone={STATUS_CHIP[v.status][0]}>{STATUS_CHIP[v.status][1]}</StatusChip></td>
                                        <td className={TD}>
                                            <div className="flex gap-1.5">
                                                {v.status === "pending" && <>
                                                    <Button size="md" className={SMALL} onClick={() => open("approve", v)}>승인</Button>
                                                    <Button size="md" variant="outline" className={`${SMALL} border-line-strong`} onClick={() => open("reject", v)}>반려</Button>
                                                </>}
                                                <Button size="md" variant="outline" className={`${SMALL} border-line-strong font-normal`} onClick={() => open("view", v)}>보기</Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </Table>
                        )}
                    </>
                )}
                {tab === "members" && (
                    <>
                        {members.isPending && <Loading cols={4} />}
                        {members.isError && <p role="alert" className="py-4 text-caption text-risk-high">{apiErrorMessage(members.error)}</p>}
                        {memberRows.length > 0 && (
                            <Table head={["이름", "진료과", "합류일", "상태"]}>
                                {memberRows.map((m) => (
                                    <tr key={m.doctorId} className="border-b border-line last:border-0">
                                        <td className={TD}>
                                            <span className="flex items-center gap-2.5">
                                                <Avatar name={m.name ?? "의사"} className="size-8 text-caption-s" />
                                                <span className="font-semibold">{m.name ?? "—"}</span>
                                                {m.isOwner && <StatusChip tone="plan">대표</StatusChip>}
                                            </span>
                                        </td>
                                        <td className={TD}>{m.specialty ?? "—"}</td>
                                        {/* joinedAt 은 서버가 KST 로 바꿔 주지 않아 날짜만 그대로 보인다 */}
                                        <td className={TD}>{m.joinedAt.slice(0, 10).replaceAll("-", ".")}</td>
                                        <td className={TD}>{m.isSuspended ? <StatusChip tone="wait">정지</StatusChip> : <StatusChip tone="done">활동 중</StatusChip>}</td>
                                    </tr>
                                ))}
                            </Table>
                        )}
                    </>
                )}
            </Card>

            {dialog?.type === "view" && (
                <ApplicantDialog target={dialog.target} onClose={close}
                    onApprove={() => open("approve", dialog.target)} onReject={() => open("reject", dialog.target)} />
            )}
            {dialog?.type === "approve" && (
                <ConfirmDialog
                    title="가입 신청을 승인할까요?" tone="primary" confirmLabel="승인"
                    description={<><b>{dialog.target.userName}</b> 님이 {hospitalName ?? "우리 병원"} 소속 의사로 등록됩니다.</>}
                    pending={approve.isPending} error={approve.error && apiErrorMessage(approve.error)}
                    onConfirm={() => approve.mutate(dialog.target.id, { onSuccess: close })} onClose={close}
                />
            )}
            {dialog?.type === "reject" && (
                <ConfirmDialog
                    title="가입 신청을 반려할까요?" tone="danger" confirmLabel="반려" reasonLabel="반려 사유"
                    description={<><b>{dialog.target.userName}</b> 님의 신청을 반려합니다. 사유는 신청자에게 보입니다.</>}
                    pending={reject.isPending} error={reject.error && apiErrorMessage(reject.error)}
                    onConfirm={(reason) => reject.mutate({ id: dialog.target.id, reason }, { onSuccess: close })} onClose={close}
                />
            )}
        </div>
    )
}

// [디자인 없음] 신청자 상세 팝업: 신청 정보 + 제출 서류(보기 주소가 있을 때만 새 창) + 승인·반려
function ApplicantDialog({ target, onClose, onApprove, onReject }: {
    target: VerificationDTO; onClose: () => void; onApprove: () => void; onReject: () => void
}) {
    // TODO: 보기 주소는 10분 뒤 만료. staleTime < 9분, refetchInterval ≈ 9분으로 미리 새로 받는 방안 (클릭 후 재조회+window.open은 팝업 차단 위험)
    const { data, isPending, isError, error } = useHospitalVerification(target.id)
    const v = data?.verification ?? target
    const rows: [string, string][] = [
        ["이름", v.userName ?? "—"], ["이메일", v.userEmail ?? "—"], ["면허번호", v.licenseNumber],
        ["진료과", v.specialty ?? "—"], ["신청일", formatDotDate(v.createdAt)],
        ...(v.status === "rejected" ? [["반려 사유", v.rejectReason ?? "—"] as [string, string]] : []),
    ]
    const docs: [string, string | null | undefined][] = [["의사 면허증", data?.licenseFileViewUrl], ["재직 증명서", data?.employmentFileViewUrl]]

    return (
        <FormDialog
            title="가입 신청 상세" description={null} pending={false} onClose={onClose}
            error={isError ? apiErrorMessage(error) : null}
            footer={v.status === "pending" && (   // 지난 신청은 보기만
                <>
                    <Button size="md" variant="outline" className="border-line-strong" onClick={onReject}>반려</Button>
                    <Button size="md" onClick={onApprove}>승인</Button>
                </>
            )}
        >
            <dl className="grid grid-cols-[72px_1fr] gap-x-2.5 gap-y-1.5 text-body-s">
                {rows.map(([label, value]) => (
                    <div key={label} className="contents"><dt className="text-text-weak">{label}</dt><dd className="text-text-strong">{value}</dd></div>
                ))}
            </dl>
            <div className="flex flex-col gap-2 rounded-r12 bg-surface-sub p-3">
                <h3 className="text-caption font-bold text-text-sub">제출 서류</h3>
                {docs.map(([label, url]) => (
                    <div key={label} className="flex items-center justify-between gap-2 text-body-s">
                        <span className="text-text-strong">{label}</span>
                        {isPending ? <Skeleton className="w-24" />
                            : url ? <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-strong hover:underline">새 창에서 보기</a>
                                : <span className="text-caption text-text-weak">서류가 아직 업로드되지 않았어요</span>}
                    </div>
                ))}
            </div>
        </FormDialog>
    )
}
