"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import { Pin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/app/admin/(console)/_component/Dialog"
import { cn } from "@/lib/utils"
import { apiErrorMessage, formatDateTime, MEMO_CATEGORY_LABEL } from "@/lib/doctor"
import { useCreateMemo, useDeleteMemo, useUpdateMemo } from "@/hooks/doctor/useDoctorMemo"
import { MemoCategory, MemoDTO } from "@/types/doctor/memo.type"

// 메모 입력 상자·메모 카드: 환자 상세 '메모' 탭과 메모 화면(D3)이 함께 쓴다 (두 곳의 동작이 같다)

const MAX = 1000
const CATEGORIES: MemoCategory[] = ["clinic", "counsel"]
const TEXT_BUTTON = "text-caption text-text-sub hover:text-text-strong disabled:cursor-not-allowed disabled:opacity-50"

/** 분류 진료/상담 알약 */
function CategoryToggle({ value, onChange }: { value: MemoCategory; onChange: (v: MemoCategory) => void }) {
    return (
        <div role="radiogroup" aria-label="분류" className="flex items-center gap-1.5">
            <span className="mr-1 text-caption text-text-sub">분류</span>
            {CATEGORIES.map((c) => (
                <button
                    key={c} type="button" role="radio" aria-checked={value === c} onClick={() => onChange(c)}
                    className={cn(
                        "h-[26px] rounded-full px-3 text-caption",
                        value === c ? "bg-brand-soft font-semibold text-brand-strong" : "border border-line-strong text-text-sub"
                    )}
                >
                    {MEMO_CATEGORY_LABEL[c]}
                </button>
            ))}
        </div>
    )
}

/** 새 메모 입력: 분류 + 최대 1,000자 + 글자 수 + 저장. POST /doctor/patients/{id}/memos */
export function MemoComposer({ patientId, autoFocus = false, hint }: { patientId: number; autoFocus?: boolean; hint?: string }) {
    const inputRef = useRef<HTMLTextAreaElement>(null)
    const [category, setCategory] = useState<MemoCategory>("clinic")
    const [content, setContent] = useState("")
    const create = useCreateMemo()

    useEffect(() => {
        if (autoFocus) inputRef.current?.focus()
    }, [autoFocus])

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!content.trim()) return
        create.mutate({ patientId, body: { category, content } }, { onSuccess: () => setContent("") })
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-2.5 rounded-r12 border border-line-strong p-3">
            <CategoryToggle value={category} onChange={setCategory} />
            <textarea
                ref={inputRef} aria-label="새 메모" rows={3} maxLength={MAX} placeholder="메모를 입력하세요 (최대 1,000자)"
                value={content} onChange={(e) => setContent(e.target.value)}
                className="block w-full resize-y text-body-l text-text-strong outline-none"
            />
            <div className="flex items-center gap-2">
                <span className="text-caption text-text-weak">{content.length.toLocaleString()} / 1,000</span>
                {hint && <span className="text-micro text-text-sub">{hint}</span>}
                {create.isError && <span role="alert" className="ml-auto text-micro text-risk-high">{apiErrorMessage(create.error)}</span>}
                <Button size="md" type="submit" disabled={create.isPending || !content.trim()} className="ml-auto">
                    {create.isPending ? "저장 중..." : "저장"}
                </Button>
            </div>
        </form>
    )
}

/** 메모 카드: 분류·고정 표시·시각·내용 + 고정/고정 해제·수정·삭제 (작성자만 가능, 아니면 서버 403) */
export function MemoCard({ memo }: { memo: MemoDTO }) {
    const update = useUpdateMemo()
    const remove = useDeleteMemo()
    const [editing, setEditing] = useState<{ category: MemoCategory; content: string } | null>(null)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const pending = update.isPending || remove.isPending
    const error = update.error ?? (confirmDelete ? null : remove.error)

    const save = () => {
        if (!editing?.content.trim()) return
        update.mutate({ memoId: memo.id, body: editing }, { onSuccess: () => setEditing(null) })
    }

    return (
        <article className={cn("flex flex-col gap-2 rounded-r12 border p-3.5", memo.isPinned ? "border-pin-line bg-pin-bg" : "border-line")}>
            <div className="flex items-center gap-1.5">
                <span className={cn(
                    "rounded-r6 px-2 py-0.5 text-micro font-semibold",
                    memo.category === "clinic" ? "bg-brand-soft text-brand-strong" : "bg-tag-bg text-text-sub"
                )}>
                    {MEMO_CATEGORY_LABEL[memo.category]}
                </span>
                {memo.isPinned && (
                    <span className="flex items-center gap-0.5 rounded-r6 bg-pin-chip px-1.5 py-0.5 text-micro font-semibold text-pin-text">
                        <Pin size={11} aria-hidden="true" />고정
                    </span>
                )}
                <span className="ml-auto text-caption text-text-weak">
                    {[memo.doctorName, formatDateTime(memo.createdAt), memo.isEdited && "수정됨"].filter(Boolean).join(" · ")}
                </span>
            </div>

            {editing ? (
                <div className="flex flex-col gap-2">
                    <CategoryToggle value={editing.category} onChange={(category) => setEditing({ ...editing, category })} />
                    <textarea
                        aria-label="메모 수정" rows={3} maxLength={MAX} value={editing.content}
                        onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                        className="block w-full resize-y rounded-r8 border border-border-input bg-white p-2.5 text-body-l outline-none focus:border-brand"
                    />
                </div>
            ) : (
                <p className="text-body-l leading-[1.55] whitespace-pre-wrap text-text-strong">{memo.content}</p>
            )}

            <div className="flex items-center gap-3">
                <div className="flex gap-3">
                    {editing ? (
                        <>
                            <button type="button" className={TEXT_BUTTON} disabled={pending} onClick={() => setEditing(null)}>취소</button>
                            <button type="button" className={cn(TEXT_BUTTON, "font-semibold text-brand-strong")} disabled={pending || !editing.content.trim()} onClick={save}>
                                {update.isPending ? "저장 중..." : "저장"}
                            </button>
                        </>
                    ) : (
                        <>
                            <button type="button" className={TEXT_BUTTON} disabled={pending}
                                onClick={() => update.mutate({ memoId: memo.id, body: { isPinned: !memo.isPinned } })}>
                                {memo.isPinned ? "고정 해제" : "고정"}
                            </button>
                            <button type="button" className={TEXT_BUTTON} disabled={pending}
                                onClick={() => { update.reset(); setEditing({ category: memo.category, content: memo.content }) }}>
                                수정
                            </button>
                            <button type="button" className={cn(TEXT_BUTTON, "text-risk-high hover:text-risk-high")} disabled={pending}
                                onClick={() => { remove.reset(); setConfirmDelete(true) }}>
                                삭제
                            </button>
                        </>
                    )}
                </div>
                {error && <span role="alert" className="ml-auto text-micro text-risk-high">{apiErrorMessage(error)}</span>}
            </div>

            {confirmDelete && (
                <ConfirmDialog
                    title="메모를 삭제할까요?"
                    description="삭제한 메모는 되돌릴 수 없습니다."
                    confirmLabel="삭제"
                    tone="danger"
                    pending={remove.isPending}
                    error={remove.error ? apiErrorMessage(remove.error) : null}
                    onConfirm={() => remove.mutate(memo.id, { onSuccess: () => setConfirmDelete(false) })}
                    onClose={() => setConfirmDelete(false)}
                />
            )}
        </article>
    )
}
