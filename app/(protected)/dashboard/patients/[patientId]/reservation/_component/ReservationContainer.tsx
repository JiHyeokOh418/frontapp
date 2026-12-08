"use client"

import { AppointmentStatusChip } from "@/components/doctor/StatusChip"
import { cn } from "@/lib/utils"
import { formatFullDateTime, useToday, usePatientId } from "@/lib/doctor"
import { usePatientAppointments } from "@/hooks/doctor/useAppointment"
import AppointmentFormButton from "../../_component/AppointmentFormButton"
import PatientScheduleCard from "./PatientScheduleCard"

const VISIT_LABEL = { first: "초진", return: "재진" } as const
const TH = "h-[34px] bg-surface-sub px-4 text-left text-caption-s font-medium text-text-sub"
const TD = "h-10 border-t border-line px-4 text-caption"

// 예약 일정 탭: 디자인은 전체 이력(총 N건)을 보여 준다.
// month 를 보내지 않으면 백엔드는 이번 달만 준다 → 전체 조회가 필요하면 백엔드 확인 필요 (보고 항목)
export default function ReservationContainer() {
    const patientId = usePatientId()
    const today = useToday()
    const { data } = usePatientAppointments(patientId)
    const items = data?.items ?? []
    const next = items
        .filter((a) => a.status === "booked" && a.scheduledAt.slice(0, 10) >= today)
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0]

    return (
        <div>
            <div className="mb-3.5 flex items-center gap-2">
                <span className="mr-auto text-body-m-bold">
                    예약 이력 총 {items.length}건 · 예정 {items.filter((a) => a.status === "booked").length}건
                </span>
                {/* 일정 변경: 가장 가까운 예정 예약을 바꾼다 */}
                <AppointmentFormButton mode="reschedule" appointmentId={next?.appointmentId} />
                <AppointmentFormButton mode="create" patientId={patientId} />
            </div>
            <div className="overflow-hidden rounded-r10 border border-line">
                <table className="w-full border-collapse">
                    <thead>
                        <tr>
                            <th scope="col" className={cn(TH, "w-[30%]")}>날짜</th>
                            <th scope="col" className={TH}>진료 구분</th>
                            <th scope="col" className={cn(TH, "text-right")}>상태</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((a) => (
                            <tr key={a.appointmentId}>
                                <td className={cn(TD, a.status === "booked" && "font-bold")}>{formatFullDateTime(a.scheduledAt)}</td>
                                <td className={cn(TD, "whitespace-nowrap")}>
                                    {[a.visitType && VISIT_LABEL[a.visitType], a.kind === "psych_test" && "심리검사"].filter(Boolean).join(" · ")}
                                </td>
                                <td className={cn(TD, "text-right")}><AppointmentStatusChip status={a.status} className="text-micro" /></td>
                            </tr>
                        ))}
                        {data && items.length === 0 && (
                            <tr><td colSpan={3} className={cn(TD, "text-center text-text-weak")}>예약 이력이 없습니다.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* D5 (12-07 디자인): 기존 예약 표는 그대로 두고 아래에 환자 캘린더 일정 카드를 붙인다 */}
            <div className="mt-6 border-t border-line pt-5">
                <PatientScheduleCard patientId={patientId} today={today} />
            </div>
        </div>
    )
}
