"use client"

import { FormEvent, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { apiErrorMessage, useToday } from "@/lib/doctor"
import { useCreateAppointment, useRescheduleAppointment } from "@/hooks/doctor/useAppointment"

type Props =
    | { mode: "create"; patientId: number }
    | { mode: "reschedule"; appointmentId: number | undefined }

// 예약 추가 / 일정 변경 버튼 + 최소 입력 영역 (디자인에 입력 화면이 없어 추가 — 2단계 결정)
// 시각은 +09:00 시간대를 붙여 보낸다 (백엔드 AppointmentCreateDTO). 길이는 서버 기본값(30분, 임의결정 D-22)
export default function AppointmentFormButton(props: Props) {
    const today = useToday()
    const [open, setOpen] = useState(false)
    const create = useCreateAppointment()
    const reschedule = useRescheduleAppointment()
    const mutation = props.mode === "create" ? create : reschedule
    const label = props.mode === "create" ? "예약 추가" : "일정 변경"
    const disabled = props.mode === "reschedule" && props.appointmentId === undefined

    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const value = String(new FormData(e.currentTarget).get("at") ?? "")
        if (!value) return
        const scheduledAt = `${value}:00+09:00`
        const onSuccess = () => setOpen(false)
        if (props.mode === "create") create.mutate({ patientId: props.patientId, scheduledAt }, { onSuccess })
        else if (props.appointmentId !== undefined) reschedule.mutate({ appointmentId: props.appointmentId, body: { scheduledAt } }, { onSuccess })
    }

    return (
        <div className="relative">
            <Button
                size="md"
                variant={props.mode === "create" ? "default" : "outline"}
                disabled={disabled}
                title={disabled ? "변경할 예정 예약이 없습니다" : undefined}
                aria-expanded={open}
                onClick={() => { setOpen(!open); mutation.reset() }}
                className={cn(props.mode === "reschedule" && "border-border-input")}
            >
                {label}
            </Button>
            {open && (
                <form onSubmit={onSubmit} className="absolute top-full right-0 z-10 mt-2 flex w-[260px] origin-top-right animate-ios-pop flex-col gap-2.5 rounded-r12 border border-line bg-white p-4 shadow-popup">
                    <label className="flex flex-col gap-1.5 text-caption font-semibold">
                        {props.mode === "create" ? "예약 일시" : "변경할 일시"}
                        <input name="at" type="datetime-local" required min={`${today}T00:00`} step={1800}
                            className="h-8 rounded-r8 border border-border-input px-2 text-caption font-normal" />
                    </label>
                    {/* 서버 문구 우선 (409 '진료 요청이 연결된 환자예요…'·'같은 시간에 다른 예약이 있습니다.'), 없으면 상태 코드별 문구 */}
                    {mutation.isError && <p className="text-micro text-risk-high">{typeof mutation.error.cause === "string" ? mutation.error.cause : apiErrorMessage(mutation.error)}</p>}
                    <div className="flex justify-end gap-2">
                        <Button size="md" variant="outline" type="button" className="border-border-input" onClick={() => setOpen(false)}>취소</Button>
                        <Button size="md" type="submit" disabled={mutation.isPending}>저장</Button>
                    </div>
                </form>
            )}
        </div>
    )
}
