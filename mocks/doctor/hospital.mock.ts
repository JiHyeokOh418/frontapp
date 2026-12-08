// mock: 병원 관리 (D6). mock 모드의 의사(이은솔)는 오너다 → 테스트 병원에 오너가 없어도 화면을 볼 수 있다
import { VerificationDTO } from "@/types/doctor/verification.type"
import { HospitalMemberDTO } from "@/types/doctor/hospital.type"

const verification = (
    id: number, userName: string, userEmail: string, licenseNumber: string, specialty: string,
    status: VerificationDTO["status"], createdAt: string, licenseFileUrl: string | null
): VerificationDTO => ({
    id, userId: 600 + id, userName, userEmail, hospitalId: 1, hospitalName: "마인드 브릿지 정신건강의학과의원",
    licenseNumber, specialty, licenseFileUrl, status, rejectReason: status === "rejected" ? "면허번호가 확인되지 않습니다." : null,
    reviewedAt: status === "pending" ? null : "2026-11-25T10:00:00", createdAt,
})

export const hospitalVerifications: VerificationDTO[] = [
    verification(11, "한도윤", "doyun.han@example.com", "67890", "신경과", "pending", "2026-11-26T14:20:00", "license_11.pdf"),
    verification(12, "윤서아", "seoa.yoon@example.com", "54321", "가정의학과", "pending", "2026-11-27T09:05:00", null),
    verification(9, "박서진", "seojin.park@example.com", "13579", "정신건강의학과", "approved", "2026-11-20T11:00:00", "license_9.pdf"),
    verification(10, "김태오", "taeo.kim@example.com", "24680", "내과", "rejected", "2026-11-22T16:30:00", "license_10.pdf"),
]

export const hospitalMembers: HospitalMemberDTO[] = [
    {
        doctorId: 137, name: "이은솔", email: "eunsol.lee@example.com", specialty: "정신건강의학과",
        isOwner: true, isSuspended: false, joinedAt: "2026-03-02T09:00:00",
    },
]
