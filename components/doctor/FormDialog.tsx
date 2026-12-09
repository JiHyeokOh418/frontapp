"use client"

import { ComponentProps, ReactNode, useEffect } from "react"
import { AdminDialog } from "@/app/admin/(console)/_component/Dialog"
import { cn } from "@/lib/utils"

// 의사 웹 팝업 틀: 관리자 팝업(AdminDialog, <dialog> 모달·Esc 닫기·--color-dim 배경)을 그대로 쓰고
// 바깥(배경) 클릭 닫기와 '입력 중이면 확인'만 더한다. 관리자 부품은 고치지 않는다
export default function FormDialog({ dirty = false, onClose, pending, ...props }: ComponentProps<typeof AdminDialog> & { dirty?: boolean }) {
    const close = () => {
        if (pending) return
        if (dirty && !window.confirm("입력한 내용이 사라집니다. 닫을까요?")) return
        onClose()
    }

    // 배경 클릭: <dialog> 상자 밖을 누르면 닫는다 (상자 안 여백 클릭은 무시)
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            const dialog = e.target as HTMLElement
            if (dialog.tagName !== "DIALOG") return
            const r = dialog.getBoundingClientRect()
            if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
        }
        document.addEventListener("click", onClick)
        return () => document.removeEventListener("click", onClick)
    })

    return <AdminDialog {...props} pending={pending} onClose={close} />
}

/** 팝업 입력칸 공통 모양 (D4 예약 확정 폼과 같은 높이 34·반경 10) */
export const FIELD = "h-[34px] w-full rounded-r10 border border-line-strong bg-white px-2.5 text-body-l text-text-strong outline-none focus:border-brand disabled:bg-surface-sub"

export function Field({ label, children, required }: { label: string; children: ReactNode; required?: boolean }) {
    return (
        <label className="flex flex-col gap-1 text-caption text-text-sub">
            <span>{label}{required && <span aria-hidden="true" className="text-risk-high"> *</span>}</span>
            {children}
        </label>
    )
}

/** 알약 하나 고르기 (종류·연락 방법) */
export function Segment<T extends string>({ label, value, options, onChange }: {
    label: string; value: T; options: Record<T, string>; onChange: (v: T) => void
}) {
    return (
        <div role="radiogroup" aria-label={label} className="flex h-[34px] gap-1 rounded-r10 bg-page p-[3px]">
            {(Object.keys(options) as T[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={value === k} onClick={() => onChange(k)}
                    className={cn("flex-1 rounded-r8 text-body-l", value === k ? "bg-white font-semibold text-text-strong shadow-xs" : "text-text-sub")}>
                    {options[k]}
                </button>
            ))}
        </div>
    )
}

// 30분 단위 09:00~18:00 (12-09 결정 E5) ponytail: 진료 시간 API가 생기면 그 값으로
const SLOTS = Array.from({ length: 19 }, (_, i) => `${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`)

/** 시각 고르기. 목록에 없는 기존 값(예: 11:15)은 맨 앞에 넣어 그대로 보인다 */
export function TimeSelect({ value, onChange, placeholder, label }: {
    value: string; onChange: (v: string) => void; placeholder: string; label: string
}) {
    const options = value && !SLOTS.includes(value) ? [value, ...SLOTS] : SLOTS
    return (
        <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className={FIELD}>
            <option value="">{placeholder}</option>
            {options.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
    )
}
