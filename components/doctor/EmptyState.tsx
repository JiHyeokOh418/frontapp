import { ReactNode } from "react"
import { cn } from "@/lib/utils"

// 빈 상태: (아이콘) + 제목 + 보조 문구 (+ 버튼)
export default function EmptyState({ icon, title, description, children, className }: {
    icon?: ReactNode; title: string; description?: string; children?: ReactNode; className?: string
}) {
    return (
        <div className={cn("flex flex-col items-center gap-1.5 py-12 text-center", className)}>
            {icon}
            <p className="text-body-l font-semibold text-text-strong">{title}</p>
            {description && <p className="text-caption text-text-weak">{description}</p>}
            {children}
        </div>
    )
}
