// 백엔드가 소셜 로그인 실패 시 /login?error=... 로 넘기는 코드 → 보여줄 문구
// 의사 로그인(D-01)과 관리자 로그인(A1)이 같이 쓴다
export const LOGIN_ERROR_MESSAGES: Record<string, string> = {
    patient_account: "환자 앱으로 가입한 계정은 의사 웹에서 쓸 수 없어요. 다른 소셜 계정으로 의사 회원가입을 해 주세요.",
    cancelled: "로그인을 취소했어요.",
    social_info_missing: "이메일 제공에 동의해야 가입할 수 있어요. 다시 시도해 주세요.",
    login_failed: "로그인 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
}

// 모르는 코드가 오면 login_failed 문구를 보여 준다
export const loginErrorMessage = (code: string | null) =>
    code ? (LOGIN_ERROR_MESSAGES[code] ?? LOGIN_ERROR_MESSAGES.login_failed) : null
