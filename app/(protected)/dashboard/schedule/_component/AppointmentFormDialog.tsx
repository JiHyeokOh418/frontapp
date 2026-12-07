"use client"

import { FormEvent, useState } from "react"
import FormDialog, { Field, FIELD } from "@/components/doctor/FormDialog"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { cn } from "@/lib/utils"
import { apiErrorMessage, formatTime, INSTRUMENT_LABEL, toKstIso } from "@/lib/doctor"
import { useCreateAppointment, useRescheduleAppointment, useRooms } from "@/hooks/doctor/useAppointment"
import { usePatients } from "@/hooks/doctor/usePatient"
import { DoctorAppointmentDTO } from "@/types/doctor/appointment.type"

type Kind = "treatment" | "psych_test"
const KIND_LABEL: Record<Kind, string> = { treatment: "진료", psych_test: "심리검사" }
const CONTACT_LABEL = { phone: "전화", chat: "채팅" } as const
const TESTS = Object.keys(INSTRUMENT_LABEL) as (keyof typeof INSTRUMENT_LABEL)[]

/** 알약 하나 고르기 (종류·연락 방법) */
export function Segment<T extends string>({ label, value, options, onChange }: {
    label: string; value: T; options: Record<T, string>; onChange: (v: T) => void
}) {
    return (
        <div role="radiogroup" aria-label={label} className="flex h-[34px] gap-1 rounded-r10 bg-page p-[3px]">
            {(Object.keys(options) as T[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={value === k} onClick={() => onChange(k)}
                    className={cn("flex-1 rounded-r8 text-body-l", value === k ? "bg-white font-semibold text-text-strong shadow-xs" : "text-text-sub")}>
                    {options[k]}
                </button>
            ))}
        </div>
    )
}

type Props =
    | { mode: "create"; date: string; onClose: () => void }
    | { mode: "reschedule"; appointment: DoctorAppointmentDTO; onClose: () => void }

// [디자인 없음] 예약 등록·일정 변경 팝업 (ApptForm.dc.html 이 내보내기에 없음)
// 등록: POST /doctor/appointments / 변경: PUT /doctor/appointments/{id}
// [API 없음] 초진·재진(서버가 정함)과 예약 메모는 등록 DTO 에 없어 입력칸이 없다
export default function AppointmentFormDialog(props: Props) {
    const editing = props.mode === "reschedule" ? props.appointment : null
    const initial = {
        q: "",
        patientId: "",
        kind: "treatment" as Kind,
        tests: [] as string[],
        date: editing ? editing.scheduledAt.slice(0, 10) : props.mode === "create" ? props.date : "",
        start: editing ? formatTime(editing.scheduledAt) : "",
        end: editing?.endAt ? formatTime(editing.endAt) : "",
        roomId: "",
        contactMethod: "phone" as keyof typeof CONTACT_LABEL,
        reason: "",
    }
    const [v, setV] = useState(initial)
    const { data: patients = [] } = usePatients()
    const { data: rooms = [] } = useRooms()
    const create = useCreateAppointment()
    const reschedule = useRescheduleAppointment()
    const mutation = editing ? reschedule : create
    const dirty = JSON.stringify(v) !== JSON.stringify(initial)

    const keyword = v.q.trim()
    const found = patients.filter((p) => !keyword || p.name?.includes(keyword) || p.chartNo?.includes(keyword))
    const orderError = v.end && v.start && v.end <= v.start ? "끝나는 시각은 시작 시각보다 뒤여야 합니다." : null
    const canSave = !!v.date && !!v.start && !orderError && !mutation.isPending
        && (editing !== null || (!!v.patientId && (v.kind === "treatment" || v.tests.length > 0)))

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!canSave) return
        const scheduledAt = toKstIso(v.date, v.start)
        const endAt = v.end ? toKstIso(v.date, v.end) : undefined   // 비우면 서버 기본 길이(30분·원래 길이)
        if (editing) {
            reschedule.mutate(
                { appointmentId: editing.appointmentId, body: { scheduledAt, endAt, reason: v.reason.trim() || undefined } },
                { onSuccess: props.onClose }
            )
        } else {
            create.mutate({
                patientId: Number(v.patientId), scheduledAt, endAt, kind: v.kind, contactMethod: v.contactMethod,
                roomId: v.roomId ? Number(v.roomId) : undefined,
                tests: v.kind === "psych_test" ? v.tests : undefined,
            }, { onSuccess: props.onClose })
        }
    }

    const set = (key: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [key]: e.target.value })

    return (
        <FormDialog
            title={editing ? "일정 변경" : "예약 등록"}
            description={editing ? `${editing.patient.name ?? ""} · 예약됨·대기 중인 예약만 바꿀 수 있습니다.` : "담당 환자의 진료·심리검사 예약을 등록합니다."}
            pending={mutation.isPending}
            dirty={dirty}
            error={orderError ?? (mutation.error ? apiErrorMessage(mutation.error) : null)}
            onClose={props.onClose}
            footer={
                <button type="submit" form="appointment-form" disabled={!canSave} className={adminButton("primary")}>
                    {mutation.isPending ? "저장 중..." : "저장"}
                </button>
            }
        >
            <form id="appointment-form" onSubmit={onSubmit} className="flex flex-col gap-3">
                {!editing && (
                    <>
                        <Field label="환자" required>
                            <input type="search" value={v.q} onChange={set("q")} placeholder="이름·차트번호 검색" aria-label="환자 검색" className={FIELD} />
                            <select value={v.patientId} onChange={set("patientId")} aria-label="환자 선택" className={FIELD}>
                                <option value="">환자를 고르세요 ({found.length}명)</option>
                                {found.map((p) => <option key={p.id} value={p.id}>{p.name} {p.chartNo && `· ${p.chartNo}`}</option>)}
                            </select>
                        </Field>
                        <div className="grid grid-cols-2 gap-2.5">
                            <Field label="종류" required>
                                <Segment label="종류" value={v.kind} options={KIND_LABEL} onChange={(kind) => setV({ ...v, kind })} />
                            </Field>
                            <Field label="연락 방법" required>
                                <Segment label="연락 방법" value={v.contactMethod} options={CONTACT_LABEL} onChange={(contactMethod) => setV({ ...v, contactMethod })} />
                            </Field>
                        </div>
                        {v.kind === "psych_test" && (
                            <fieldset className="flex flex-col gap-1 text-caption text-text-sub">
                                <legend className="mb-1">검사 <span aria-hidden="true" className="text-risk-high">*</span> (여러 개 고를 수 있음)</legend>
                                <div className="flex flex-wrap gap-3">
                                    {TESTS.map((t) => (
                                        <label key={t} className="flex items-center gap-1.5 text-body-l text-text-strong">
                                            <input type="checkbox" checked={v.tests.includes(t)}
                                                onChange={(e) => setV({ ...v, tests: e.target.checked ? [...v.tests, t] : v.tests.filter((x) => x !== t) })} />
                                            {INSTRUMENT_LABEL[t]}
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                        )}
                    </>
                )}
                <Field label="날짜" required>
                    <input type="date" value={v.date} onChange={set("date")} className={FIELD} />
                </Field>
                <div className="grid grid-cols-2 gap-2.5">
                    <Field label="시작 시각" required>
                        <input type="time" step={300} value={v.start} onChange={set("start")} className={FIELD} />
                    </Field>
                    <Field label="종료 시각">
                        <input type="time" step={300} value={v.end} onChange={set("end")} className={FIELD} />
                    </Field>
                </div>
                {editing ? (
                    <Field label="변경 사유">
                        <input value={v.reason} onChange={set("reason")} maxLength={100} placeholder="선택 (최대 100자)" className={FIELD} />
                    </Field>
                ) : (
                    <Field label="진료실">
                        <select value={v.roomId} onChange={set("roomId")} className={FIELD}>
                            <option value="">선택 안 함</option>
                            {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                    </Field>
                )}
            </form>
        </FormDialog>
    )
}
