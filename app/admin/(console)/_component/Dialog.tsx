"use client"

import { ReactNode, useEffect, useId, useRef, useState } from "react"
import { adminButton } from "@/app/admin/_component/buttonStyles"

interface AdminDialogProps {
    title: string
    description: ReactNode
    pending: boolean
    onClose: () => void
    children?: ReactNode     // 본문 (사유 입력, 오너 목록)
    footer: ReactNode        // 확인 버튼
    error?: string | null
}

// 관리자 팝업 틀: 브라우저 <dialog> 모달 (뒤 배경 --color-dim, Esc 로 닫기, 초점 가둠)
// 부모가 열 때만 그린다 → 닫으면 입력값도 함께 사라진다
export function AdminDialog({ title, description, pending, onClose, children, footer, error }: AdminDialogProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()

    // Strict Mode 개발 모드에서는 effect 가 두 번 돌므로 이미 열려 있으면 다시 열지 않는다
    useEffect(() => {
        if (!ref.current?.open) ref.current?.showModal()
    }, [])

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onCancel={(e) => {
                e.preventDefault()          // Esc: 처리 중이 아니면 부모가 닫는다
                if (!pending) onClose()
            }}
            className="mx-auto mt-40 w-[420px] rounded-r16 bg-white p-6 text-text-strong shadow-dialog backdrop:bg-dim"
        >
            <div className="flex flex-col gap-3.5">
                <h2 id={titleId} className="text-dialog-title">{title}</h2>
                <div className="text-body-l leading-[1.6] text-text-body">{description}</div>
                {children}
                {error && <p role="alert" className="text-caption text-risk-high">{error}</p>}
                <div className="mt-1 flex justify-end gap-2">
                    <button type="button" onClick={onClose} disabled={pending} className={adminButton("secondary")}>취소</button>
                    {footer}
                </div>
            </div>
        </dialog>
    )
}

interface ConfirmDialogProps {
    title: string
    description: ReactNode
    confirmLabel: string
    tone: "primary" | "danger"
    reasonLabel?: string             // 있으면 사유 입력(필수)을 보여 준다
    pending: boolean
    error?: string | null
    onConfirm: (reason: string) => void
    onClose: () => void
}

// 확인 팝업: 승인·해제(확인만), 반려·정지(사유 필수). 사유가 비었거나 처리 중이면 확인 버튼 비활성
export function ConfirmDialog({ title, description, confirmLabel, tone, reasonLabel, pending, error, onConfirm, onClose }: ConfirmDialogProps) {
    const [reason, setReason] = useState("")
    const missingReason = reasonLabel !== undefined && reason.trim() === ""

    return (
        <AdminDialog
            title={title}
            description={description}
            pending={pending}
            error={error}
            onClose={onClose}
            footer={
                <button
                    type="button"
                    disabled={missingReason || pending}
                    onClick={() => onConfirm(reason.trim())}
                    className={adminButton(tone)}
                >
                    {pending ? "처리 중..." : confirmLabel}
                </button>
            }
        >
            {reasonLabel !== undefined && (
                <label className="flex flex-col gap-1.5 text-caption font-medium text-text-body">
                    <span>{reasonLabel} <span aria-hidden="true" className="text-risk-high">*</span></span>
                    <textarea
                        rows={4}
                        required
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder={`${reasonLabel}를 입력해 주세요`}
                        className="min-h-24 resize-y rounded-r8 border border-border-input px-3 py-2.5 text-body-l leading-normal text-text-strong outline-brand"
                    />
                </label>
            )}
        </AdminDialog>
    )
}
