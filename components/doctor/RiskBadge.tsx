import { cn } from "@/lib/utils"
import { RISK_GRADE_LABEL } from "@/lib/doctor"
import { RiskGrade } from "@/types/doctor/patient.type"

const STYLE: Record<RiskGrade, { badge: string; dot: string }> = {
    high: { badge: "bg-risk-high-bg text-risk-high", dot: "bg-risk-high" },
    medium: { badge: "bg-risk-medium-bg text-risk-medium-text", dot: "bg-risk-medium" },
    low: { badge: "bg-brand-soft text-brand-strong", dot: "bg-brand" },
    none: { badge: "bg-safe-bg text-safe", dot: "bg-safe" },
}

// 위험도 뱃지 (높음·주의·관찰·안정). plain = 배경 없이 점+글자 (개요 '최근 위험 감지')
export default function RiskBadge({ grade, plain = false, className }: { grade: RiskGrade; plain?: boolean; className?: string }) {
    return (
        <span
            className={cn(
                "inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-micro font-semibold",
                plain ? STYLE[grade].badge.split(" ")[1] : cn("rounded-full px-2 py-0.5", STYLE[grade].badge),
                className
            )}
        >
            <span className={cn("size-[7px] rounded-full", STYLE[grade].dot)} />
            {RISK_GRADE_LABEL[grade]}
        </span>
    )
}
