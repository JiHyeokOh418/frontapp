// 관리자 확인 훅 + 관리자 쿼리 키
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { getAdminMeApi } from "@/api/admin/admin.api"
import { useLogout } from "@/hooks/auth/useMe"
import { AdminApiError } from "@/api/admin/request"

// 모든 관리자 쿼리는 ["admin", …] 아래에 둔다 → 보내기 성공 시 한 번에 다시 조회
export const adminKeys = {
    all: ["admin"] as const,
    me: ["admin", "me"] as const,
}

// 4xx(403 관리자 아님, 404 없음 …)는 다시 시도해도 같으므로 재시도하지 않는다. 그 밖은 기본처럼 3번
export const adminRetry = (count: number, error: unknown) =>
    !(error instanceof AdminApiError && error.status >= 400 && error.status < 500) && count < 3

export const useAdminMe = () => useQuery({ queryKey: adminKeys.me, queryFn: getAdminMeApi, retry: adminRetry })

// 보내기(승인·반려·정지·해제·오너 변경) 성공 → 관리자 쿼리 전체(목록·상세·배지·홈 요약)를 다시 조회
export const useInvalidateAdmin = () => {
    const queryClient = useQueryClient()
    return () => queryClient.invalidateQueries({ queryKey: adminKeys.all })
}

// 관리자 로그아웃: 기존 useLogout(로그인 상태·캐시 초기화) → /admin/login
// 성공·실패와 상관없이 이동한다 (proxy 는 refresh_token 이 남아 있으면 /admin/login 을 /admin 으로 돌려보낸다)
export const useAdminLogout = () => {
    const { mutateAsync, isPending } = useLogout()
    const router = useRouter()
    const logout = () => mutateAsync().catch(() => null).finally(() => router.replace("/admin/login"))
    return { logout, isPending }
}
