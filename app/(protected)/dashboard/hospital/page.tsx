import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import HospitalContainer from "./_component/HospitalContainer";

// D6 병원 관리 (오너 의사 전용. 디자인: 마인드브릿지 의사 웹 미구현 화면 / Hospital.dc.html)
// 사용 API: GET /doctor/hospital/verifications?status=pending, GET /doctor/hospital/verifications/{id},
// POST /doctor/hospital/verifications/{id}/approve·reject, GET /doctor/hospital/doctors
// 주소: /dashboard/hospital?tab=apply|members
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <HospitalContainer />
            </ClientOnly>
        </Suspense>
    );
}
