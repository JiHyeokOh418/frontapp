// 관리 메모 (D-20 ~ D-23)
import { mockResponse, USE_MOCK } from "@/api/client"
import { doctorRequest } from "./request"
import { MOCK_TODAY } from "@/lib/doctor"
import { memos } from "@/mocks/doctor/memo.mock"
import { patients } from "@/mocks/doctor/patient.mock"
import { MemoCreateDTO, MemoDTO, MemoListDTO, MemoSummaryDTO, MemoUpdateDTO } from "@/types/doctor/memo.type"

// 메모 목록: GET /doctor/patients/{patientId}/memos
export const getPatientMemosApi = async (patientId: number): Promise<MemoListDTO> => {
    if (USE_MOCK) {
        const items = memos
            .filter((m) => m.patientId === patientId)
            .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.createdAt.localeCompare(a.createdAt))
        return mockResponse({
            patient: { id: patientId, name: patients.find((p) => p.id === patientId)?.name ?? null },
            totalCount: items.length,
            pinnedCount: items.filter((m) => m.isPinned).length,
            items,
        })
    }
    return doctorRequest<MemoListDTO>(`/patients/${patientId}/memos`)
}

// 환자별 메모 수·마지막 작성일 (메모 왼쪽 목록): GET /doctor/memos/summary
export const getMemoSummaryApi = async (): Promise<MemoSummaryDTO[]> => {
    if (USE_MOCK) {
        return mockResponse([...new Set(memos.map((m) => m.patientId))].map((patientId) => {
            const mine = memos.filter((m) => m.patientId === patientId)
            return { patientId, count: mine.length, lastWrittenAt: mine.map((m) => m.createdAt).sort().at(-1)! }
        }))
    }
    return doctorRequest<MemoSummaryDTO[]>("/memos/summary")
}

const mockNow = () => `${MOCK_TODAY}T${new Date().toTimeString().slice(0, 5)}:00+09:00`

// 메모 추가: POST /doctor/patients/{patientId}/memos
export const createMemoApi = async (patientId: number, body: MemoCreateDTO): Promise<MemoDTO> => {
    if (USE_MOCK) {
        const now = mockNow()
        const created: MemoDTO = {
            id: Date.now(), patientId, doctorId: 137, doctorName: "이은솔", category: body.category,
            content: body.content.trim(), isPinned: body.isPinned ?? false, isEdited: false, createdAt: now, updatedAt: now,
        }
        memos.push(created)
        return mockResponse(created)
    }
    return doctorRequest<MemoDTO>(`/patients/${patientId}/memos`, { method: "POST", body })
}

// 메모 수정·고정: PUT /doctor/memos/{memoId}
export const updateMemoApi = async (memoId: number, body: MemoUpdateDTO): Promise<MemoDTO> => {
    if (USE_MOCK) {
        const target = memos.find((m) => m.id === memoId)
        if (!target) throw new Error("메모를 찾을 수 없습니다.")
        Object.assign(target, body, { updatedAt: mockNow(), isEdited: target.isEdited || body.content !== undefined })
        return mockResponse(target)
    }
    return doctorRequest<MemoDTO>(`/memos/${memoId}`, { method: "PUT", body })
}

// 메모 삭제: DELETE /doctor/memos/{memoId}
export const deleteMemoApi = async (memoId: number): Promise<null> => {
    if (USE_MOCK) {
        const index = memos.findIndex((m) => m.id === memoId)
        if (index >= 0) memos.splice(index, 1)
        return mockResponse(null)
    }
    return doctorRequest<null>(`/memos/${memoId}`, { method: "DELETE" })
}
