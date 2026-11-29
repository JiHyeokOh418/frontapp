import { ReactNode } from "react"
import { cn } from "@/lib/utils"

// 대화 말풍선: assistant(AI) 왼쪽 회색 / user(환자) 오른쪽 파랑 (AI 상담 탭, 위험 감지 대화 맥락)
export default function ChatBubble({ role, children, className }: { role: "user" | "assistant"; children: ReactNode; className?: string }) {
    return (
        <div className={cn("flex", role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[70%] rounded-r10 px-3 py-2 text-caption leading-[1.5]", role === "user" ? "bg-brand-soft" : "bg-bubble", className)}>
                {children}
            </div>
        </div>
    )
}
