import { cn } from "@/lib/utils"

// 점수 변화: 음수 ▼(호전, 초록) / 양수 ▲(악화, 빨강) / 0 – / null 신규
export default function ScoreDelta({ value, className }: { value: number | null | undefined; className?: string }) {
    if (value === undefined) return null
    if (value === null) return <span className={cn("font-bold text-brand", className)}>신규</span>
    if (value === 0) return <span className={cn("text-text-weak", className)}>–</span>
    return (
        <span className={cn("font-bold", value < 0 ? "text-safe" : "text-risk-high", className)}>
            {value < 0 ? "▼" : "▲"}{Math.abs(value)}
        </span>
    )
}
