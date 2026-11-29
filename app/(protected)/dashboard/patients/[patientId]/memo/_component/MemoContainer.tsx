"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import Card from "@/components/doctor/Card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { formatMD, MEMO_CATEGORY_LABEL, usePatientId } from "@/lib/doctor"
import { useCreateMemo, usePatientMemos } from "@/hooks/doctor/useDoctorMemo"

const CHIP = "mr-1 rounded-[4px] px-[7px] py-px text-micro-s font-semibold"

// 메모 탭: 입력·저장(POST) + 목록(고정 먼저). 수정·고정·삭제는 디자인에 버튼이 없어 훅만 있음
// 분류 선택란이 디자인에 없어 저장할 때 counsel(상담)로 보낸다 [가정]
export default function MemoContainer() {
    const patientId = usePatientId()
    const focus = useSearchParams().get("focus")
    const inputRef = useRef<HTMLTextAreaElement>(null)
    const [content, setContent] = useState("")
    const { data } = usePatientMemos(patientId)
    const create = useCreateMemo()

    // 헤더 '메모 추가' → ?focus=memo 로 들어오면 입력란에 포커스
    useEffect(() => {
        if (focus === "memo") inputRef.current?.focus()
    }, [focus])

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!content.trim()) return
        create.mutate({ patientId, body: { category: "counsel", content } }, { onSuccess: () => setContent("") })
    }

    return (
        <div>
            <Card outline>
                <form onSubmit={onSubmit}>
                    <label htmlFor="memo-input" className="sr-only">메모 입력</label>
                    <textarea
                        id="memo-input" ref={inputRef} rows={4} maxLength={1000} placeholder="메모를 입력하세요"
                        value={content} onChange={(e) => setContent(e.target.value)}
                        className="block w-full resize-y rounded-r8 border border-border-input p-3 text-body-s outline-none focus:border-brand"
                    />
                    <div className="mt-2 flex items-center justify-between">
                        <span className="text-micro text-text-sub">진료 기록에는 포함되지 않습니다</span>
                        {create.isError && <span className="ml-auto mr-2 text-micro text-risk-high">{create.error.message}</span>}
                        <Button size="md" type="submit" disabled={create.isPending}>저장</Button>
                    </div>
                </form>
            </Card>

            <div className="mt-3 flex flex-col gap-3">
                {data?.items.map((m) => (
                    <Card outline key={m.id} className={cn(m.isPinned && "border-pin-line bg-pin-bg")}>
                        <div className="mb-1.5">
                            {m.isPinned && <span className={cn(CHIP, "bg-pin-chip text-pin-text")}>고정</span>}
                            <span className={cn(CHIP, "bg-tag-bg text-text-sub")}>{MEMO_CATEGORY_LABEL[m.category]}</span>
                        </div>
                        <p className="text-body-s leading-[1.6] whitespace-pre-wrap">{m.content}</p>
                        <div className="mt-1.5 text-micro-s text-text-sub">
                            {m.doctorName} · {formatMD(m.createdAt)}{m.isEdited && " · 수정됨"}
                        </div>
                    </Card>
                ))}
                {data && data.items.length === 0 && <p className="text-caption text-text-weak">작성한 메모가 없습니다.</p>}
            </div>
        </div>
    )
}
