"use client"

import { useState } from "react"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { adminErrorMessage } from "@/lib/admin"
import { cn } from "@/lib/utils"
import { useAssignOwner } from "@/hooks/admin/useAdminHospital"
import { HospitalDoctorDTO } from "@/types/admin/hospital.type"
import { OwnerChip, SuspendChip } from "../../../_component/AdminChips"
import { AdminDialog } from "../../../_component/Dialog"

const OWNER_ERROR = {
    400: "이 병원 소속이 아니거나 정지된 의사예요.",
    404: "병원을 찾을 수 없어요.",
    409: "다른 병원의 오너인 의사예요.",
}

// A7 오너 바꾸기: PUT /admin/hospitals/{id}/owner { doctorId }
// - 현재 오너가 먼저 골라져 있고, 다른 의사를 골라야 [바꾸기]가 켜진다
// - 정지된 의사는 고를 수 없다
export default function OwnerDialog({ hospitalId, doctors, onClose }: {
    hospitalId: number
    doctors: HospitalDoctorDTO[]
    onClose: () => void
}) {
    const currentId = doctors.find((d) => d.isOwner)?.doctorId ?? null
    const [pick, setPick] = useState<number | null>(currentId)
    const assign = useAssignOwner()

    return (
        <AdminDialog
            title="오너 바꾸기"
            description="이 병원 소속 의사 중에서 새 오너를 골라 주세요. 정지된 의사는 고를 수 없어요."
            pending={assign.isPending}
            error={assign.isError ? adminErrorMessage(assign.error, OWNER_ERROR) : null}
            onClose={onClose}
            footer={
                <button
                    type="button"
                    disabled={pick === null || pick === currentId || assign.isPending}
                    onClick={() => pick !== null && assign.mutate({ id: hospitalId, doctorId: pick }, { onSuccess: onClose })}
                    className={adminButton("primary")}
                >
                    {assign.isPending ? "처리 중..." : "바꾸기"}
                </button>
            }
        >
            {doctors.length === 0 ? (
                <p className="text-body-s text-text-sub">소속 의사가 없어요.</p>
            ) : (
                <fieldset className="flex max-h-80 flex-col gap-2 overflow-y-auto">
                    <legend className="sr-only">새 오너</legend>
                    {doctors.map((d) => (
                        <label
                            key={d.doctorId}
                            className={cn(
                                "flex items-center gap-2.5 rounded-r10 border border-line px-3 py-2.5 text-body-l",
                                d.isSuspended ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-page"
                            )}
                        >
                            <input
                                type="radio"
                                name="newOwner"
                                value={d.doctorId}
                                checked={pick === d.doctorId}
                                disabled={d.isSuspended}
                                onChange={() => setPick(d.doctorId)}
                                className="accent-brand"
                            />
                            <span className="font-bold text-text-strong">{d.name ?? "이름 없음"}</span>
                            <span className="min-w-0 truncate text-caption-bold font-normal text-text-sub">{d.email}</span>
                            <span className="ml-auto shrink-0">
                                {d.isOwner ? <OwnerChip>현재 오너</OwnerChip> : d.isSuspended && <SuspendChip suspended />}
                            </span>
                        </label>
                    ))}
                </fieldset>
            )}
        </AdminDialog>
    )
}
