"use client"

import { useState } from "react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { apiErrorMessage, errorStatus, formatDateTime, formatKoreanDate, usePatientId } from "@/lib/doctor"
import { useDiaries } from "@/hooks/doctor/useDiary"

// 마음 일기 탭: 최신 날짜순 일기 카드 (10개씩)
const PAGE_SIZE = 10

export default function DiaryContainer() {
    const patientId = usePatientId()
    const [page, setPage] = useState(0)
    const { data, error } = useDiaries(patientId, { offset: page * PAGE_SIZE, limit: PAGE_SIZE })
    const diaries = data?.items ?? []
    const totalPages = data?.totalPages ?? 1

    // 담당 환자 화면이라 403 은 '의료진 제공' 동의가 없다는 뜻
    if (error) {
        return (
            <p role="alert" className="text-caption text-text-weak">
                {errorStatus(error) === "403"
                    ? "환자가 마음 일기 의료진 제공에 동의하지 않아 일기를 볼 수 없습니다."
                    : apiErrorMessage(error)}
            </p>
        )
    }
    if (data && diaries.length === 0) return <p className="text-caption text-text-weak">작성한 마음 일기가 없습니다.</p>

    return (
        <div className="flex flex-col gap-3">
            <div className="text-caption-s text-text-sub">마음 일기 · 전체 {data?.totalCount ?? 0}개</div>
            {diaries.map((d) => (
                <article key={d.diaryId} className="rounded-r10 border border-line bg-white p-4">
                    <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-caption font-bold text-text-strong">{formatKoreanDate(d.diaryDate)}</h3>
                        <span className="text-micro text-text-weak">
                            {d.updatedAt ? `${formatDateTime(d.updatedAt)} 수정` : `${formatDateTime(d.createdAt)} 작성`}
                        </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-caption leading-[1.6]">{d.content}</p>
                </article>
            ))}
            {/* 지난 일기로 넘기기: GET .../diaries?offset= (10개씩, 최신순) */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between text-caption-s text-text-sub">
                    <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className={cn(buttonVariants({ variant: "outline", size: "md" }), "border-border-input")}>‹ 최근</button>
                    <span>{page + 1} / {totalPages}</span>
                    <button type="button" disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)} className={cn(buttonVariants({ variant: "outline", size: "md" }), "border-border-input")}>지난 일기 ›</button>
                </div>
            )}
        </div>
    )
}
