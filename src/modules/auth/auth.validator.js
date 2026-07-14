import { z } from '../../lib/validate.js';

export const loginSchema = z.object({
  email: z.string().email('Email không đúng định dạng'),
  password: z.string().min(6, 'Mật khẩu phải tối thiểu 6 ký tự'),
});

export const registerSchema = z.object({
  email: z.string().email('Email không đúng định dạng'),
  password: z.string().min(6, 'Mật khẩu phải tối thiểu 6 ký tự'),
  full_name: z.string().min(2, 'Họ tên tối thiểu 2 ký tự').max(120),
});

export const addressSchema = z.object({
  full_name: z.string().min(2).max(120),
  phone: z.string().min(6).max(20),
  address_line: z.string().min(5).max(255),
  ward: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  country: z.string().max(60).optional(),
  is_default: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  full_name: z.string().min(2, 'Họ tên tối thiểu 2 ký tự').max(120).optional(),
  phone: z.string().min(8, 'Số điện thoại tối thiểu 8 chữ số').max(20).optional().nullable(),
  avatar: z.string().url('Avatar URL không hợp lệ').max(512).optional().nullable().or(z.literal('')),
});
