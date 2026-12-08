// mock: 진료 예약
// 디자인 샘플끼리 날짜가 맞지 않아(메인: 김민준 11.27 진료 중 / 예약 탭: 11.27 없음) 화면별로 배열을 나눈다.
import { AppointmentDetailDTO, DoctorAppointmentDTO, RoomDTO } from "@/types/doctor/appointment.type"

const today = (
    appointmentId: number, time: string, patientId: number, name: string, gender: "male" | "female",
    birthYear: number, visitType: "first" | "return" | null, extra: Partial<DoctorAppointmentDTO>
): DoctorAppointmentDTO => ({
    appointmentId,
    scheduledAt: `2026-11-27T${time}:00+09:00`,
    endAt: null,
    patient: { id: patientId, name, gender, birthDate: `${birthYear}-01-15` },
    visitType,
    kind: "treatment",
    contactMethod: "phone",
    roomId: null,
    roomName: null,
    status: "waiting",
    ...extra,
})

// 메인 '오늘 예약 일정' (2026-11-27)
export const todayAppointments: DoctorAppointmentDTO[] = [
    today(901, "08:00", 7, "오유진", "female", 1974, "return", { roomId: 1, roomName: "진료실01", status: "completed" }),
    today(902, "08:30", 6, "한지호", "male", 1981, "return", { status: "completed" }),
    today(903, "09:00", 1, "김민준", "male", 2003, "return", { kind: "psych_test", status: "in_progress" }),
    today(904, "10:00", 2, "이서연", "female", 1995, null, {}),
    today(905, "11:00", 4, "최도윤", "male", 1989, null, {}),
    today(906, "14:00", 5, "박지우", "female", 1991, "first", {}),
    today(907, "15:30", 3, "정하린", "female", 2007, null, {}),
]

const history = (
    appointmentId: number, at: string, visitType: "first" | "return", status: AppointmentDetailDTO["status"],
    kind: "treatment" | "psych_test" = "treatment"
): AppointmentDetailDTO => ({
    appointmentId,
    scheduledAt: `${at}:00+09:00`,
    endAt: null,
    patient: { id: 1, name: "김민준", gender: "male", birthDate: "2003-01-15" },
    visitType,
    kind,
    contactMethod: "phone",
    roomId: null,
    roomName: null,
    status,
    tests: kind === "psych_test" ? ["phq9", "gad7", "isi"] : null,
    patientNote: null,
    completedAt: status === "completed" ? `${at}:00+09:00` : null,
    changes: [],
})

// 환자 상세 '예약 일정' 탭 (김민준, 총 7건 · 예정 1건)
export const patientAppointments: AppointmentDetailDTO[] = [
    history(801, "2026-11-28T09:00", "return", "booked"),
    history(802, "2026-11-12T10:30", "return", "completed"),
    history(803, "2026-10-28T10:00", "return", "completed"),
    history(804, "2026-10-14T09:00", "return", "completed", "psych_test"),
    history(805, "2026-09-30T14:00", "return", "cancelled"),
    history(806, "2026-09-16T14:00", "return", "completed"),
    history(807, "2026-08-21T11:00", "first", "completed"),
]

// GET /doctor/rooms
export const rooms: RoomDTO[] = [
    { id: 1, name: "진료실 1", roomType: "consult" },
    { id: 2, name: "검사실", roomType: "exam" },
]

// 일정 관리(D1) 달력용 11월 다른 날 예약 (12-07 디자인 예시 이름·종류를 11월로 옮김)
const other = (
    appointmentId: number, at: string, patientId: number, name: string,
    kind: "treatment" | "psych_test", status: AppointmentDetailDTO["status"], roomId: number
): AppointmentDetailDTO => ({
    ...history(appointmentId, at, "return", status, kind),
    patient: { id: patientId, name, gender: null, birthDate: null },
    roomId,
    roomName: rooms.find((r) => r.id === roomId)!.name,
})

export const monthAppointments: AppointmentDetailDTO[] = [
    other(811, "2026-11-24T16:00", 3, "정하린", "treatment", "cancelled", 1),
    other(812, "2026-11-25T10:00", 2, "이서연", "treatment", "completed", 1),
    other(813, "2026-11-26T14:00", 4, "최도윤", "psych_test", "completed", 2),
    other(814, "2026-11-30T09:00", 2, "이서연", "treatment", "booked", 1),
    other(815, "2026-11-30T14:00", 4, "최도윤", "psych_test", "booked", 2),
]
