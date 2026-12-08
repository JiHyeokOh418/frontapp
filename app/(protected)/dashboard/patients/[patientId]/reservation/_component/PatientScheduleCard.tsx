"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import EmptyState from "@/components/doctor/EmptyState"
import Skeleton from "@/components/doctor/Skeleton"
import { ConfirmDialog } from "@/app/admin/(console)/_component/Dialog"
import { cn } from "@/lib/utils"
import { adminButton } from "@/app/admin/_component/buttonStyles"
import { apiErrorMessage, formatTime, shiftMonth, weekday } from "@/lib/doctor"
import { useDeletePatientSchedule, usePatientSchedules } from "@/hooks/doctor/useSchedule"
import { DoctorScheduleDTO, DoctorScheduleType } from "@/types/doctor/schedule.type"
import PatientEventFormDialog, { SCHEDULE_TYPE_LABEL } from "./PatientEventFormDialog"

const CHIP_TONE: Record<DoctorScheduleType, string> = {
    counseling: "bg-safe-bg text-safe",
    exam: "bg-exam-bg text-exam-text",
    notice: "bg-tag-bg text-text-sub",
}

/** 12/7 (월) 10:00–10:30 */
const formatRange = (s: DoctorScheduleDTO) => {
    const d = s.startAt
    return `${+d.slice(5, 7)}/${+d.slice(8, 10)} (${weekday(d)}) ${formatTime(d)}${s.endAt ? `–${formatTime(s.endAt)}` : ""}`
}

// D5 '환자 캘린더 일정': 여기서 넣은 상담·안내·검사 일정이 환자 앱 캘린더에 보인다
// [API 없음] 환자가 직접 넣은 개인 일정·진료 예약 일정은 조회되지 않아 '개인 일정(읽기 전용)' 줄은 없다
// 한 달씩 본다 (GET /doctor/patients/{id}/schedules?month=). ‹ › 로 달을 옮긴다
export default function PatientScheduleCard({ patientId, today }: { patientId: number; today: string }) {
    const [month, setMonth] = useState(today.slice(0, 7))
    const { data, isPending, isError, error } = usePatientSchedules(patientId, month)
    const remove = useDeletePatientSchedule()
    const [form, setForm] = useState<{ schedule?: DoctorScheduleDTO } | null>(null)
    const [deleting, setDeleting] = useState<DoctorScheduleDTO | null>(null)

    return (
        <section aria-labelledby="patient-schedule-title" className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 id="patient-schedule-title" className="text-title text-text-strong">환자 캘린더 일정</h2>
                    <p className="mt-1 text-caption text-text-weak">여기서 넣은 일정은 환자 앱 캘린더에 표시됩니다.</p>
                </div>
                <Button size="md" onClick={() => setForm({})}>+ 일정 추가</Button>
            </div>
            <div className="flex items-center gap-2">
                <button type="button" aria-label="이전 달" onClick={() => setMonth(shiftMonth(month, -1))} className={adminButton("secondary", "sm", "w-[30px] px-0")}>‹</button>
                <h3 className="min-w-[88px] text-center text-body-m-bold text-text-strong">{+month.slice(0, 4)}년 {+month.slice(5, 7)}월</h3>
                <button type="button" aria-label="다음 달" onClick={() => setMonth(shiftMonth(month, 1))} className={adminButton("secondary", "sm", "w-[30px] px-0")}>›</button>
                {month !== today.slice(0, 7) && (
                    <button type="button" onClick={() => setMonth(today.slice(0, 7))} className={adminButton("secondary", "sm")}>이번 달</button>
                )}
            </div>

            {isPending && (
                <div aria-label="불러오는 중" aria-busy="true">
                    {Array.from({ length: 3 }, (_, i) => (
                        <div key={i} className="flex items-center gap-3 py-2">
                            <Skeleton className="h-[18px] w-16 rounded-r6" /><Skeleton className="flex-1" /><Skeleton className="w-[120px]" />
                        </div>
                    ))}
                </div>
            )}
            {isError && <p role="alert" className="py-4 text-caption text-risk-high">{apiErrorMessage(error)}</p>}
            {data?.length === 0 && (
                <EmptyState className="py-10" title="이 달에 넣은 일정이 없습니다." description="+ 일정 추가로 상담·검사·안내 일정을 보낼 수 있습니다." />
            )}

            <ul>
                {data?.map((s) => (
                    <li key={s.scheduleId} className="flex items-center gap-3 border-b border-line py-3">
                        <span className={cn("w-16 shrink-0 rounded-r6 py-0.5 text-center text-micro font-semibold", CHIP_TONE[s.scheduleType])}>
                            {SCHEDULE_TYPE_LABEL[s.scheduleType]}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-body-l font-semibold text-text-strong">{s.title}</p>
                            {s.memo && <p className="truncate text-caption text-text-weak">{s.memo}</p>}
                        </div>
                        <span className="w-[140px] shrink-0 text-body-s text-text-body">{formatRange(s)}</span>
                        <div className="flex w-[70px] shrink-0 justify-end gap-2.5">
                            {/* editable: 내가 넣은 상담·안내·검사 일정만 수정·삭제 */}
                            {s.editable && (
                                <>
                                    <button type="button" onClick={() => setForm({ schedule: s })} className="text-caption text-text-sub hover:text-text-strong">수정</button>
                                    <button type="button" onClick={() => { remove.reset(); setDeleting(s) }} className="text-caption text-risk-high">삭제</button>
                                </>
                            )}
                        </div>
                    </li>
                ))}
            </ul>

            {form && <PatientEventFormDialog patientId={patientId} schedule={form.schedule} onClose={() => setForm(null)} />}
            {deleting && (
                <ConfirmDialog
                    title="일정을 삭제할까요?"
                    description={`'${deleting.title}' 일정이 환자 앱 캘린더에서도 사라집니다.`}
                    confirmLabel="삭제"
                    tone="danger"
                    pending={remove.isPending}
                    error={remove.error ? apiErrorMessage(remove.error) : null}
                    onConfirm={() => remove.mutate(deleting.scheduleId, { onSuccess: () => setDeleting(null) })}
                    onClose={() => setDeleting(null)}
                />
            )}
        </section>
    )
}
