import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import PatientListContainer from "./_component/PatientListContainer";

// ② 환자 목록 (디자인: PatientList.dc.html)
// 검색어(?q=)를 읽으므로 Suspense 안에 둔다 (cacheComponents)
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <PatientListContainer />
            </ClientOnly>
        </Suspense>
    );
}
