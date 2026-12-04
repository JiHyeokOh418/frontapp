import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import HospitalDetailContainer from "./_component/HospitalDetailContainer";

// A7 병원 상세 (디자인: HospitalDetail, _Owner, _DoctorSuspend)
// GET /admin/hospitals/{id} (C12), GET /admin/hospitals/{id}/doctors (C13) [백엔드 병합 대기]
// POST /admin/hospitals/{id}/suspend·resume, POST /admin/doctors/{doctorId}/suspend·resume, PUT /admin/hospitals/{id}/owner
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <HospitalDetailContainer />
            </ClientOnly>
        </Suspense>
    );
}
