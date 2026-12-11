// 알림 (backapp notification_schema 그대로)
import { PageResponseDTO } from "@/types/common/common.type"

// crisis 는 이 API에 안 나온다 (위기는 위험 알림 화면)
export type NotificationType = "schedule" | "notice" | "system" | "request" | "appointment" | "chat"

export interface NotificationDTO {
    notificationId: number
    notificationType: NotificationType
    title: string
    content: string | null
    createdAt: string
    readAt: string | null           // null 이면 안 읽음
    schedule: { scheduleId: number; title: string; startAt: string } | null
    requestId: number | null
    appointmentId: number | null
}

// 목록: 페이지 응답 + 안 읽은 개수(페이지와 무관, 위기 제외)
export interface NotificationPageDTO extends PageResponseDTO<NotificationDTO> {
    unreadCount: number
}
