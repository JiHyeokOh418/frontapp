import { cn } from "@/lib/utils"

// 불러오는 중 회색 막대 (크기는 className 으로). 감싸는 쪽에 aria-busy / aria-label="불러오는 중"
export default function Skeleton({ className }: { className?: string }) {
    return <span aria-hidden="true" className={cn("block h-3 animate-ios-breathe rounded-[4px] bg-tag-bg", className)} />
}
