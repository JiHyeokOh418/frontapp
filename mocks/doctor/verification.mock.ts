// mock: 병원 검색, 내 의사 승인 신청 (D-03·D-04)
import { HospitalDTO, MyVerificationDTO } from "@/types/doctor/verification.type"

export const hospitals: HospitalDTO[] = [
    { hospitalId: 1, name: "마인드 브릿지 정신건강의학과의원", address: "서울특별시 강남구 테헤란로 123", sido: "서울특별시", sigungu: "강남구", hasOwner: true },
    { hospitalId: 2, name: "서울마음 정신건강의학과의원", address: "서울특별시 마포구 양화로 45", sido: "서울특별시", sigungu: "마포구", hasOwner: false },
    { hospitalId: 3, name: "한빛 정신건강의학과의원", address: "경기도 성남시 분당구 정자로 12", sido: "경기도", sigungu: "성남시 분당구", hasOwner: false },
    { hospitalId: 4, name: "온마음 신경정신과의원", address: "부산광역시 해운대구 센텀로 7", sido: "부산광역시", sigungu: "해운대구", hasOwner: false },
    { hospitalId: 5, name: "서울대학교병원", address: "서울특별시 종로구 대학로 101", sido: "서울특별시", sigungu: "종로구", hasOwner: false },
]

// 디자인 D-04 값. 신청 전 화면(D-03)을 보려면 verification 을 null 로 바꾼다
export const myVerification: MyVerificationDTO = {
    verification: {
        id: 1,
        userId: 501,
        userName: "홍길동",
        userEmail: "hongildong@kakao.com",
        hospitalId: 1,
        hospitalName: "마인드 브릿지 정신건강의학과의원",
        licenseNumber: "123456",
        specialty: "정신건강의학과",
        licenseFileUrl: "의사면허증_홍길동.jpg",
        requestType: "doctor",
        status: "pending",
        rejectReason: null,
        reviewedAt: null,
        createdAt: "2026-11-20T10:00:00+09:00",
    },
    reloginRequired: false,
    hospitalHasOwner: true,
}
