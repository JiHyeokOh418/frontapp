// 의사 웹 - 관리 메모 (doctor_memos)

/** 메모 1건 (MemoResponseDTO) */
export interface MemoDTO {
    id: number;
    patientId: number;
    doctorId: number;
    doctorName: string | null;
    content: string;
    isPinned: boolean;
    isEdited: boolean;
    createdAt: string;
    updatedAt: string;
}

/** GET /doctor/patients/{id}/memos (MemoListResponseDTO) */
export interface MemoListDTO {
    patient: { id: number; name: string | null };
    totalCount: number;
    pinnedCount: number;
    items: MemoDTO[];
}

/** POST /doctor/patients/{id}/memos (MemoCreateDTO) */
export interface MemoCreateDTO {
    content: string;
    isPinned?: boolean;
}

/** PUT /doctor/memos/{id} (MemoUpdateDTO): 보낸 값만 수정 */
export type MemoUpdateDTO = Partial<MemoCreateDTO>;

/** GET /doctor/memos/summary 1건 (MemoSummaryDTO): 담당 환자별 내 메모 수. 메모가 없는 환자는 오지 않는다 */
export interface MemoSummaryDTO {
    patientId: number;
    count: number;
    lastWrittenAt: string;   // 마지막 작성 시각 (KST)
}
