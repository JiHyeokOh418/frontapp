import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import MemoPageContainer from "./_component/MemoPageContainer";

// D3 메모 (디자인: 마인드브릿지 의사 웹 미구현 화면 / Memo.dc.html)
// 사용 API: GET /doctor/patients (왼쪽 담당 환자), GET·POST /doctor/patients/{id}/memos, PUT·DELETE /doctor/memos/{id}
// 주소: /dashboard/memo?patientId=&category=clinic|counsel
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <MemoPageContainer />
            </ClientOnly>
        </Suspense>
    );
}
