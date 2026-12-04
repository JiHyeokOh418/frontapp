import { ComponentProps, ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import Card from "@/components/doctor/Card"
import { cn } from "@/lib/utils"

// 관리자 화면 공통 조각 (디자인 '마인드브릿지 관리자 웹'의 반복 모양)

/** 페이지 제목 + 설명 + 칩(상세) + 오른쪽 버튼 */
export function PageHeader({ title, description, chips, actions }: {
    title: string; description?: ReactNode; chips?: ReactNode; actions?: ReactNode
}) {
    return (
        <div className="flex items-start gap-2.5 pt-1">
            <div className="mr-auto">
                <div className="flex items-center gap-2">
                    <h1 className="text-heading-1 text-text-strong">{title}</h1>
                    {chips}
                </div>
                {description && <div className="mt-1 text-caption-bold font-normal text-text-sub">{description}</div>}
            </div>
            {actions && <div className="flex gap-2">{actions}</div>}
        </div>
    )
}

/** 상세 위 '← 목록으로' 링크 */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link href={href} className="inline-flex items-center gap-1.5 self-start text-body-s font-medium text-text-sub hover:text-text-strong">
            <ArrowLeft size={15} strokeWidth={1.7} aria-hidden="true" />
            {children}
        </Link>
    )
}

/** 테두리 있는 흰 카드 (의사 웹 Card + 테두리). title 이 있으면 제목 줄 */
export function AdminCard({ title, action, className, children, ...props }: Omit<ComponentProps<"section">, "title"> & {
    title?: ReactNode; action?: ReactNode
}) {
    return (
        <Card className={cn("border border-line", className)} {...props}>
            {title && (
                <div className="mb-3.5 flex items-center gap-2">
                    <h2 className="mr-auto text-title text-text-strong">{title}</h2>
                    {action}
                </div>
            )}
            {children}
        </Card>
    )
}

/** 정보 목록 (dt 회색 12px / dd 13px). columns = 한 줄 칸 수 */
const INFO_COLUMNS = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" }

export function InfoList({ columns = 1, children }: { columns?: 1 | 2 | 3; children: ReactNode }) {
    return <dl className={cn("grid gap-x-5 gap-y-4", INFO_COLUMNS[columns])}>{children}</dl>
}

export function InfoItem({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="min-w-0">
            <dt className="mb-1 text-caption text-text-sub">{label}</dt>
            <dd className="text-body-l font-medium wrap-anywhere text-text-strong">{children}</dd>
        </div>
    )
}

/** 표 머리칸·칸 (높이 34 / 46) */
export const TH = "h-[34px] whitespace-nowrap bg-surface-sub px-2.5 text-left text-caption-s font-medium text-text-sub"
export const TD = "h-[46px] whitespace-nowrap border-t border-line px-2.5 text-caption text-text-body"

/** 조회 중·실패 문구 (카드 안) */
export function StateMessage({ children, role }: { children: ReactNode; role?: "alert" }) {
    return <p role={role} className="py-10 text-center text-body-s text-text-sub">{children}</p>
}
