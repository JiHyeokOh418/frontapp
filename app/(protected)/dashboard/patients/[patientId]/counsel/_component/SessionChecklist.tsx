"use client"

import Card from "@/components/doctor/Card"
import TagChip from "@/components/doctor/TagChip"
import { checklistAnswerText, SKIP_REASON_LABEL } from "@/lib/doctor"
import { useChatChecklist } from "@/hooks/doctor/useChat"
import { ChatChecklistItemDTO } from "@/types/doctor/chat.type"

// 답변 칸: 답함 = 답 / 건너뜀 = 사유 / 아직 = 필수는 '답변 없음', 선택은 '언급 없음' (선택 항목은 환자가 말했을 때만 기록된다)
function Answer({ item }: { item: ChatChecklistItemDTO }) {
    if (item.status === "done") return <b className="text-caption-bold text-text-strong">{checklistAnswerText(item) ?? "—"}</b>
    if (item.status === "skipped") {
        return (
            <span className="text-caption text-text-sub">
                <TagChip className="mr-1.5">건너뜀</TagChip>
                {SKIP_REASON_LABEL[item.skipReason ?? ""] ?? "사유 없음"}
            </span>
        )
    }
    return <span className="text-caption text-text-weak">{item.required ? "답변 없음" : "언급 없음"}</span>
}

// 상담 세션 체크리스트: 항목별 답변과 건너뛴 사유. 체크리스트가 없는 세션은 카드를 그리지 않는다
export default function SessionChecklist({ sessionId }: { sessionId: number }) {
    const { data: items, isError } = useChatChecklist(sessionId)
    if (isError) return <p role="alert" className="text-caption text-text-weak">체크리스트를 불러오지 못했습니다.</p>
    if (!items?.length) return null

    const required = items.filter((item) => item.required)

    return (
        <Card outline>
            <div className="mb-1 flex items-baseline justify-between gap-2">
                <h3 className="text-title">체크리스트</h3>
                {required.length > 0 && (
                    <span className="text-micro text-text-sub">필수 {required.filter((item) => item.status === "done").length} / {required.length} 답변</span>
                )}
            </div>
            <dl>
                {items.map((item) => (
                    <div key={item.id} className="grid grid-cols-[2fr_3fr] items-baseline gap-3 border-b border-line py-2 last:border-b-0">
                        <dt className="text-caption">
                            {item.label}
                            {item.required && <TagChip brand className="ml-1.5">필수</TagChip>}
                        </dt>
                        <dd className="min-w-0 break-words text-right">
                            <Answer item={item} />
                        </dd>
                    </div>
                ))}
            </dl>
        </Card>
    )
}
