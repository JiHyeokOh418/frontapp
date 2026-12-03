import { cn } from "@/lib/utils"

// 관리자 디자인 버튼: 반경 8, 굵은 글자. md = 높이 36(팝업·상세), sm = 높이 30(표 안·전체 보기)
// 비활성: 회색 바탕 + 흐린 글자 (사유가 비었을 때, 처리 중일 때)
const VARIANT = {
    primary: "border-brand bg-brand text-white hover:opacity-90",
    secondary: "border-border-input bg-white text-text-strong hover:bg-page",
    danger: "border-risk-high bg-risk-high text-white hover:opacity-90",
}
const SIZE = {
    md: "h-9 px-4 text-body-m-bold",
    sm: "h-[30px] px-3 text-caption font-bold",
}

export const adminButton = (variant: keyof typeof VARIANT, size: keyof typeof SIZE = "md", className?: string) =>
    cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-r8 border transition-opacity",
        "disabled:cursor-not-allowed disabled:border-line disabled:bg-tag-bg disabled:text-text-weak disabled:hover:opacity-100",
        VARIANT[variant],
        SIZE[size],
        className
    )
