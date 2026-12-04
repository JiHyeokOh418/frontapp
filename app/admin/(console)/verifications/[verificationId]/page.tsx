import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import VerificationDetailContainer from "./_component/VerificationDetailContainer";

// A5 승인 신청 상세 (디자인: VerificationDetail, _Owner, _Approve, _Reject)
// GET /admin/doctor-verifications/{id}, POST …/{id}/approve, POST …/{id}/reject
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <VerificationDetailContainer />
            </ClientOnly>
        </Suspense>
    );
}
