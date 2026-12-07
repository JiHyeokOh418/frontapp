// mock: 환자 앱 캘린더 일정 (D5). 12-07 디자인 예시를 MOCK_TODAY(11-27) 근처로 옮김
import { DoctorScheduleDTO } from "@/types/doctor/schedule.type"

const schedule = (
    scheduleId: number, patientId: number, scheduleType: DoctorScheduleDTO["scheduleType"],
    title: string, memo: string | null, start: string, end: string | null, editable = true
): DoctorScheduleDTO & { patientId: number } => ({
    scheduleId, patientId, scheduleType, title, memo,
    startAt: `${start}:00+09:00`, endAt: end ? `${end}:00+09:00` : null, remindAt: null,
    appointmentId: null, createdBy: 137, editable,
})

export const patientSchedules: (DoctorScheduleDTO & { patientId: number })[] = [
    schedule(701, 1, "exam", "심리검사 (PHQ-9, GAD-7)", "검사실", "2026-11-30T14:00", "2026-11-30T14:40"),
    schedule(702, 1, "counseling", "상담 안내", "수면 습관 이야기 나누기", "2026-12-02T15:00", "2026-12-02T15:30"),
    schedule(703, 1, "notice", "복약 안내", "아침 식후 복용", "2026-12-04T09:00", null),
]
