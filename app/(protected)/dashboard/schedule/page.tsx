import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import ScheduleContainer from "./_component/ScheduleContainer";

// D1 일정 관리 (디자인: 마인드브릿지 의사 웹 미구현 화면 / Main.dc.html)
// 사용 API: GET /doctor/appointments/range?start=&end= (월·주 달력), GET /doctor/appointments?date=, GET /doctor/rooms,
// GET /doctor/appointments/{id} (예약 상세), POST /doctor/appointments, PUT /doctor/appointments/{id},
// POST /doctor/appointments/{id}/cancel, PUT /doctor/appointments/{id}/status
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <ScheduleContainer />
            </ClientOnly>
        </Suspense>
    );
}
