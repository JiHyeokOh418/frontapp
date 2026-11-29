import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import RiskContainer from "./_component/RiskContainer";

// ③ 환자 상세 – 위험 감지 탭 (디자인: PatientRisk.dc.html, 이전 Figma: Doctor_detailRisk)
// 사용 API: D-9 ~ D-12
// GET /doctor/patients/{patientId}/risk-events?days=30, GET /doctor/risk-events/{eventId}, POST /doctor/risk-events/{eventId}/review, POST /doctor/risk-events/{eventId}/actions
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <RiskContainer />
            </ClientOnly>
        </Suspense>
    );
}
