import { z } from 'zod';
import { ApiError } from './response.js';

// Validate request body/query with a zod schema.
// On failure -> ApiError with field errors.
export function validate(schema, data) {
  const res = schema.safeParse(data);
  if (!res.success) {
    const errors = {};
    for (const issue of res.error.issues) {
      errors[issue.path.join('.') || '_'] = issue.message;
    }
    throw new ApiError('Dữ liệu không hợp lệ', 400, errors);
  }
  return res.data;
}

export { z };
