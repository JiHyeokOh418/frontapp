// 관리 메모 훅. 보내기 성공 → 메모 목록을 다시 조회
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createMemoApi, deleteMemoApi, getPatientMemosApi, updateMemoApi } from "@/api/doctor/memo.api"
import { MemoCreateDTO, MemoUpdateDTO } from "@/types/doctor/memo.type"

const memoKeys = { all: ["doctor", "memos"] as const }

export const usePatientMemos = (patientId: number) =>
    useQuery({ queryKey: [...memoKeys.all, patientId], queryFn: () => getPatientMemosApi(patientId) })

const useInvalidateMemos = () => {
    const queryClient = useQueryClient()
    return () => queryClient.invalidateQueries({ queryKey: memoKeys.all })
}

export const useCreateMemo = () => {
    const onSuccess = useInvalidateMemos()
    return useMutation({
        mutationFn: ({ patientId, body }: { patientId: number; body: MemoCreateDTO }) => createMemoApi(patientId, body),
        onSuccess,
    })
}

// 디자인에 버튼 없음 → 훅만
export const useUpdateMemo = () => {
    const onSuccess = useInvalidateMemos()
    return useMutation({
        mutationFn: ({ memoId, body }: { memoId: number; body: MemoUpdateDTO }) => updateMemoApi(memoId, body),
        onSuccess,
    })
}

// 디자인에 버튼 없음 → 훅만
export const useDeleteMemo = () => {
    const onSuccess = useInvalidateMemos()
    return useMutation({ mutationFn: (memoId: number) => deleteMemoApi(memoId), onSuccess })
}
