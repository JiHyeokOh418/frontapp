"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { ExternalLink, FileText, TriangleAlert } from "lucide-react"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { adminErrorMessage, formatKstDate } from "@/lib/admin"
import { useApproveVerification, useRejectVerification, useVerificationDetail } from "@/hooks/admin/useAdminVerification"
import { useAdminHospital } from "@/hooks/admin/useAdminHospital"
import { AdminCard, BackLink, InfoItem, InfoList, PageHeader, StateMessage } from "../../../_component/AdminUI"
import { RequestTypeChip, VerificationStatusChip } from "../../../_component/AdminChips"
import { ConfirmDialog } from "../../../_component/Dialog"

const OWNER_CONFLICT = "이 병원은 이미 오너가 있어요. 승인하려면 병원 관리에서 오너를 먼저 바꿔 주세요."
const ALREADY_REVIEWED = "이미 처리된 신청이에요. 목록을 새로 확인해 주세요."
const NOT_FOUND = "신청을 찾을 수 없어요."

// 제출 서류 1칸. view URL 은 10분짜리 보기 주소, 서류가 없으면 null → '업로드되지 않았어요' 상태
// URL 이 오면 '새 창에서 보기'만 연다 (디자인의 미리보기 그림은 파일 형식이 정해지면 추가)
function DocumentBox({ label, url }: { label: string; url: string | null }) {
    return (
        <div className="flex min-w-0 flex-col gap-2.5">
            <div className="text-body-s font-bold text-text-body">{label}</div>
            <div className={
                url
                    ? "flex h-[220px] items-center justify-center rounded-r10 border border-line bg-surface-sub text-text-sub"
                    : "flex h-[220px] flex-col items-center justify-center gap-2 rounded-r10 border border-dashed border-border-input bg-surface-sub text-text-sub"
            }>
                <FileText size={24} strokeWidth={1.7} aria-hidden="true" />
                {!url && <div className="text-body-s">서류가 아직 업로드되지 않았어요</div>}
            </div>
            <div>
                {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer" className={adminButton("secondary", "sm")}>
                        <ExternalLink size={14} strokeWidth={1.7} aria-hidden="true" />새 창에서 보기
                    </a>
                ) : (
                    <button type="button" disabled className={adminButton("secondary", "sm")}>
                        <ExternalLink size={14} strokeWidth={1.7} aria-hidden="true" />새 창에서 보기
                    </button>
                )}
            </div>
        </div>
    )
}

// A5 승인 신청 상세 (디자인: VerificationDetail, _Owner, _Approve, _Reject)
// - 오너 신청인데 병원에 이미 오너가 있으면 안내 상자 + [승인] 비활성 (그래도 409 가 오면 같은 문구)
// - 승인·반려는 대기 상태일 때만. 성공하면 팝업을 닫고 관리자 쿼리 전체를 다시 조회
export default function VerificationDetailContainer() {
    const id = Number(useParams<{ verificationId: string }>().verificationId)
    // TODO: 보기 주소는 10분 뒤 만료. staleTime < 9분, refetchInterval ≈ 9분으로 미리 새로 받는 방안 (클릭 후 재조회+window.open은 팝업 차단 위험)
    const { data, isPending, isError, error } = useVerificationDetail(id)
    // 오너 이름: 상세 응답의 hospital 에는 ownerId 만 있어 병원 정보(C12)에서 읽는다
    const ownerId = data?.hospital?.ownerId
    const { data: hospitalInfo } = useAdminHospital(ownerId ? data?.hospital?.hospitalId : undefined)

    const [modal, setModal] = useState<"none" | "approve" | "reject">("none")
    const approve = useApproveVerification()
    const reject = useRejectVerification()

    const back = <BackLink href="/admin/verifications">목록으로</BackLink>
    if (isPending) return <div className="flex flex-col gap-4">{back}<StateMessage>신청을 불러오고 있어요...</StateMessage></div>
    if (isError) {
        return (
            <div className="flex flex-col gap-4">
                {back}
                <StateMessage role="alert">{adminErrorMessage(error, { 404: NOT_FOUND })}</StateMessage>
            </div>
        )
    }

    const { verification: v, hospital, history, licenseFileViewUrl, employmentFileViewUrl } = data
    const isOwner = v.requestType === "owner"
    const conflict = isOwner && !!hospital?.ownerId
    const ownerText = hospital?.ownerId
        ? `오너 있음${hospitalInfo?.ownerName ? `: ${hospitalInfo.ownerName}` : ""}`
        : "오너 없음"
    const name = v.userName ?? "이름 없음"
    const kind = isOwner ? "오너" : "의사"

    const open = (next: "approve" | "reject") => {
        approve.reset()
        reject.reset()
        setModal(next)
    }
    const close = () => setModal("none")

    return (
        <div className="flex flex-col gap-4">
            {back}
            <PageHeader
                title="승인 신청 상세"
                chips={<><VerificationStatusChip status={v.status} /><RequestTypeChip type={v.requestType} /></>}
                actions={v.status === "pending" && (
                    <>
                        <button type="button" onClick={() => open("reject")} className={adminButton("secondary", "md", "text-risk-high")}>반려</button>
                        <button
                            type="button"
                            disabled={conflict}
                            title={conflict ? OWNER_CONFLICT : undefined}
                            onClick={() => open("approve")}
                            className={adminButton("primary")}
                        >
                            승인
                        </button>
                    </>
                )}
            />

            <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] items-start gap-4">
                <div className="flex min-w-0 flex-col gap-4">
                    <AdminCard title="신청 정보">
                        <InfoList columns={2}>
                            <InfoItem label="이름">{name}</InfoItem>
                            <InfoItem label="이메일">{v.userEmail ?? "—"}</InfoItem>
                            <InfoItem label="면허 번호">{v.licenseNumber}</InfoItem>
                            <InfoItem label="진료과">{v.specialty ?? "—"}</InfoItem>
                            <InfoItem label="신청 병원">{v.hospitalName ?? "—"}</InfoItem>
                            <InfoItem label="신청일">{formatKstDate(v.createdAt)}</InfoItem>
                            {v.status === "rejected" && <InfoItem label="반려 사유">{v.rejectReason ?? "—"}</InfoItem>}
                            {v.status !== "pending" && <InfoItem label="처리일">{formatKstDate(v.reviewedAt)}</InfoItem>}
                        </InfoList>
                    </AdminCard>
                    <AdminCard title="제출 서류">
                        <div className="grid grid-cols-2 gap-4">
                            <DocumentBox label="면허 사본" url={licenseFileViewUrl} />
                            {isOwner && <DocumentBox label="재직증명서 (병원 직인)" url={employmentFileViewUrl} />}
                        </div>
                    </AdminCard>
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                    <AdminCard title="병원 정보">
                        {hospital ? (
                            <InfoList>
                                <InfoItem label="병원 이름">{hospital.name}</InfoItem>
                                <InfoItem label="주소">{hospital.address ?? "—"}</InfoItem>
                                <InfoItem label="오너">{ownerText}</InfoItem>
                            </InfoList>
                        ) : (
                            <p className="text-body-s text-text-sub">병원 정보가 없어요.</p>
                        )}
                        {conflict && v.status === "pending" && (
                            <div role="note" className="mt-3.5 flex items-start gap-2 rounded-r10 bg-risk-medium-bg p-3 text-body-s leading-[1.55] text-risk-medium-text">
                                <TriangleAlert size={16} strokeWidth={1.7} aria-hidden="true" className="mt-px shrink-0" />
                                <span>{OWNER_CONFLICT}</span>
                            </div>
                        )}
                    </AdminCard>
                    <AdminCard title="이전 신청 이력">
                        {history.length > 0 ? (
                            <ul className="-mt-2.5">
                                {history.map((h) => (
                                    <li key={h.id} className="flex items-center gap-2 border-t border-line py-2.5 text-caption text-text-body">
                                        <span className="shrink-0 text-text-sub">{formatKstDate(h.createdAt)}</span>
                                        <span className="min-w-0 truncate">{h.hospitalName ?? "—"}</span>
                                        <span className="ml-auto flex shrink-0 gap-1">
                                            <RequestTypeChip type={h.requestType} />
                                            <VerificationStatusChip status={h.status} />
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="pt-[18px] pb-1.5 text-center text-body-s text-text-sub">이전 신청이 없어요</p>
                        )}
                    </AdminCard>
                </div>
            </div>

            {modal === "approve" && (
                <ConfirmDialog
                    title="신청 승인"
                    description={`${name} 님을 ${v.hospitalName ?? "신청 병원"} ${kind}로 승인할까요?`}
                    confirmLabel="승인"
                    tone="primary"
                    pending={approve.isPending}
                    error={approve.isError ? adminErrorMessage(approve.error, {
                        404: NOT_FOUND, 409: isOwner ? OWNER_CONFLICT : ALREADY_REVIEWED,
                    }) : null}
                    onConfirm={() => approve.mutate(v.id, { onSuccess: close })}
                    onClose={close}
                />
            )}
            {modal === "reject" && (
                <ConfirmDialog
                    title="반려 사유 입력"
                    description={`${name} 님의 ${kind} 신청을 반려해요. 사유는 꼭 적어 주세요.`}
                    confirmLabel="반려하기"
                    tone="danger"
                    reasonLabel="반려 사유"
                    pending={reject.isPending}
                    error={reject.isError ? adminErrorMessage(reject.error, { 404: NOT_FOUND, 409: ALREADY_REVIEWED }) : null}
                    onConfirm={(rejectReason) => reject.mutate({ id: v.id, rejectReason }, { onSuccess: close })}
                    onClose={close}
                />
            )}
        </div>
    )
}
