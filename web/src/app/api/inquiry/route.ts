import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createPublicSupabaseClient } from '@/lib/supabase';
import {
  contactFormSchema,
  quoteFormSchema,
  type ContactFormValues,
  type QuoteFormValues,
} from '@/lib/schemas/forms';

export const runtime = 'nodejs';

const emailSchema = z.string().trim().email();

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatQuoteEmail(data: QuoteFormValues): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `[Báo giá] ${data.serviceName} — ${data.fullName}`;
  const budgetText = data.budget?.trim() ? data.budget.trim() : 'Không cung cấp';

  const rows: [string, string][] = [
    ['Dịch vụ quan tâm', data.serviceName],
    ['Họ và tên', data.fullName],
    ['Email', data.email],
    ['Số điện thoại', data.phone],
    ['Ngày dự kiến', data.expectedDate],
    ['Địa điểm dự kiến', data.location],
    ['Quy mô khách', data.guestCount],
    ['Ngân sách dự kiến', budgetText],
    ['Yêu cầu thêm', data.notes],
  ];

  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border:1px solid #e2e8f0;font-weight:600;background:#f8fafc;width:180px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;white-space:pre-line;">${escapeHtml(val)}</td></tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;line-height:1.5;">
      <h2 style="margin:0 0 12px;color:#0d2149;">Yêu cầu báo giá mới từ website Brotherhood Event</h2>
      <table style="border-collapse:collapse;width:100%;max-width:640px;">
        <tbody>${htmlRows}</tbody>
      </table>
    </div>
  `.trim();

  const text = rows.map(([label, val]) => `${label}: ${val}`).join('\n');
  return { subject, html, text };
}

function formatContactEmail(data: ContactFormValues): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `[Liên hệ] Tin nhắn mới từ ${data.fullName}`;
  const rows: [string, string][] = [
    ['Họ và tên', data.fullName],
    ['Email', data.email],
    ['Số điện thoại', data.phone],
    ['Nội dung tin nhắn', data.message],
  ];

  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border:1px solid #e2e8f0;font-weight:600;background:#f8fafc;width:180px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;white-space:pre-line;">${escapeHtml(val)}</td></tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;line-height:1.5;">
      <h2 style="margin:0 0 12px;color:#0d2149;">Tin nhắn liên hệ mới từ website Brotherhood Event</h2>
      <table style="border-collapse:collapse;width:100%;max-width:640px;">
        <tbody>${htmlRows}</tbody>
      </table>
    </div>
  `.trim();

  const text = rows.map(([label, val]) => `${label}: ${val}`).join('\n');
  return { subject, html, text };
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Dữ liệu gửi lên không đúng định dạng JSON.' },
      { status: 400 },
    );
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return NextResponse.json(
      { ok: false, message: 'Dữ liệu gửi lên không hợp lệ.' },
      { status: 400 },
    );
  }

  const body = rawBody as Record<string, unknown>;

  // Honeypot chống bot tự động
  if (typeof body.honeypot === 'string' && body.honeypot.trim().length > 0) {
    return NextResponse.json(
      { ok: false, message: 'Yêu cầu không hợp lệ.' },
      { status: 400 },
    );
  }

  const inquiryType = body.type;
  if (inquiryType !== 'quote' && inquiryType !== 'contact') {
    return NextResponse.json(
      { ok: false, message: 'Loại biểu mẫu không hợp lệ.' },
      { status: 400 },
    );
  }

  let emailPayload: { subject: string; html: string; text: string };
  let replyToEmail: string;

  if (inquiryType === 'quote') {
    const parsed = quoteFormSchema.safeParse(body.data);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        {
          ok: false,
          message: 'Vui lòng kiểm tra lại các trường thông tin còn thiếu hoặc chưa hợp lệ.',
          fieldErrors,
        },
        { status: 400 },
      );
    }
    emailPayload = formatQuoteEmail(parsed.data);
    replyToEmail = parsed.data.email;
  } else {
    const parsed = contactFormSchema.safeParse(body.data);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        {
          ok: false,
          message: 'Vui lòng kiểm tra lại các trường thông tin còn thiếu hoặc chưa hợp lệ.',
          fieldErrors,
        },
        { status: 400 },
      );
    }
    emailPayload = formatContactEmail(parsed.data);
    replyToEmail = parsed.data.email;
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const resendFromEmail = process.env.RESEND_FROM_EMAIL?.trim();
  if (!resendApiKey || !resendFromEmail) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Dịch vụ gửi email (Resend) chưa được cấu hình trên máy chủ. Vui lòng liên hệ trực tiếp qua các kênh hiển thị trên website.',
      },
      { status: 503 },
    );
  }

  let supabase: ReturnType<typeof createPublicSupabaseClient> = null;
  try {
    supabase = createPublicSupabaseClient();
  } catch {
    supabase = null;
  }

  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Hệ thống chưa kết nối được Supabase để lấy địa chỉ email nhận. Vui lòng liên hệ trực tiếp qua các kênh hiển thị trên website.',
      },
      { status: 503 },
    );
  }

  const { data: settingRow, error: settingError } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'contact_form')
    .maybeSingle();

  if (settingError) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Không thể đọc cấu hình email nhận từ Supabase. Vui lòng thử lại hoặc liên hệ trực tiếp.',
      },
      { status: 502 },
    );
  }

  if (
    !settingRow?.value ||
    typeof settingRow.value !== 'object' ||
    Array.isArray(settingRow.value)
  ) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Chưa có cấu hình email nhận trong trang quản trị. Vui lòng liên hệ trực tiếp qua các kênh hiển thị trên website.',
      },
      { status: 503 },
    );
  }

  const settingValue = settingRow.value as Record<string, unknown>;
  if (settingValue.enabled === false) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Biểu mẫu nhận tin nhắn hiện đang được tạm tắt bởi quản trị viên.',
      },
      { status: 403 },
    );
  }

  const recipientCheck = emailSchema.safeParse(settingValue.recipient_email);
  if (!recipientCheck.success) {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Quản trị viên chưa cấu hình địa chỉ email nhận hợp lệ. Vui lòng liên hệ trực tiếp qua các kênh hiển thị trên website.',
      },
      { status: 503 },
    );
  }

  const ccList = Array.isArray(settingValue.cc)
    ? settingValue.cc
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => emailSchema.safeParse(item).success)
    : [];

  let resendResponse: Response;
  try {
    resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: resendFromEmail,
        to: [recipientCheck.data],
        ...(ccList.length > 0 ? { cc: ccList } : {}),
        reply_to: replyToEmail,
        subject: emailPayload.subject,
        html: emailPayload.html,
        text: emailPayload.text,
      }),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message:
          'Không thể kết nối tới máy chủ gửi email (Resend). Vui lòng thử lại sau hoặc liên hệ trực tiếp.',
      },
      { status: 502 },
    );
  }

  if (!resendResponse.ok) {
    let resendDetail = '';
    try {
      const errJson = (await resendResponse.json()) as { message?: string };
      if (typeof errJson?.message === 'string') {
        resendDetail = errJson.message;
      }
    } catch {
      // ignore parse failure
    }
    console.error('[Resend API error]', resendResponse.status, resendDetail);
    return NextResponse.json(
      {
        ok: false,
        message:
          'Gửi email qua Resend không thành công. Vui lòng kiểm tra cấu hình hoặc liên hệ trực tiếp qua các kênh khác.',
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    message:
      inquiryType === 'quote'
        ? 'Yêu cầu báo giá của bạn đã được gửi thành công. Đội ngũ Brotherhood Event sẽ phản hồi sớm nhất.'
        : 'Tin nhắn liên hệ của bạn đã được gửi thành công. Chúng tôi sẽ phản hồi trong thời gian sớm nhất.',
  });
}
