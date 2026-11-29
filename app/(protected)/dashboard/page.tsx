import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import DashboardContainer from "./_component/DashboardContainer";

// ① 의사 메인 (디자인: Main.dc.html)
// 실제 모드에서는 오늘 날짜(현재 시각)를 읽으므로 Suspense 안에 둔다 (cacheComponents)
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <DashboardContainer />
            </ClientOnly>
        </Suspense>
    );
}
