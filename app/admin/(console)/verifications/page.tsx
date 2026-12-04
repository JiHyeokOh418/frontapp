import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import VerificationListContainer from "./_component/VerificationListContainer";

// A4 승인 신청 목록 (디자인: VerificationList, _Rejected, _Empty)
// GET /admin/doctor-verifications?status=&requestType=&q=
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <VerificationListContainer />
            </ClientOnly>
        </Suspense>
    );
}
