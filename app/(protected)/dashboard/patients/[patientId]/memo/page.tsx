import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import MemoContainer from "./_component/MemoContainer";

// ③ 환자 상세 – 메모 탭 (디자인: PatientMemo.dc.html, 이전 Figma: Doctor_DetailMemo)
// 사용 API: D-20 ~ D-23
// GET·POST /doctor/patients/{patientId}/memos (수정·삭제 PUT·DELETE /doctor/memos/{memoId} 는 훅만)
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <MemoContainer />
            </ClientOnly>
        </Suspense>
    );
}
