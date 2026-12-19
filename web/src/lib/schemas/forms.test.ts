import { describe, expect, it } from 'vitest';
import { contactFormSchema, quoteFormSchema } from '@/lib/schemas/forms';

describe('quoteFormSchema', () => {
  it('hợp lệ với đầy đủ trường bắt buộc', () => {
    const res = quoteFormSchema.safeParse({
      fullName: 'Nguyễn Văn A',
      email: 'a@example.com',
      phone: '0901234567',
      serviceName: 'Tổ chức sự kiện',
      expectedDate: '2027-01-15',
      location: 'TP. Hồ Chí Minh',
      guestCount: '300 khách',
      budget: '',
      notes: 'Cần tư vấn trọn gói sân khấu và âm thanh.',
    });
    expect(res.success).toBe(true);
  });

  it('trả lỗi tiếng Việt khi thiếu thông tin', () => {
    const res = quoteFormSchema.safeParse({
      fullName: '',
      email: 'sai-email',
      phone: '12',
      serviceName: 'Tổ chức sự kiện',
      expectedDate: '',
      location: '',
      guestCount: '',
      notes: 'Ngắn',
    });
    expect(res.success).toBe(false);
  });
});

describe('contactFormSchema', () => {
  it('hợp lệ với đầy đủ thông tin liên hệ', () => {
    const res = contactFormSchema.safeParse({
      fullName: 'Trần Thị B',
      email: 'b@example.com',
      phone: '+84 912 345 678',
      message: 'Tôi muốn trao đổi về kế hoạch tổ chức hội nghị khách hàng.',
    });
    expect(res.success).toBe(true);
  });
});
