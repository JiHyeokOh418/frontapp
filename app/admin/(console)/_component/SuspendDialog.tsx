"use client"

import { adminErrorMessage } from "@/lib/admin"
import { useResumeDoctor, useResumeHospital, useSuspendDoctor, useSuspendHospital } from "@/hooks/admin/useAdminHospital"
import { ConfirmDialog } from "./Dialog"

export interface SuspendTarget {
    kind: "hospital" | "doctor"
    id: number              // hospitalId 또는 doctorId(의사 회원 id)
    name: string
    isSuspended: boolean    // true 면 해제 팝업, false 면 정지 팝업
}

const NOT_FOUND = { hospital: "병원을 찾을 수 없어요.", doctor: "의사를 찾을 수 없어요." }

// 병원·의사 정지(사유 필수) / 해제(확인만) 팝업 (A6 목록, A7 상세 공용)
// 성공하면 닫고 관리자 쿼리를 다시 조회 (훅에서)
export default function SuspendDialog({ target, onClose }: { target: SuspendTarget; onClose: () => void }) {
    const suspendHospital = useSuspendHospital()
    const resumeHospital = useResumeHospital()
    const suspendDoctor = useSuspendDoctor()
    const resumeDoctor = useResumeDoctor()

    const { kind, id, name, isSuspended } = target
    const subject = kind === "hospital" ? `${name}을(를)` : `${name} 님을`
    const done = { onSuccess: onClose }

    if (isSuspended) {
        const mutation = kind === "hospital" ? resumeHospital : resumeDoctor
        return (
            <ConfirmDialog
                title="정지 해제"
                description={kind === "hospital" ? `${name} 정지를 해제할까요?` : `${name} 님 정지를 해제할까요?`}
                confirmLabel="해제"
                tone="primary"
                pending={mutation.isPending}
                error={mutation.isError ? adminErrorMessage(mutation.error, { 404: NOT_FOUND[kind], 409: "정지 중이 아니에요." }) : null}
                onConfirm={() => mutation.mutate(id, done)}
                onClose={onClose}
            />
        )
    }

    const pending = kind === "hospital" ? suspendHospital.isPending : suspendDoctor.isPending
    const error = kind === "hospital" ? suspendHospital.error : suspendDoctor.error
    return (
        <ConfirmDialog
            title={kind === "hospital" ? "병원 정지" : "의사 정지"}
            description={`${subject} 정지할까요? 정지 사유는 기록에 남아요.`}
            confirmLabel="정지하기"
            tone="danger"
            reasonLabel="정지 사유"
            pending={pending}
            error={error ? adminErrorMessage(error, { 404: NOT_FOUND[kind], 409: "이미 정지 중이에요." }) : null}
            onConfirm={(reason) => kind === "hospital"
                ? suspendHospital.mutate({ id, reason }, done)
                : suspendDoctor.mutate({ doctorId: id, reason }, done)}
            onClose={onClose}
        />
    )
}
