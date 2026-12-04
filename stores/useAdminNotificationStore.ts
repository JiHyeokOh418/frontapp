import { create } from "zustand";
import { combine, persist } from "zustand/middleware";

// 관리자 알림을 마지막으로 열어 본 시각 (ISO). 이보다 늦게 들어온 승인 신청이 '새 알림'
// [API 없음] 서버에 관리자 알림·읽음 기록이 없어서 브라우저에 저장한다 (다른 브라우저와는 공유되지 않음)
const useAdminNotificationStore = create(
    persist(
        combine(
            {
                lastSeenAt: null as string | null
            },
            (set) => ({
                setLastSeenAt: (lastSeenAt: string) => set({lastSeenAt: lastSeenAt})
            })
        ),
        {
            name: "admin-notification-store"
        }
    )
)

export default useAdminNotificationStore;
