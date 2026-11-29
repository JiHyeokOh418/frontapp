// mock: 관리 메모 (환자 상세 '메모' 탭, 개요 '고정 메모')
import { MemoDTO } from "@/types/doctor/memo.type"

const memo = (id: number, category: MemoDTO["category"], content: string, date: string, isPinned = false): MemoDTO => ({
    id,
    patientId: 1,
    doctorId: 137,
    doctorName: "이은솔",
    category,
    content,
    isPinned,
    isEdited: false,
    createdAt: `${date}T10:00:00+09:00`,
    updatedAt: `${date}T10:00:00+09:00`,
})

export const memos: MemoDTO[] = [
    memo(1, "counsel", "보호자(모) 동반 희망. 다음 진료 시 가족 면담 고려. 수면 문제 우선.", "2026-11-12", true),
    memo(2, "counsel", "수면 위생 교육 진행. 취침·기상 시간 기록하도록 안내. 2주 후 재평가.", "2026-11-12"),
    memo(3, "clinic", "수면 관련 처방 조정 검토. 다음 진료 시 복약 반응 확인.", "2026-10-28"),
]
