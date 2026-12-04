"use client"

import { ReactNode, Suspense } from "react"
import ClientOnly from "@/app/(protected)/_component/ClientOnly"
import { isForbidden } from "@/lib/admin"
import { useAdminMe } from "@/hooks/admin/useAdmin"
import AdminSidebar from "./AdminSidebar"
import AdminNotificationMenu from "./AdminNotificationMenu"
import NoPermission from "./NoPermission"

// 관리자 확인: GET /admin/me
// - 403(관리자 아님) → 사이드바 없이 A2 (주소는 그대로)
// - 401 은 backendFetch 가 재발급하고, 실패하면 ReactQueryProvider 의 처리로 /admin/login
// - 그 밖에는 사이드바 + 본문. 서버 렌더링에서는 조회 전이라 항상 이쪽을 그린다
// - 본문 맨 위 오른쪽에 알림 종 버튼 (모든 관리자 화면 공통)
// children 은 여기서 ClientOnly 로 감싸지 않는다 (각 page.tsx 에서 감싼다. 의사 웹 (protected)/layout 과 같은 이유)
export default function AdminGate({ children }: { children: ReactNode }) {
    const { error } = useAdminMe()
    if (isForbidden(error)) return <NoPermission />

    const sidebarSpace = <div className="w-45 shrink-0" />
    return (
        <div className="min-h-screen min-w-[1280px] bg-page">
            <div className="mx-auto flex max-w-page gap-4 px-4">
                <Suspense fallback={sidebarSpace}>
                    <ClientOnly fallback={sidebarSpace}>
                        <AdminSidebar />
                    </ClientOnly>
                </Suspense>
                <main className="min-w-0 flex-1 py-4">
                    <div className="mb-2 flex h-8 justify-end">
                        <Suspense fallback={null}>
                            <ClientOnly fallback={null}>
                                <AdminNotificationMenu />
                            </ClientOnly>
                        </Suspense>
                    </div>
                    {children}
                </main>
            </div>
        </div>
    )
}
