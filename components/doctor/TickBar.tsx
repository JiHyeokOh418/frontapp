import { cn } from "@/lib/utils"

// 메인 요약 카드의 눈금 막대: total 칸 중 part/whole 비율만큼 색칠
export default function TickBar({ part, whole, colorClass, ticks = 40 }: { part: number; whole: number; colorClass: string; ticks?: number }) {
    const filled = whole > 0 ? Math.round((part / whole) * ticks) : 0
    return (
        <div className="flex h-[26px] gap-0.5" role="img" aria-label={`${whole} 중 ${part}`}>
            {Array.from({ length: ticks }, (_, i) => (
                <span key={i} className={cn("flex-1 rounded-[1px]", i < filled ? colorClass : "bg-bar-empty")} />
            ))}
        </div>
    )
}
