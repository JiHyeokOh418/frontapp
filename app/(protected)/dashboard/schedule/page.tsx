import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import ScheduleContainer from "./_component/ScheduleContainer";

// D1 일정 관리 (디자인: 마인드브릿지 의사 웹 미구현 화면 / Main.dc.html)
// 사용 API: GET /doctor/calendar?month=, GET /doctor/appointments?date=, GET /doctor/rooms,
// POST /doctor/appointments, PUT /doctor/appointments/{id}, POST /doctor/appointments/{id}/cancel,
// PUT /doctor/appointments/{id}/status, GET /doctor/patients/{id}/appointments?month= (예약 상세)
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <ScheduleContainer />
            </ClientOnly>
        </Suspense>
    );
}
