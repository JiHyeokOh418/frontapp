import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import RequestsContainer from "./_component/RequestsContainer";

// D4 진료 요청 확인 (디자인: 마인드브릿지 의사 웹 미구현 화면 / Requests.dc.html)
// 사용 API: GET /doctor/care-requests?tab=, POST /doctor/care-requests/{id}/respond,
// GET·POST /care-requests/{id}/messages, POST /doctor/care-requests/{id}/appointment, GET /doctor/rooms
// 주소: /dashboard/requests?tab=pending|connected|closed
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <RequestsContainer />
            </ClientOnly>
        </Suspense>
    );
}
