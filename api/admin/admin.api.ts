// 관리자 확인 (C1)
import { mockResponse, USE_MOCK } from "@/api/client"
import { AdminApiError, adminRequest } from "./request"
import { adminMe, mockAdminAccess } from "@/mocks/admin/admin.mock"
import { AdminMeDTO } from "@/types/admin/admin.type"

// 관리자 확인: GET /admin/me (관리자가 아니면 403 → 관리자 레이아웃이 A2 를 보여 준다)
export const getAdminMeApi = async (): Promise<AdminMeDTO> => {
    if (USE_MOCK) {
        if (!mockAdminAccess.isAdmin) throw new AdminApiError(403, "관리자만 사용할 수 있습니다.")
        return mockResponse(adminMe)
    }
    return adminRequest<AdminMeDTO>("/me")
}
