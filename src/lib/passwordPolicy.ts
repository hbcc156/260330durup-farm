/** 관리자 비밀번호: 숫자 + 영문 + 특수문자, 8자 이상 */

const RE_DIGIT = /\d/;
const RE_LETTER = /[A-Za-z]/;
/** 일반적으로 쓰는 특수문자 범위 (공백 제외) */
const RE_SPECIAL = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;

export const ADMIN_PASSWORD_MIN_LENGTH = 8;

export function validateStrongPassword(pw: string): { ok: boolean; message: string } {
  const s = pw.trim();
  if (s.length < ADMIN_PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      message: `비밀번호는 ${ADMIN_PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`,
    };
  }
  if (!RE_DIGIT.test(s)) {
    return { ok: false, message: "비밀번호에 숫자를 포함해 주세요." };
  }
  if (!RE_LETTER.test(s)) {
    return { ok: false, message: "비밀번호에 영문을 포함해 주세요." };
  }
  if (!RE_SPECIAL.test(s)) {
    return { ok: false, message: "비밀번호에 특수문자를 포함해 주세요." };
  }
  return { ok: true, message: "" };
}
