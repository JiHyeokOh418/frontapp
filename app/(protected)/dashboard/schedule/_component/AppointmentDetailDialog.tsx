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
// 다음 진행 단계(진료 시작·진료 완료)를 오른쪽 끝 강조 버튼으로, 노쇼는 왼쪽 끝에 둔다
const NEXT: Partial<Record<AppointmentStatus, { to: AppointmentStatusUpdate; label: string }[]>> = {
    booked: [{ to: "no_show", label: "노쇼" }, { to: "waiting", label: "대기로" }, { to: "in_progress", label: "진료 시작" }],
    waiting: [{ to: "no_show", label: "노쇼" }, { to: "in_progress", label: "진료 시작" }],
    in_progress: [{ to: "completed", label: "진료 완료" }],
}
const MAIN_STEP: AppointmentStatusUpdate[] = ["in_progress", "completed"]
const CHANGEABLE: AppointmentStatus[] = ["booked", "waiting"]   // 일정 변경·취소 가능

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <>
            <dt className="text-text-weak">{label}</dt>
            <dd className="text-text-strong">{children}</dd>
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
                description={<span className="flex items-center gap-2">{a.patient.name} <AppointmentStatusChip status={a.status} /></span>}
                pending={pending}
                error={status.error ? apiErrorMessage(status.error) : null}
                onClose={onClose}
                footer={
                    <>
                        {/* 팝업 닫기 '취소'와 헷갈리지 않게 왼쪽 끝으로 떼어 둔다 */}
                        <button type="button" disabled={!changeable || pending} onClick={() => { cancel.reset(); setConfirmCancel(true) }}
                            className={adminButton("secondary", "md", "order-first mr-auto text-risk-high")}>
                            예약 취소
                        </button>
                        <button type="button" disabled={!changeable || pending} onClick={onReschedule} className={adminButton("secondary")}>
                            일정 변경
                        </button>
                    </>
                }
            >
                <dl className="grid grid-cols-[72px_1fr] gap-x-2.5 gap-y-2 rounded-r12 bg-surface-sub p-3 text-body-s">
                    <Row label="일시">
                        {formatKoreanDate(a.scheduledAt.slice(0, 10))} {formatTime(a.scheduledAt)}{a.endAt && `–${formatTime(a.endAt)}`}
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

                {NEXT[a.status] && (
                    <div className="flex flex-col gap-1.5">
                        <span className="text-caption text-text-sub">상태 바꾸기</span>
                        <div className="flex gap-2">
                            {NEXT[a.status]!.map((n) => (
                                <button key={n.to} type="button" disabled={pending}
                                    onClick={() => status.mutate({ appointmentId: a.appointmentId, status: n.to })}
                                    className={adminButton(MAIN_STEP.includes(n.to) ? "primary" : "secondary", "md", "flex-1")}>
                                    {n.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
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
