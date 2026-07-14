// Unified API response + error format.
// Success:  { success: true,  data, meta? }
// Failure:  { success: false, message, errors? }

export function ok(data = null, meta = undefined) {
  const body = { success: true, data };
  if (meta !== undefined) body.meta = meta;
  return body;
}

export class ApiError extends Error {
  constructor(message, statusCode = 400, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors; // zod-style field errors { field: msg }
  }
  static bad(message = 'Yêu cầu không hợp lệ', errors) { return new ApiError(message, 400, errors); }
  static unauthorized(message = 'Bạn cần đăng nhập') { return new ApiError(message, 401); }
  static forbidden(message = 'Không có quyền') { return new ApiError(message, 403); }
  static notFound(message = 'Không tìm thấy') { return new ApiError(message, 404); }
  static conflict(message = 'Xung đột dữ liệu') { return new ApiError(message, 409); }
}

// Wrap an async route handler so thrown ApiError -> JSON error.
export function route(handler) {
  return async (request, reply) => {
    try {
      return await handler(request, reply);
    } catch (err) {
      if (err instanceof ApiError) {
        return reply.code(err.statusCode).send({ success: false, message: err.message, errors: err.errors });
      }
      request.log.error(err);
      return reply.code(500).send({ success: false, message: 'Lỗi máy chủ, thử lại sau.' });
    }
  };
}
