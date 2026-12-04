// 관리자 병원 관리 훅 (A3·A5·A6·A7)
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query"
import {
    assignOwnerApi, getHospitalApi, getHospitalDoctorsApi, getHospitalsApi,
    resumeDoctorApi, resumeHospitalApi, suspendDoctorApi, suspendHospitalApi
} from "@/api/admin/hospital.api"
import { HospitalListQuery } from "@/types/admin/hospital.type"
import { adminKeys, adminRetry, useInvalidateAdmin } from "./useAdmin"

const hospitalKeys = {
    list: (query: HospitalListQuery) => [...adminKeys.all, "hospitals", "list", query] as const,
    detail: (id: number) => [...adminKeys.all, "hospitals", "detail", id] as const,
    doctors: (id: number) => [...adminKeys.all, "hospitals", "doctors", id] as const,
}

export const useHospitals = (query: HospitalListQuery) =>
    useQuery({
        queryKey: hospitalKeys.list(query),
        queryFn: () => getHospitalsApi(query),
        retry: adminRetry,
        placeholderData: keepPreviousData,   // 페이지·검색을 바꾸는 동안 이전 표를 유지 (깜빡임 방지)
    })

// [백엔드 병합 대기] C12. id 가 없으면(A5 병원 정보 없음) 요청하지 않는다
export const useAdminHospital = (id: number | undefined) =>
    useQuery({
        queryKey: hospitalKeys.detail(id ?? 0),
        queryFn: () => getHospitalApi(id as number),
        retry: adminRetry,
        enabled: id !== undefined && Number.isFinite(id),
    })

// [백엔드 병합 대기] C13.
// ponytail: limit=100(백엔드 최대) 한 번만 받는다. 소속 의사가 100명을 넘으면 페이지 나누기 필요
export const useHospitalDoctors = (id: number) =>
    useQuery({
        queryKey: hospitalKeys.doctors(id),
        queryFn: () => getHospitalDoctorsApi(id, 0, 100),
        retry: adminRetry,
        enabled: Number.isFinite(id),
    })

export const useSuspendHospital = () => {
    const onSuccess = useInvalidateAdmin()
    return useMutation({
        mutationFn: ({ id, reason }: { id: number; reason: string }) => suspendHospitalApi(id, { reason }),
        onSuccess,
    })
}

export const useResumeHospital = () => {
    const onSuccess = useInvalidateAdmin()
    return useMutation({ mutationFn: (id: number) => resumeHospitalApi(id), onSuccess })
}

export const useSuspendDoctor = () => {
    const onSuccess = useInvalidateAdmin()
    return useMutation({
        mutationFn: ({ doctorId, reason }: { doctorId: number; reason: string }) => suspendDoctorApi(doctorId, { reason }),
        onSuccess,
    })
}

export const useResumeDoctor = () => {
    const onSuccess = useInvalidateAdmin()
    return useMutation({ mutationFn: (doctorId: number) => resumeDoctorApi(doctorId), onSuccess })
}

export const useAssignOwner = () => {
    const onSuccess = useInvalidateAdmin()
    return useMutation({
        mutationFn: ({ id, doctorId }: { id: number; doctorId: number }) => assignOwnerApi(id, { doctorId }),
        onSuccess,
    })
}
