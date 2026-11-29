"use client"

import { ReactNode, useSyncExternalStore } from "react"

const subscribe = () => () => {}

// 브라우저에 붙은(hydration) 뒤에만 children 을 그린다.
// 의사 화면 데이터는 모두 브라우저에서 react-query 로 받는다. 사이드바와 본문이 따로 hydration 되면서
// 먼저 받은 캐시로 그리면 서버 HTML과 달라지는 문제(hydration mismatch)를 막는다.
export default function ClientOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
    const mounted = useSyncExternalStore(subscribe, () => true, () => false)
    return mounted ? children : fallback
}
