import { cn } from "@/lib/utils"

// 가로 막대 (분포, 척도 점수). ratio 0~1
export default function ProgressBar({ ratio, colorClass, className }: { ratio: number; colorClass: string; className?: string }) {
    return (
        <span className={cn("flex h-2 flex-1 overflow-hidden rounded-full bg-tag-bg", className)}>
            <span className={cn("rounded-full", colorClass)} style={{ width: `${Math.min(1, Math.max(0, ratio)) * 100}%` }} />
        </span>
    )
}
