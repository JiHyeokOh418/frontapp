import { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// 흰 카드. outline = 상세 탭 안쪽의 테두리 카드
export default function Card({ outline = false, className, ...props }: ComponentProps<"section"> & { outline?: boolean }) {
    return (
        <section
            className={cn(
                "min-w-0 bg-white",
                outline ? "rounded-r12 border border-line p-4" : "rounded-r14 p-5",
                className
            )}
            {...props}
        />
    )
}
