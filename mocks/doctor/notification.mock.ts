// 의사 알림 mock: 진료 요청 도착(request) 2건(1건 안 읽음), 환자 채팅(chat) 1건 (요청 id 는 careRequest.mock 과 맞춤)
import { NotificationDTO } from "@/types/doctor/notification.type"

export const notifications: NotificationDTO[] = [
    {
        notificationId: 903, notificationType: "request", title: "새 진료 요청이 도착했어요",
        content: "상담 요청 · 평일 저녁 (R-000124)", createdAt: "2026-11-27T09:40:00+09:00", readAt: null,
        schedule: null, requestId: 124, appointmentId: null,
    },
    {
        notificationId: 902, notificationType: "chat", title: "새 메시지가 도착했어요",
        content: "환자가 메시지를 보냈어요. (R-000120)", createdAt: "2026-11-26T21:10:00+09:00", readAt: null,
        schedule: null, requestId: 120, appointmentId: null,
    },
    {
        notificationId: 901, notificationType: "request", title: "새 진료 요청이 도착했어요",
        content: "상담 요청 · 토요일 오전 (R-000123)", createdAt: "2026-11-25T14:00:00+09:00", readAt: "2026-11-25T14:30:00+09:00",
        schedule: null, requestId: 123, appointmentId: null,
    },
]
