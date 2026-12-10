// 알림 훅. 읽음 처리 성공 → 목록(안 읽은 개수 포함)을 다시 조회
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getNotificationsApi, readAllNotificationsApi, readNotificationApi } from "@/api/doctor/notification.api"

const notificationKeys = { all: ["doctor", "notifications"] as const }

/** [가정] 새 알림 확인 간격 (관리자 알림 메뉴와 같은 값) */
const REFETCH_MS = 30_000

export const useNotifications = () =>
    useQuery({ queryKey: notificationKeys.all, queryFn: getNotificationsApi, refetchInterval: REFETCH_MS })

const useInvalidateNotifications = () => {
    const queryClient = useQueryClient()
    return () => queryClient.invalidateQueries({ queryKey: notificationKeys.all })
}

export const useReadNotification = () => {
    const onSuccess = useInvalidateNotifications()
    return useMutation({ mutationFn: (notificationId: number) => readNotificationApi(notificationId), onSuccess })
}

export const useReadAllNotifications = () => {
    const onSuccess = useInvalidateNotifications()
    return useMutation({ mutationFn: readAllNotificationsApi, onSuccess })
}
