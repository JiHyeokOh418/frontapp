import { ReactNode } from "react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** 모든 의사 화면 오른쪽 위 주 버튼 → 진료 요청 확인(D4) */
export function RequestCheckLink() {
    return <Link href="/dashboard/requests" className={cn(buttonVariants({ size: "md" }))}>+ 진료 요청 확인</Link>
}

// 의사 화면 머리: (뒤로 링크) + 제목 + 설명 + 오른쪽 버튼 (기본: 진료 요청 확인)
export default function PageHeader({ title, description, back, action = <RequestCheckLink /> }: {
    title: string; description?: ReactNode; back?: ReactNode; action?: ReactNode | null
}) {
    return (
        <header className="flex items-start justify-between gap-3">
            <div className="min-w-0">
                {back}
                <h1 className={back ? "mt-1 text-heading-1 text-text-strong" : "text-heading-1 text-text-strong"}>{title}</h1>
                {description && <p className="mt-1 text-caption text-text-weak">{description}</p>}
            </div>
            {action}
        </header>
    )
}
