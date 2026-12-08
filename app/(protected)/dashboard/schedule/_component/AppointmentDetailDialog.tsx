"use client"

import { ReactNode, useState } from "react"
import FormDialog from "@/components/doctor/FormDialog"
import { AppointmentStatusChip } from "@/components/doctor/StatusChip"
import { ConfirmDialog } from "@/app/admin/(console)/_component/Dialog"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import {
    apiErrorMessage, formatDateTime, formatKoreanDate, formatTime, INSTRUMENT_LABEL
} from "@/lib/doctor"
import {
    useCancelAppointment, usePatientAppointments, useRooms, useUpdateAppointmentStatus
} from "@/hooks/doctor/useAppointment"
import { AppointmentStatus, AppointmentStatusUpdate, DoctorAppointmentDTO } from "@/types/doctor/appointment.type"

const VISIT_LABEL = { first: "초진", return: "재진" } as const

// 상태 바꾸기: 서버 전이 규칙 (backapp doctor_service.py) 그대로. 지금 상태에서 갈 수 있는 것만 버튼으로
// 버튼 배치: 진행(대기로·진료 시작·진료 완료)은 맨 아래 줄 오른쪽, 마지막 단계가 강조 버튼(가장 자주 누름)
// 예약을 끝내는 노쇼·예약 취소는 이름·상태 옆, 일정 변경은 바꿀 대상인 일시 줄 끝에 작게 두어 진행 버튼과 떼어 놓는다
const NEXT: Partial<Record<AppointmentStatus, { to: AppointmentStatusUpdate; label: string }[]>> = {
    booked: [{ to: "waiting", label: "대기로" }, { to: "in_progress", label: "진료 시작" }],
    waiting: [{ to: "in_progress", label: "진료 시작" }],
    in_progress: [{ to: "completed", label: "진료 완료" }],
}
const CHANGEABLE: AppointmentStatus[] = ["booked", "waiting"]   // 일정 변경·노쇼·취소 가능

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <>
            <dt className="text-text-sub">{label}</dt>
            <dd className="font-semibold text-text-strong">{children}</dd>
        </>
    )
}

// [디자인 없음] 예약 상세 팝업 (ApptDetail.dc.html 이 내보내기에 없음)
// [API 없음] 예약 1건 조회 주소가 없어 환자별 월 예약(GET /doctor/patients/{id}/appointments?month=)에서 찾는다
// (검사 목록·환자 메모·변경 이력). 못 찾으면 목록 값만 보여 준다
export default function AppointmentDetailDialog({ appointment, onReschedule, onClose }: {
    appointment: DoctorAppointmentDTO; onReschedule: () => void; onClose: () => void
}) {
    const month = appointment.scheduledAt.slice(0, 7)
    const { data: monthData } = usePatientAppointments(appointment.patient.id, month)
    const { data: rooms = [] } = useRooms()
    const status = useUpdateAppointmentStatus()
    const cancel = useCancelAppointment()
    const [confirmCancel, setConfirmCancel] = useState(false)

    const detail = monthData?.items.find((a) => a.appointmentId === appointment.appointmentId)
    const a = { ...appointment, ...detail, status: appointment.status }   // 상태는 방금 바뀐 목록 값을 따른다
    const room = rooms.find((r) => r.id === a.roomId)?.name ?? a.roomName
    const pending = status.isPending || cancel.isPending
    const changeable = CHANGEABLE.includes(a.status)

    return (
        <>
            <FormDialog
                title="예약 상세"
                description={
                    <span className="flex items-center gap-2">
                        {a.patient.name} <AppointmentStatusChip status={a.status} />
                        {changeable && (
                            <>
                                <button type="button" disabled={pending} onClick={() => status.mutate({ appointmentId: a.appointmentId, status: "no_show" })}
                                    className={adminButton("secondary", "sm", "ml-auto")}>
                                    노쇼
                                </button>
                                <button type="button" disabled={pending} onClick={() => { cancel.reset(); setConfirmCancel(true) }}
                                    className={adminButton("secondary", "sm", "text-risk-high")}>
                                    예약 취소
                                </button>
                            </>
                        )}
                    </span>
                }
                pending={pending}
                error={status.error ? apiErrorMessage(status.error) : null}
                onClose={onClose}
                footer={NEXT[a.status]?.map((n, i, steps) => (
                    <button key={n.to} type="button" disabled={pending}
                        onClick={() => status.mutate({ appointmentId: a.appointmentId, status: n.to })}
                        className={adminButton(i === steps.length - 1 ? "primary" : "secondary")}>
                        {n.label}
                    </button>
                ))}
            >
                <dl className="grid grid-cols-[76px_1fr] gap-x-3 gap-y-2.5 rounded-r12 bg-surface-sub p-4 text-body-l">
                    <Row label="일시">
                        <span className="flex items-center gap-2">
                            {formatKoreanDate(a.scheduledAt.slice(0, 10))} {formatTime(a.scheduledAt)}{a.endAt && `–${formatTime(a.endAt)}`}
                            {changeable && (
                                <button type="button" disabled={pending} onClick={onReschedule} aria-label="일정 변경"
                                    className={adminButton("secondary", "sm", "-my-1 ml-auto")}>
                                    변경
                                </button>
                            )}
                        </span>
                    </Row>
                    <Row label="종류">
                        {[a.kind === "psych_test" ? "심리검사" : "진료", a.visitType && VISIT_LABEL[a.visitType]].filter(Boolean).join(" · ")}
                    </Row>
                    {a.tests && a.tests.length > 0 && (
                        <Row label="검사">{a.tests.map((t) => INSTRUMENT_LABEL[t as keyof typeof INSTRUMENT_LABEL] ?? t).join(", ")}</Row>
                    )}
                    <Row label="진료실">{room ?? "—"}</Row>
                    <Row label="연락 방법">{a.contactMethod === "chat" ? "채팅" : "전화"}</Row>
                    {a.patientNote && <Row label="환자 메모">{a.patientNote}</Row>}
                    {a.changes && a.changes.length > 0 && (
                        <Row label="변경 이력">
                            <ul className="flex flex-col gap-0.5">
                                {a.changes.map((c) => (
                                    <li key={c.id} className="text-caption text-text-sub">
                                        {formatDateTime(c.createdAt)} {c.changeType === "cancel" ? "취소" : "일정 변경"}{c.reason && ` · ${c.reason}`}
                                    </li>
                                ))}
                            </ul>
                        </Row>
                    )}
                </dl>
            </FormDialog>

            {confirmCancel && (
                <ConfirmDialog
                    title="예약을 취소할까요?"
                    description={`${a.patient.name ?? ""} · ${formatKoreanDate(a.scheduledAt.slice(0, 10))} ${formatTime(a.scheduledAt)} 예약을 취소합니다. (사유 최대 100자)`}
                    confirmLabel="예약 취소"
                    tone="danger"
                    reasonLabel="취소 사유"
                    pending={cancel.isPending}
                    error={cancel.error ? apiErrorMessage(cancel.error) : null}
                    onConfirm={(reason) => cancel.mutate({ appointmentId: a.appointmentId, reason }, { onSuccess: onClose })}
                    onClose={() => setConfirmCancel(false)}
                />
            )}
        </>
    )
}
