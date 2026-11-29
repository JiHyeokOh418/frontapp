import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import SurveyContainer from "./_component/SurveyContainer";

// ③ 환자 상세 – 설문 결과 탭 (디자인: PatientSurvey.dc.html, 이전 Figma: Doctor_detailsurvey)
// 사용 API: D-7
// GET /doctor/patients/{patientId}/intake
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <SurveyContainer />
            </ClientOnly>
        </Suspense>
    );
}
