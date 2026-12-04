"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { adminErrorMessage } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { useAdminHospital, useHospitalDoctors } from "@/hooks/admin/useAdminHospital"
import { AdminCard, BackLink, InfoItem, InfoList, PageHeader, StateMessage, TD, TH } from "../../../_component/AdminUI"
import { OwnerChip, SuspendChip } from "../../../_component/AdminChips"
import SuspendDialog, { SuspendTarget } from "../../../_component/SuspendDialog"
import OwnerDialog from "./OwnerDialog"

const NOT_FOUND = "병원을 찾을 수 없어요."

// A7 병원 상세 (디자인: HospitalDetail, _Owner, _DoctorSuspend)
// - 병원 정보 GET /admin/hospitals/{id} (C12), 소속 의사 GET /admin/hospitals/{id}/doctors (C13) [백엔드 병합 대기]
// - 오너 카드의 이메일은 소속 의사 목록의 isOwner 행에서 읽는다
// - 병원이 정지 상태면 [정지 해제] (디자인에는 정상 상태만 있음 → A6 해제 팝업을 같이 씀)
export default function HospitalDetailContainer() {
    const id = Number(useParams<{ hospitalId: string }>().hospitalId)
    const hospital = useAdminHospital(id)
    const doctors = useHospitalDoctors(id)
    const [target, setTarget] = useState<SuspendTarget | null>(null)
    const [ownerOpen, setOwnerOpen] = useState(false)

    const back = <BackLink href="/admin/hospitals">병원 목록</BackLink>
    if (hospital.isPending) return <div className="flex flex-col gap-4">{back}<StateMessage>병원 정보를 불러오고 있어요...</StateMessage></div>
    if (hospital.isError) {
        return (
            <div className="flex flex-col gap-4">
                {back}
                <StateMessage role="alert">{adminErrorMessage(hospital.error, { 404: NOT_FOUND })}</StateMessage>
            </div>
        )
    }

    const h = hospital.data
    const doctorRows = doctors.data?.items ?? []
    const owner = doctorRows.find((d) => d.isOwner)
    const ownerName = owner?.name ?? h.ownerName

    return (
        <div className="flex flex-col gap-4">
            {back}
            <PageHeader
                title={h.name}
                chips={<SuspendChip suspended={h.isSuspended} />}
                actions={
                    <button
                        type="button"
                        onClick={() => setTarget({ kind: "hospital", id: h.hospitalId, name: h.name, isSuspended: h.isSuspended })}
                        className={adminButton("secondary", "md", h.isSuspended ? undefined : "text-risk-high")}
                    >
                        {h.isSuspended ? "정지 해제" : "병원 정지"}
                    </button>
                }
            />

            <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] items-stretch gap-4">
                <AdminCard title="기본 정보">
                    <InfoList columns={3}>
                        <InfoItem label="병원 이름">{h.name}</InfoItem>
                        <InfoItem label="주소">{h.address ?? "—"}</InfoItem>
                        <InfoItem label="소속 의사">{h.doctorCount}명</InfoItem>
                    </InfoList>
                </AdminCard>
                <AdminCard title="오너">
                    <div className="flex items-center gap-3">
                        {h.ownerId ? (
                            <>
                                <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-brand-soft text-caption-s font-bold text-brand-strong">
                                    {(ownerName ?? "").slice(0, 1)}
                                </span>
                                <div className="mr-auto min-w-0">
                                    <div className="text-title text-text-strong">{ownerName ?? "이름 없음"}</div>
                                    {owner?.email && <div className="mt-0.5 truncate text-caption-bold font-normal text-text-sub">{owner.email}</div>}
                                </div>
                            </>
                        ) : (
                            <p className="mr-auto text-body-s text-text-sub">아직 오너가 없어요</p>
                        )}
                        <button
                            type="button"
                            disabled={!doctors.data}
                            onClick={() => setOwnerOpen(true)}
                            className={adminButton("secondary", "sm")}
                        >
                            {h.ownerId ? "오너 바꾸기" : "오너 지정"}
                        </button>
                    </div>
                </AdminCard>
            </div>

            <AdminCard
                title="소속 의사"
                action={doctors.data && <span className="text-caption text-text-sub">{doctors.data.totalCount}명</span>}
            >
                {doctors.isPending ? (
                    <StateMessage>소속 의사를 불러오고 있어요...</StateMessage>
                ) : doctors.isError ? (
                    <StateMessage role="alert">{adminErrorMessage(doctors.error, { 404: NOT_FOUND })}</StateMessage>
                ) : doctorRows.length === 0 ? (
                    <StateMessage>소속 의사가 없어요</StateMessage>
                ) : (
                    <div className="-mx-5 overflow-x-auto">
                        <table className="w-full min-w-[760px] border-collapse">
                            <thead>
                                <tr>
                                    {["이름", "이메일", "진료과", "오너", "상태", "관리"].map((c) => (
                                        <th key={c} scope="col" className={TH}>{c}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {doctorRows.map((d) => {
                                    const name = d.name ?? "이름 없음"
                                    return (
                                        <tr key={d.doctorId}>
                                            <td className={TD}><span className="text-body-m-bold text-text-strong">{name}</span></td>
                                            <td className={cn(TD, "text-text-sub")}>{d.email ?? "—"}</td>
                                            <td className={cn(TD, !d.specialty && "text-text-weak")}>{d.specialty ?? "—"}</td>
                                            <td className={cn(TD, !d.isOwner && "text-text-weak")}>{d.isOwner ? <OwnerChip /> : "—"}</td>
                                            <td className={TD}><SuspendChip suspended={d.isSuspended} /></td>
                                            <td className={cn(TD, "text-right")}>
                                                <button
                                                    type="button"
                                                    aria-label={`${name} ${d.isSuspended ? "정지 해제" : "정지"}`}
                                                    onClick={() => setTarget({ kind: "doctor", id: d.doctorId, name, isSuspended: d.isSuspended })}
                                                    className={adminButton("secondary", "sm", d.isSuspended ? undefined : "text-risk-high")}
                                                >
                                                    {d.isSuspended ? "해제" : "정지"}
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </AdminCard>

            {target && <SuspendDialog target={target} onClose={() => setTarget(null)} />}
            {ownerOpen && <OwnerDialog hospitalId={h.hospitalId} doctors={doctorRows} onClose={() => setOwnerOpen(false)} />}
        </div>
    )
}
