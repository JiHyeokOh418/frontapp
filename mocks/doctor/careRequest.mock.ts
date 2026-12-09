// mock: 진료 요청 확인 (D4). 12-07 디자인 예시 (정하은 응답 대기, 오세훈 연결됨)
// 응답 마감은 실제 시계로 줄어들어야 해서 mock 을 불러온 시각 기준으로 만든다
import { CareRequestDTO, RequestMessageDTO } from "@/types/doctor/careRequest.type"

/** 지금부터 seconds 뒤 KST 시각 (+09:00) */
export const kstAfter = (seconds: number) =>
    new Date(Date.now() + seconds * 1000 + 9 * 3600 * 1000).toISOString().slice(0, 19) + "+09:00"

const base = {
    sido: "서울특별시", sigungu: "강남구", respondedAt: null, patient: null, requestMode: "nearby", isNewPatient: null, appointment: null,
} satisfies Partial<CareRequestDTO>

export const careRequests: CareRequestDTO[] = [
    {
        ...base, requestId: 123, requestCode: "R-000123", requestType: "consult", preferredTime: "토요일 오전",
        memo: "약 복용 관련해서 여쭤보고 싶어요.", requestStatus: "contacting", contactStatus: "sent",
        sentAt: kstAfter(-19), expiresAt: kstAfter(9 * 60 + 41),      // 디자인 '응답 마감까지 09:41'
    },
    {
        ...base, requestId: 124, requestCode: "R-000124", requestType: "treatment", preferredTime: "평일 저녁",
        memo: null, requestStatus: "contacting", contactStatus: "sent",
        sentAt: kstAfter(-50), expiresAt: kstAfter(10), requestMode: "direct", // 곧 만료되는 요청 (만료 처리 확인용)
    },
    {
        ...base, requestId: 120, requestCode: "R-000120", requestType: "treatment", preferredTime: "평일 오후",
        memo: "요즘 잠을 거의 못 자서 상담받고 싶어요.", requestStatus: "connected", contactStatus: "available",
        sentAt: kstAfter(-3600), expiresAt: kstAfter(-3540), respondedAt: kstAfter(-3570),
        patient: { id: 43, name: "오세훈" }, isNewPatient: true,
    },
    {
        ...base, requestId: 118, requestCode: "R-000118", requestType: "consult", preferredTime: "토요일 오전",
        memo: null, requestStatus: "expired", contactStatus: "no_response",
        sentAt: kstAfter(-86400), expiresAt: kstAfter(-86340),
    },
]

export const requestMessages: (RequestMessageDTO & { requestId: number })[] = [
    {
        requestId: 120, messageId: 1, senderId: 137, senderRole: "doctor", senderName: "이은솔",
        content: "12월 9일(수) 오후 3시에 진료 가능합니다. 괜찮으신가요?", createdAt: kstAfter(-3000), readAt: kstAfter(-2900),
    },
    {
        requestId: 120, messageId: 2, senderId: 43, senderRole: "patient", senderName: "오세훈",
        content: "네, 그 시간 괜찮아요.", createdAt: kstAfter(-2800), readAt: null,
    },
]
