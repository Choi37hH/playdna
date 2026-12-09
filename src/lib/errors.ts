/** 서비스 계층이 던지는 업무 오류. API 계층이 HTTP 상태 코드로 바꾼다. */
export class AppError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}
export const badRequest = (code: string, msg: string) => new AppError(400, code, msg);
export const unauthorized = (msg = "로그인이 필요합니다.") => new AppError(401, "UNAUTHORIZED", msg);
export const forbidden = (msg = "권한이 없습니다.") => new AppError(403, "FORBIDDEN", msg);
export const notFound = (msg = "찾을 수 없습니다.") => new AppError(404, "NOT_FOUND", msg);
export const conflict = (code: string, msg: string) => new AppError(409, code, msg);
