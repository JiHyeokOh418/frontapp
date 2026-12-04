// mock: 관리자 웹 (디자인 '마인드브릿지 관리자 웹' 샘플 값)
// api/admin/* 의 mock 분기가 이 배열을 직접 바꿔 승인·반려·정지·해제·오너 변경이 화면에 반영된다 (새로고침하면 처음 값)
import { AdminMeDTO } from "@/types/admin/admin.type"
import { AdminVerificationDTO } from "@/types/admin/verification.type"
import { AdminHospitalDTO, HospitalDoctorDTO } from "@/types/admin/hospital.type"

/** A2(권한 없음)를 mock 으로 보려면 false 로 바꾼다 */
export const mockAdminAccess = { isAdmin: true }

export const adminMe: AdminMeDTO = { adminId: 1, userId: 1, name: "관리자", email: "admin@example.com" }

const PSY = "정신건강의학과"

// 병원 24곳 (A6 디자인 표 8곳 + 페이지 확인용 16곳). 오너·소속 의사 수는 아래 hospitalDoctors 로 맞춘다
export const adminHospitals: AdminHospitalDTO[] = [
    { hospitalId: 1, name: "가나다정신건강의학과의원", address: "서울시 OO구 OO로 12", ownerId: 109, ownerName: "조의사", doctorCount: 4, isSuspended: false },
    { hospitalId: 2, name: "마바사정신건강의학과의원", address: "서울시 OO구 OO대로 34", ownerId: 108, ownerName: "강의사", doctorCount: 3, isSuspended: false },
    { hospitalId: 3, name: "아자차정신건강의학과의원", address: "경기도 OO시 OO로 56", ownerId: null, ownerName: null, doctorCount: 1, isSuspended: false },
    { hospitalId: 4, name: "카타파정신건강의학과의원", address: "서울시 OO구 OO길 7", ownerId: 114, ownerName: "신의사", doctorCount: 2, isSuspended: true },
    { hospitalId: 5, name: "나나정신건강의학과의원", address: "서울시 OO구 OO로 89", ownerId: 115, ownerName: "배의사", doctorCount: 5, isSuspended: false },
    { hospitalId: 6, name: "다다정신건강의학과의원", address: "인천시 OO구 OO로 10", ownerId: null, ownerName: null, doctorCount: 0, isSuspended: false },
    { hospitalId: 7, name: "라라정신건강의학과의원", address: "서울시 OO구 OO로 23", ownerId: 116, ownerName: "임의사", doctorCount: 2, isSuspended: false },
    { hospitalId: 8, name: "가가정신건강의학과의원", address: "부산시 OO구 OO로 45", ownerId: 117, ownerName: "하의사", doctorCount: 3, isSuspended: false },
    // 페이지 넘김 확인용 (디자인 '등록된 병원 24곳'). 소속 의사·오너 없음
    ...["고운", "늘봄", "다온", "라온", "마루", "바름", "사랑", "아름", "온새미", "자람", "차오름", "키움", "토닥", "포근", "한결", "해밀"]
        .map((prefix, i): AdminHospitalDTO => ({
            hospitalId: 9 + i, name: `${prefix}정신건강의학과의원`, address: `서울시 OO구 OO로 ${100 + i}`,
            ownerId: null, ownerName: null, doctorCount: 0, isSuspended: false,
        })),
]

const doctor = (doctorId: number, name: string, email: string, extra: Partial<HospitalDoctorDTO> = {}): HospitalDoctorDTO => ({
    doctorId, name, email: `doctor.${email}@example.com`, specialty: PSY, isOwner: false, isSuspended: false,
    joinedAt: "2026-10-01T10:00:00+09:00", ...extra,
})

// 병원별 소속 의사 (A7). 가나다 병원은 디자인 값 그대로
export const hospitalDoctors: Record<number, HospitalDoctorDTO[]> = {
    1: [
        doctor(109, "조의사", "jo", { isOwner: true, joinedAt: "2026-11-06T10:00:00+09:00" }),
        doctor(107, "오의사", "oh", { joinedAt: "2026-11-21T10:00:00+09:00" }),
        doctor(113, "서의사", "seo", { isSuspended: true }),
        doctor(110, "문의사", "moon", { joinedAt: "2026-10-31T10:00:00+09:00" }),
    ],
    2: [doctor(108, "강의사", "kang", { isOwner: true }), doctor(121, "구의사", "koo"), doctor(122, "노의사", "noh")],
    3: [doctor(123, "도의사", "do")],
    4: [doctor(114, "신의사", "shin", { isOwner: true }), doctor(124, "마의사", "ma")],
    5: [
        doctor(115, "배의사", "bae", { isOwner: true }), doctor(125, "백의사", "baek"), doctor(126, "송의사", "song"),
        doctor(127, "유의사", "yu"), doctor(128, "장의사", "jang"),
    ],
    6: [],
    7: [doctor(116, "임의사", "lim", { isOwner: true }), doctor(129, "전의사", "jeon")],
    8: [doctor(117, "하의사", "ha", { isOwner: true }), doctor(130, "천의사", "cheon"), doctor(131, "추의사", "choo")],
    ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [9 + i, []])),
}

const hospitalName = (id: number) => adminHospitals.find((h) => h.hospitalId === id)?.name ?? null

const verification = (
    id: number, userId: number, name: string, email: string, hospitalId: number, requestType: AdminVerificationDTO["requestType"],
    licenseNumber: string, createdAt: string, extra: Partial<AdminVerificationDTO> = {}
): AdminVerificationDTO => ({
    id, userId, userName: name, userEmail: `doctor.${email}@example.com`, hospitalId, hospitalName: hospitalName(hospitalId),
    requestType, licenseNumber, specialty: PSY, licenseFileUrl: null, employmentFileUrl: null,
    status: "pending", rejectReason: null, reviewedAt: null, createdAt: `${createdAt}T10:00:00+09:00`, ...extra,
})

const reviewed = (status: "approved" | "rejected", date: string, rejectReason: string | null = null) => ({
    status, reviewedAt: `${date}T15:00:00+09:00`, rejectReason,
})

// 승인 신청 13건 (A4 대기 6 · 승인 4 · 반려 3). 김의사는 10-14 반려 후 다시 신청 (A5 이전 신청 이력)
export const adminVerifications: AdminVerificationDTO[] = [
    verification(1, 101, "김의사", "kim", 1, "doctor", "12345", "2026-12-01"),
    verification(2, 102, "이의사", "lee", 2, "owner", "23456", "2026-11-30", { createdAt: "2026-11-30T11:00:00+09:00" }),
    verification(3, 103, "박의사", "park", 3, "owner", "34567", "2026-11-30"),
    verification(4, 104, "최의사", "choi", 1, "doctor", "45678", "2026-11-29"),
    verification(5, 105, "정의사", "jung", 5, "doctor", "56789", "2026-11-28"),
    verification(6, 106, "윤의사", "yoon", 2, "doctor", "67890", "2026-11-27"),
    verification(7, 107, "오의사", "oh", 1, "doctor", "11223", "2026-11-20", reviewed("approved", "2026-11-21")),
    verification(8, 108, "강의사", "kang", 2, "owner", "22334", "2026-11-12", reviewed("approved", "2026-11-13")),
    verification(9, 109, "조의사", "jo", 1, "owner", "33445", "2026-11-05", reviewed("approved", "2026-11-06")),
    verification(10, 110, "문의사", "moon", 1, "doctor", "44556", "2026-10-30", reviewed("approved", "2026-10-31")),
    verification(11, 111, "남의사", "nam", 6, "owner", "55667", "2026-11-18", reviewed("rejected", "2026-11-19", "재직증명서에 병원 직인이 없어요.")),
    verification(12, 112, "류의사", "ryu", 7, "doctor", "66778", "2026-11-02", reviewed("rejected", "2026-11-03", "신청한 이름과 면허 사본의 이름이 달라요.")),
    verification(13, 101, "김의사", "kim", 1, "doctor", "12345", "2026-10-14",
        reviewed("rejected", "2026-10-15", "면허 사본이 흐려서 면허 번호를 확인할 수 없어요. 선명한 사본으로 다시 신청해 주세요.")),
]
