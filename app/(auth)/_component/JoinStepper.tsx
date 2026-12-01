import { Fragment } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

const STEPS = ["소셜 계정 연결", "의사 정보·면허 제출", "승인 대기"]

// 회원가입 단계 표시 (D-02 ~ D-04). 지난 단계는 체크, 현재 단계는 굵게
export default function JoinStepper({ step }: { step: 1 | 2 | 3 }) {
    return (
        <ol className="flex items-center gap-3" aria-label="회원가입 단계">
            {STEPS.map((label, index) => {
                const number = index + 1
                const done = number < step
                const active = number === step
                return (
                    <Fragment key={label}>
                        {index > 0 && (
                            <li aria-hidden="true" className={cn("h-px w-10", number <= step ? "bg-brand" : "bg-line-strong")} />
                        )}
                        <li aria-current={active ? "step" : undefined} className="flex items-center gap-2">
                            <span
                                className={cn(
                                    "flex size-5 items-center justify-center rounded-full text-micro font-semibold",
                                    done || active ? "bg-brand text-white" : "bg-tag-bg text-text-weak"
                                )}
                            >
                                {done ? <Check size={12} strokeWidth={3} aria-label="완료" /> : number}
                            </span>
                            <span
                                className={cn(
                                    "text-label",
                                    active ? "font-bold text-text-strong" : done ? "font-normal text-text-sub" : "font-normal text-text-weak"
                                )}
                            >
                                {label}
                            </span>
                        </li>
                    </Fragment>
                )
            })}
        </ol>
    )
}
