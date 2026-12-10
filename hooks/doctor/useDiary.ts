// 환자 마음 일기 조회 훅
import { useQuery } from "@tanstack/react-query"
import { getDiariesApi } from "@/api/doctor/diary.api"
import { errorStatus } from "@/lib/doctor"

// 동의가 없어서 받은 403 은 다시 시도해도 같으므로 재시도하지 않는다
export const useDiaries = (patientId: number, page: { offset?: number; limit?: number } = {}) =>
    useQuery({
        queryKey: ["doctor", "diary", patientId, page],
        queryFn: () => getDiariesApi(patientId, page),
        retry: (count, error) => errorStatus(error) !== "403" && count < 3,
    })
