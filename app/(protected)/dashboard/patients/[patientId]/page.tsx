import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import OverviewContainer from "./_component/OverviewContainer";

// ③ 환자 상세 – 개요 탭 (디자인: PatientOverview.dc.html)
// 사용 API: assessments · 환자 risk-events · memos + chat-sessions (AI 상담 요약 7일)
// GET /doctor/patients/{patientId}/assessments?instrument=phq9&months=3, /risk-events?days=30, /memos
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <OverviewContainer />
            </ClientOnly>
        </Suspense>
    );
}
