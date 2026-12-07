import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import RiskListContainer from "./_component/RiskListContainer";

// D2 위험 알림 목록 + 상세 패널 (디자인: 마인드브릿지 의사 웹 미구현 화면 / Risk.dc.html. 화면-23)
// 사용 API: GET /doctor/risk-events?status=, GET /doctor/risk-events/{id},
// POST /doctor/risk-events/{id}/review, POST /doctor/risk-events/{id}/actions
// 주소: /dashboard/risk?status=open|on_hold|reviewed|all&level=&origin=&q=&eventId=&page=
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <RiskListContainer />
            </ClientOnly>
        </Suspense>
    );
}
