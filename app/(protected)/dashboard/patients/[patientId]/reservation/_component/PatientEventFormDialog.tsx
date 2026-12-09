"use client"

import { FormEvent, useState } from "react"
import FormDialog, { Field, FIELD, TimeSelect } from "@/components/doctor/FormDialog"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { apiErrorMessage, formatTime, kstMinusMinutes, toKstIso } from "@/lib/doctor"
import { useCreatePatientSchedule, useUpdatePatientSchedule } from "@/hooks/doctor/useSchedule"
import { DoctorScheduleDTO, DoctorScheduleType } from "@/types/doctor/schedule.type"

export const SCHEDULE_TYPE_LABEL: Record<DoctorScheduleType, string> = { counseling: "상담", exam: "검사", notice: "안내" }
/** 알림 프리셋: 시작 몇 분 전 (12-09 결정 E6). 배열: 객체면 숫자 키가 '없음'보다 앞에 온다 */
const REMIND_OPTIONS = [["", "없음"], ["30", "30분 전"], ["60", "1시간 전"], ["1440", "하루 전"]]

// [디자인 없음] 환자 캘린더 일정 추가·수정 팝업 (PatientEventForm.dc.html 이 내보내기에 없음)
// 종류: 상담·안내·검사 (API 가 받는 값만. '진료 예약'은 위 예약 일정 카드의 예약 등록으로 만든다)
export default function PatientEventFormDialog({ patientId, schedule, onClose }: {
    patientId: number; schedule?: DoctorScheduleDTO; onClose: () => void
}) {
    // 기존 알림이 프리셋과 맞으면 그 값, 아니면 'keep' (기존 값 그대로 보낸다)
    const remindMinutes = schedule?.remindAt ? String((Date.parse(schedule.startAt) - Date.parse(schedule.remindAt)) / 60000) : ""
    const initial = {
        scheduleType: schedule?.scheduleType ?? ("counseling" as DoctorScheduleType),
        title: schedule?.title ?? "",
        date: schedule?.startAt.slice(0, 10) ?? "",
        start: schedule ? formatTime(schedule.startAt) : "",
        end: schedule?.endAt ? formatTime(schedule.endAt) : "",
        memo: schedule?.memo ?? "",
        remind: REMIND_OPTIONS.some(([m]) => m === remindMinutes) ? remindMinutes : "keep",
    }
    const [v, setV] = useState(initial)
    const create = useCreatePatientSchedule()
    const update = useUpdatePatientSchedule()
    const mutation = schedule ? update : create
    const dirty = JSON.stringify(v) !== JSON.stringify(initial)

    // 화면 검사 (서버도 400 으로 막는다): 끝 > 시작. 알림은 프리셋이라 늘 시작보다 앞
    const orderError = v.end && v.start && v.end <= v.start ? "끝나는 시각은 시작 시각보다 뒤여야 합니다." : null
    const canSave = v.title.trim() !== "" && v.date !== "" && v.start !== "" && !orderError && !mutation.isPending

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!canSave) return
        const startAt = toKstIso(v.date, v.start)
        const body = {
            scheduleType: v.scheduleType,
            title: v.title.trim(),
            startAt,
            endAt: v.end ? toKstIso(v.date, v.end) : null,   // 종료는 같은 날
            memo: v.memo.trim() || null,
            remindAt: v.remind === "keep" ? schedule?.remindAt ?? null : v.remind ? kstMinusMinutes(startAt, Number(v.remind)) : null,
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
                <Field label="날짜" required>
                    <input type="date" value={v.date} onChange={set("date")} className={FIELD} />
                </Field>
                <div className="grid grid-cols-2 gap-2.5">
                    <Field label="시작" required>
                        <TimeSelect label="시작" placeholder="시각 선택" value={v.start} onChange={(start) => setV({ ...v, start })} />
                    </Field>
                    <Field label="종료">
                        <TimeSelect label="종료" placeholder="없음" value={v.end} onChange={(end) => setV({ ...v, end })} />
                    </Field>
                </div>
                <Field label="메모">
                    <input value={v.memo} onChange={set("memo")} maxLength={255} placeholder="환자에게 보일 설명 (선택)" className={FIELD} />
                </Field>
                <Field label="알림">
                    <select value={v.remind} onChange={set("remind")} className={FIELD}>
                        {REMIND_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        {v.remind === "keep" && schedule?.remindAt && (
                            <option value="keep">기존 값 ({+schedule.remindAt.slice(5, 7)}/{+schedule.remindAt.slice(8, 10)} {formatTime(schedule.remindAt)})</option>
                        )}
                    </select>
                </Field>
            </form>
        </FormDialog>
    )
}
