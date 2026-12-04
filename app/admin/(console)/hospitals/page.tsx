import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import HospitalListContainer from "./_component/HospitalListContainer";

// A6 병원 관리 목록 (디자인: HospitalList, _Suspend, _Resume)
// GET /admin/hospitals, POST /admin/hospitals/{id}/suspend · /resume
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <HospitalListContainer />
            </ClientOnly>
        </Suspense>
    );
}
