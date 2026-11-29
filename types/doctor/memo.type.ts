// 의사 웹 - 관리 메모 (doctor_memos)

/**
 * doctor_memos.category: clinic / counsel
 * 화면 표기 [가정]: counsel = '상담', clinic = '처방' (디자인 표기. ERD 주석은 clinic = 진료)
 */
export type MemoCategory = "clinic" | "counsel";

/** 메모 1건 (MemoResponseDTO) */
export interface MemoDTO {
    id: number;
    patientId: number;
    doctorId: number;
    doctorName: string | null;
    category: MemoCategory;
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
    category: MemoCategory;
    content: string;
    isPinned?: boolean;
}

/** PUT /doctor/memos/{id} (MemoUpdateDTO): 보낸 값만 수정 */
export type MemoUpdateDTO = Partial<MemoCreateDTO>;
