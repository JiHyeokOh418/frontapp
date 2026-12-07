"use client"

import { FormEvent, ReactNode, useState } from "react"
import FormDialog from "@/components/doctor/FormDialog"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { apiErrorMessage, fromLocalInput, toLocalInput } from "@/lib/doctor"
import { useCreatePatientSchedule, useUpdatePatientSchedule } from "@/hooks/doctor/useSchedule"
import { DoctorScheduleDTO, DoctorScheduleType } from "@/types/doctor/schedule.type"

export const SCHEDULE_TYPE_LABEL: Record<DoctorScheduleType, string> = { counseling: "상담", exam: "검사", notice: "안내" }

export const FIELD = "h-[34px] w-full rounded-r10 border border-line-strong bg-white px-2.5 text-body-l text-text-strong outline-none focus:border-brand"

export function Field({ label, children, required }: { label: string; children: ReactNode; required?: boolean }) {
    return (
        <label className="flex flex-col gap-1 text-caption text-text-sub">
            <span>{label}{required && <span aria-hidden="true" className="text-risk-high"> *</span>}</span>
            {children}
        </label>
    )
}

// [디자인 없음] 환자 캘린더 일정 추가·수정 팝업 (PatientEventForm.dc.html 이 내보내기에 없음)
// 종류: 상담·안내·검사 (API 가 받는 값만. '진료 예약'은 위 예약 일정 카드의 예약 등록으로 만든다)
export default function PatientEventFormDialog({ patientId, schedule, onClose }: {
    patientId: number; schedule?: DoctorScheduleDTO; onClose: () => void
}) {
    const initial = {
        scheduleType: schedule?.scheduleType ?? ("counseling" as DoctorScheduleType),
        title: schedule?.title ?? "",
        startAt: toLocalInput(schedule?.startAt),
        endAt: toLocalInput(schedule?.endAt),
        memo: schedule?.memo ?? "",
        remindAt: toLocalInput(schedule?.remindAt),
    }
    const [v, setV] = useState(initial)
    const create = useCreatePatientSchedule()
    const update = useUpdatePatientSchedule()
    const mutation = schedule ? update : create
    const dirty = JSON.stringify(v) !== JSON.stringify(initial)

    // 화면 검사 (서버도 400 으로 막는다): 끝 > 시작, 알림 < 시작
    const orderError =
        v.endAt && v.startAt && v.endAt <= v.startAt ? "끝나는 시각은 시작 시각보다 뒤여야 합니다."
            : v.remindAt && v.startAt && v.remindAt >= v.startAt ? "알림 시각은 시작 시각보다 앞이어야 합니다."
                : null
    const canSave = v.title.trim() !== "" && v.startAt !== "" && !orderError && !mutation.isPending

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!canSave) return
        const body = {
            scheduleType: v.scheduleType,
            title: v.title.trim(),
            startAt: fromLocalInput(v.startAt) as string,
            endAt: fromLocalInput(v.endAt),
            memo: v.memo.trim() || null,
            remindAt: fromLocalInput(v.remindAt),
        }
        if (schedule) update.mutate({ scheduleId: schedule.scheduleId, body }, { onSuccess: onClose })
        else create.mutate({ patientId, body }, { onSuccess: onClose })
    }

    const set = (key: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [key]: e.target.value })

    return (
        <FormDialog
            title={schedule ? "일정 수정" : "일정 추가"}
            description="환자 앱 캘린더에 표시됩니다."
            pending={mutation.isPending}
            dirty={dirty}
            error={orderError ?? (mutation.error ? apiErrorMessage(mutation.error) : null)}
            onClose={onClose}
            footer={
                <button type="submit" form="patient-event-form" disabled={!canSave} className={adminButton("primary")}>
                    {mutation.isPending ? "저장 중..." : "저장"}
                </button>
            }
        >
            <form id="patient-event-form" onSubmit={onSubmit} className="flex flex-col gap-3">
                <Field label="종류" required>
                    <select value={v.scheduleType} onChange={set("scheduleType")} className={FIELD}>
                        {Object.entries(SCHEDULE_TYPE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                </Field>
                <Field label="제목" required>
                    <input value={v.title} onChange={set("title")} maxLength={100} placeholder="예: 상담 안내" className={FIELD} />
                </Field>
                <div className="grid grid-cols-2 gap-2.5">
                    <Field label="시작" required>
                        <input type="datetime-local" value={v.startAt} onChange={set("startAt")} className={FIELD} />
                    </Field>
                    <Field label="종료">
                        <input type="datetime-local" value={v.endAt} onChange={set("endAt")} min={v.startAt || undefined} className={FIELD} />
                    </Field>
                </div>
                <Field label="메모">
                    <input value={v.memo} onChange={set("memo")} maxLength={255} placeholder="환자에게 보일 설명 (선택)" className={FIELD} />
                </Field>
                <Field label="알림 시각">
                    <input type="datetime-local" value={v.remindAt} onChange={set("remindAt")} max={v.startAt || undefined} className={FIELD} />
                </Field>
            </form>
        </FormDialog>
    )
}
