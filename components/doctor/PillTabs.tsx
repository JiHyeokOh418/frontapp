"use client"

import { cn } from "@/lib/utils"

// 알약 탭 (선택 = 검정 바탕). 환자 목록의 필터 칩과 같은 모양
export default function PillTabs<T extends string>({ label, value, options, onChange, className }: {
    label: string
    value: T
    options: { value: T; label: string }[]
    onChange: (value: T) => void
    className?: string
}) {
    return (
        <div role="tablist" aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="tab"
                    aria-selected={o.value === value}
                    onClick={() => onChange(o.value)}
                    className={cn(
                        "h-[30px] rounded-full px-3.5 text-caption",
                        o.value === value ? "bg-text-strong font-semibold text-white" : "border border-line-strong bg-white text-text-body"
                    )}
                >
                    {o.label}
                </button>
            ))}
        </div>
    )
}
