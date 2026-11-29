import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import CounselContainer from "./_component/CounselContainer";

// ③ 환자 상세 – AI 상담 탭 (디자인: PatientAiChat.dc.html, 이전 Figma: Doctor_detailCounsil)
// 사용 API: D-13 ~ D-14
// GET /doctor/patients/{patientId}/chat-sessions, GET /doctor/chat-sessions/{sessionId}
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <CounselContainer />
            </ClientOnly>
        </Suspense>
    );
}
