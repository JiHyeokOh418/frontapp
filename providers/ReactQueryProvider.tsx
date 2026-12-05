"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { setSessionExpiredHandler } from "@/api/client";
import useAuthStore from "@/stores/useAuthStore";

// 예전 버전이 localStorage 에 남긴 로그인 정보(auth-store)를 지운다
if (typeof window !== "undefined") localStorage.removeItem("auth-store")

// 토큰 재발급 실패 처리: 저장된 로그인 정보를 지우고 /login 으로 보낸다 (이미 /login·/join 화면이면 그대로 둔다)
// 관리자 웹(/admin)이면 /admin/login 으로 보낸다 (이미 /admin/login 이면 그대로 둔다)
// 자식 화면의 첫 요청보다 먼저 등록되도록 useEffect 가 아니라 모듈을 불러올 때 한 번 등록한다
setSessionExpiredHandler(() => {
    useAuthStore.getState().setUser(null)
    useAuthStore.getState().setIsAuthenticated(false)
    if (typeof window === "undefined") return
    const { pathname } = window.location
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
        if (pathname !== "/admin/login") window.location.replace("/admin/login")
        return
    }
    if (pathname.startsWith("/login") || pathname.startsWith("/join")) return
    // 페이지를 새로 불러오므로 React Query 캐시도 함께 비워진다
    window.location.replace("/login")
})

interface ReactQueryProviderProps {
    children: ReactNode
}

export default function ReactQueryProvider({children}: ReactQueryProviderProps) {

    const [queryClient] = useState(() => (
        new QueryClient({
            defaultOptions: {
                queries: {
                    staleTime: 1000 * 60 * 5, // 캐싱 5분
                    refetchOnWindowFocus: false // 윈도우 포커스시 refetching false
                }
            }
        })
    ))

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}