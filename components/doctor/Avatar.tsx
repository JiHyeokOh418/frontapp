import { cn } from "@/lib/utils"

// 이름 뒤 두 글자 원형 (김민준 → 민준)
export default function Avatar({ name, className }: { name: string | null; className?: string }) {
    return (
        <span
            className={cn(
                "flex size-[30px] shrink-0 items-center justify-center rounded-full bg-brand-soft text-micro font-bold text-brand-strong",
                className
            )}
        >
            {(name ?? "").slice(-2)}
        </span>
    )
}
