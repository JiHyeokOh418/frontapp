// 알림 (종 버튼): 의사·환자 공용 주소 /notifications
import { mockResponse, USE_MOCK } from "@/api/client"
import { backendRequest } from "./request"
import { mockNow } from "@/lib/doctor"
import { notifications } from "@/mocks/doctor/notification.mock"
import { NotificationPageDTO } from "@/types/doctor/notification.type"

/** [가정] 최근 20건만 보여 준다 (페이지 넘기기 없음) */
const LIMIT = 20

// 목록 (최신순 + 안 읽은 개수): GET /notifications?offset=0&limit=20
export const getNotificationsApi = async (): Promise<NotificationPageDTO> => {
    if (USE_MOCK) {
        return mockResponse({
            totalCount: notifications.length, totalPages: 1, offset: 0, limit: LIMIT,
            items: notifications.slice(0, LIMIT),
            unreadCount: notifications.filter((n) => !n.readAt).length,
        })
    }
    return backendRequest<NotificationPageDTO>("/notifications", { query: { offset: 0, limit: LIMIT } })
}

// 1건 읽음: POST /notifications/{id}/read
export const readNotificationApi = async (notificationId: number): Promise<void> => {
    if (USE_MOCK) {
        const target = notifications.find((n) => n.notificationId === notificationId)
        if (target) target.readAt ??= mockNow()
        return
    }
    await backendRequest(`/notifications/${notificationId}/read`, { method: "POST" })
}

// 모두 읽음: POST /notifications/read-all
export const readAllNotificationsApi = async (): Promise<void> => {
    if (USE_MOCK) {
        notifications.forEach((n) => { n.readAt ??= mockNow() })
        return
    }
    await backendRequest("/notifications/read-all", { method: "POST" })
}
