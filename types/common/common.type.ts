// 기존 auth 코드(AuthHydration)가 data 를 타입 없이 쓰고 있어 기본값 any 를 유지한다
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ApiResponseDTO<T = any>{
    success: boolean;
    message: string;
    data: T | null;
}

// 페이지 목록 응답 (backapp common_schema.PageResponseDTO)
export interface PageResponseDTO<T> {
    totalCount: number;
    totalPages: number;
    offset: number;
    limit: number;
    items: T[] | null;
}
