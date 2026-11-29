import { ReactNode } from "react"
import { cn } from "@/lib/utils"

// 태그 칩 (#수면, AI 상담, 자가검사 …). brand = 개요 'AI 상담 요약' 태그
export default function TagChip({ children, brand = false, className }: { children: ReactNode; brand?: boolean; className?: string }) {
    return (
        <span
            className={cn(
                "inline-block shrink-0 whitespace-nowrap rounded-r3 px-1.5 py-px text-tiny",
                brand ? "rounded-[5px] bg-brand-soft px-2 py-0.5 text-micro font-semibold text-brand-strong" : "bg-tag-bg text-text-sub",
                className
            )}
        >
            {children}
        </span>
    )
}
