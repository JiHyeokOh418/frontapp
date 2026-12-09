"use client"

import { useState } from "react"
import { AppointmentStatusChip } from "@/components/doctor/StatusChip"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { formatFullDateTime, useToday, usePatientId } from "@/lib/doctor"
import { usePatientAppointments } from "@/hooks/doctor/useAppointment"
import AppointmentFormDialog from "@/app/(protected)/dashboard/schedule/_component/AppointmentFormDialog"
import { DoctorAppointmentDTO } from "@/types/doctor/appointment.type"
import PatientScheduleCard from "./PatientScheduleCard"

const VISIT_LABEL = { first: "초진", return: "재진" } as const
const TH = "h-[34px] bg-surface-sub px-4 text-left text-caption-s font-medium text-text-sub"
const TD = "h-10 border-t border-line px-4 text-caption"

// 예약 일정 탭: 전체 이력(총 N건). month 를 보내지 않으면 전체 기간 (12-09 결정 E1)
export default function ReservationContainer() {
    const patientId = usePatientId()
    const today = useToday()
    const { data } = usePatientAppointments(patientId)
    const items = data?.items ?? []
    const [dialog, setDialog] = useState<{ type: "create" } | { type: "reschedule"; appointment: DoctorAppointmentDTO } | null>(null)

    return (
        <div>
            <div className="mb-3.5 flex items-center gap-2">
                <span className="mr-auto text-body-m-bold">
                    예약 이력 총 {items.length}건 · 예정 {items.filter((a) => a.status === "booked").length}건
                </span>
                <Button size="md" onClick={() => setDialog({ type: "create" })}>예약 추가</Button>
            </div>
            <div className="overflow-hidden rounded-r10 border border-line">
                <table className="w-full border-collapse">
                    <thead>
                        <tr>
                            <th scope="col" className={cn(TH, "w-[30%]")}>날짜</th>
                            <th scope="col" className={TH}>진료 구분</th>
                            <th scope="col" className={cn(TH, "text-right")}>상태</th>
                            <th scope="col" className={cn(TH, "w-[90px]")} />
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
                                {/* 예정·대기 행만 일정 변경 (12-09 결정 E3). 지난 시각으로의 변경은 서버가 400 */}
                                <td className={cn(TD, "text-right")}>
                                    {(a.status === "booked" || a.status === "waiting") && (
                                        <button type="button" onClick={() => setDialog({ type: "reschedule", appointment: a })}
                                            className="text-caption text-text-sub hover:text-text-strong">
                                            일정 변경
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {data && items.length === 0 && (
                            <tr><td colSpan={4} className={cn(TD, "text-center text-text-weak")}>예약 이력이 없습니다.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {dialog?.type === "create" && (
                <AppointmentFormDialog mode="create" patientId={patientId} patientName={data?.patient.name ?? null} onClose={() => setDialog(null)} />
            )}
            {dialog?.type === "reschedule" && <AppointmentFormDialog mode="reschedule" appointment={dialog.appointment} onClose={() => setDialog(null)} />}

            {/* D5 (12-07 디자인): 기존 예약 표는 그대로 두고 아래에 환자 캘린더 일정 카드를 붙인다 */}
            <div className="mt-6 border-t border-line pt-5">
                <PatientScheduleCard patientId={patientId} today={today} />
            </div>
        </div>
    )
}
