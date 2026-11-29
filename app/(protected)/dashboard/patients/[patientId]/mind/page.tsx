import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import MindContainer from "./_component/MindContainer";

// ③ 환자 상세 – 감정 그래프 탭 (디자인: PatientMood.dc.html, 이전 Figma: Doctor_detailmind)
// 사용 API: D-8
// GET /doctor/patients/{patientId}/emotion-report?period=
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <MindContainer />
            </ClientOnly>
        </Suspense>
    );
}
