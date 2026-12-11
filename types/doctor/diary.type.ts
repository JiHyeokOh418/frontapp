// 의사 웹 - 환자 마음 일기 (diaries)

/** GET /doctor/patients/{id}/diaries 1건 (DoctorDiaryResponseDTO). 환자가 '의료진 제공'에 동의했을 때만 받는다 */
export interface DoctorDiaryDTO {
    diaryId: number
    diaryDate: string           // 일기 날짜 (KST 자정)
    content: string
    createdAt: string
    updatedAt: string | null    // 고친 적이 없으면 null
}
