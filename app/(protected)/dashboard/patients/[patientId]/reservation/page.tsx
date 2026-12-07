import { Suspense } from "react";
import ClientOnly from "@/app/(protected)/_component/ClientOnly";
import ReservationContainer from "./_component/ReservationContainer";

// ③ 환자 상세 – 예약 일정 탭 (디자인: PatientSchedule.dc.html, 이전 Figma: Doctor_DetailReservation)
// 사용 API: D-15 ~ D-19
// GET /doctor/patients/{patientId}/appointments, POST /doctor/appointments, PUT /doctor/appointments/{id}
// 환자 캘린더 일정 (12-07 D5): GET·POST /doctor/patients/{patientId}/schedules, PUT·DELETE /doctor/schedules/{id}
export default function page() {
    return (
        <Suspense fallback={null}>
            <ClientOnly>
                <ReservationContainer />
            </ClientOnly>
        </Suspense>
    );
}
