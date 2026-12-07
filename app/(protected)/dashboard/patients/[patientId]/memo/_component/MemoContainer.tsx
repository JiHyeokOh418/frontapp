"use client"

import { useSearchParams } from "next/navigation"
import { MemoCard, MemoComposer } from "@/components/doctor/MemoParts"
import { usePatientId } from "@/lib/doctor"
import { usePatientMemos } from "@/hooks/doctor/useDoctorMemo"

// 메모 탭: 입력·저장 + 목록(고정 먼저) + 고정·수정·삭제. 부품은 메모 화면(D3)과 같이 쓴다
export default function MemoContainer() {
    const patientId = usePatientId()
    const focus = useSearchParams().get("focus") // 헤더 '메모 추가' → ?focus=memo 면 입력란에 포커스
    const { data } = usePatientMemos(patientId)

    return (
        <div className="flex flex-col gap-3">
            <MemoComposer patientId={patientId} autoFocus={focus === "memo"} hint="진료 기록에는 포함되지 않습니다" />
            {data?.items.map((m) => <MemoCard key={m.id} memo={m} />)}
            {data && data.items.length === 0 && <p className="text-caption text-text-weak">작성한 메모가 없습니다.</p>}
        </div>
    )
}
