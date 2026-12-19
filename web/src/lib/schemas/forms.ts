import { z } from 'zod';

const phoneRegex = /^[0-9+\s().-]{8,20}$/;

export const quoteFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).')
    .max(120, 'Họ và tên không vượt quá 120 ký tự.'),
  email: z
    .string()
    .trim()
    .email('Vui lòng nhập địa chỉ email hợp lệ.')
    .max(160, 'Email không vượt quá 160 ký tự.'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Vui lòng nhập số điện thoại hợp lệ (8–20 ký tự).'),
  serviceName: z
    .string()
    .trim()
    .min(1, 'Thiếu tên dịch vụ.'),
  expectedDate: z
    .string()
    .trim()
    .min(1, 'Vui lòng chọn ngày dự kiến tổ chức.'),
  location: z
    .string()
    .trim()
    .min(2, 'Vui lòng nhập địa điểm dự kiến.')
    .max(200, 'Địa điểm không vượt quá 200 ký tự.'),
  guestCount: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập quy mô số khách dự kiến.')
    .max(80, 'Quy mô không vượt quá 80 ký tự.'),
  budget: z
    .string()
    .trim()
    .max(100, 'Ngân sách dự kiến không vượt quá 100 ký tự.')
    .optional()
    .or(z.literal('')),
  notes: z
    .string()
    .trim()
    .min(5, 'Vui lòng mô tả ngắn gọn yêu cầu của bạn (tối thiểu 5 ký tự).')
    .max(2000, 'Yêu cầu thêm không vượt quá 2000 ký tự.'),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export const contactFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).')
    .max(120, 'Họ và tên không vượt quá 120 ký tự.'),
  email: z
    .string()
    .trim()
    .email('Vui lòng nhập địa chỉ email hợp lệ.')
    .max(160, 'Email không vượt quá 160 ký tự.'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Vui lòng nhập số điện thoại hợp lệ (8–20 ký tự).'),
  message: z
    .string()
    .trim()
    .min(10, 'Vui lòng nhập nội dung tin nhắn (tối thiểu 10 ký tự).')
    .max(2000, 'Nội dung không vượt quá 2000 ký tự.'),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
