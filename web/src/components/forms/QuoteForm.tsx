'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { quoteFormSchema, type QuoteFormValues } from '@/lib/schemas/forms';

interface QuoteFormProps {
  serviceName: string;
}

type FieldErrors = Partial<Record<keyof QuoteFormValues, string>>;

interface InquiryApiResponse {
  ok: boolean;
  message?: string;
  fieldErrors?: FieldErrors;
}

const INITIAL_VALUES = (serviceName: string): QuoteFormValues => ({
  fullName: '',
  email: '',
  phone: '',
  serviceName,
  expectedDate: '',
  location: '',
  guestCount: '',
  budget: '',
  notes: '',
});

export function QuoteForm({ serviceName }: QuoteFormProps) {
  const [values, setValues] = useState<QuoteFormValues>(() => INITIAL_VALUES(serviceName));
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof QuoteFormValues>(key: K, value: QuoteFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);
    setIsSubmitting(true);

    const parsed = quoteFormSchema.safeParse({
      ...values,
      serviceName,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof QuoteFormValues | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      setIsSubmitting(false);
      return;
    }

    setErrors({});

    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'quote',
          data: parsed.data,
          honeypot,
        }),
      });

      const result = (await response.json()) as InquiryApiResponse;
      if (!response.ok || !result.ok) {
        if (result.fieldErrors) {
          setErrors(result.fieldErrors);
        }
        setStatus({
          tone: 'error',
          message:
            result.message ??
            'Không thể gửi yêu cầu báo giá lúc này. Vui lòng thử lại hoặc liên hệ trực tiếp.',
        });
        return;
      }

      setValues(INITIAL_VALUES(serviceName));
      setStatus({
        tone: 'success',
        message:
          result.message ??
          'Yêu cầu báo giá của bạn đã được gửi thành công. Đội ngũ Brotherhood Event sẽ phản hồi sớm nhất.',
      });
    } catch {
      setStatus({
        tone: 'error',
        message:
          'Không thể kết nối tới máy chủ để gửi yêu cầu. Vui lòng kiểm tra mạng hoặc liên hệ trực tiếp qua các kênh khác.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    'w-full px-4 py-2 rounded border border-border-gray bg-pure-white text-ink-black placeholder:text-muted-gray focus:border-electric-blue focus:ring-2 focus:ring-primary-tint focus:outline-none text-body-md';

  return (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="quote-website">Website</label>
        <input
          id="quote-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="quote-fullName" className="font-label text-label-md text-ink-black">
          Họ và tên <span className="text-flame-red">*</span>
        </label>
        <input
          id="quote-fullName"
          type="text"
          value={values.fullName}
          onChange={(e) => updateField('fullName', e.target.value)}
          placeholder="Nhập họ và tên"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? 'quote-fullName-err' : undefined}
          className={inputClass}
        />
        {errors.fullName ? (
          <p id="quote-fullName-err" className="font-body text-body-sm text-flame-red">
            {errors.fullName}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="quote-email" className="font-label text-label-md text-ink-black">
          Email liên hệ <span className="text-flame-red">*</span>
        </label>
        <input
          id="quote-email"
          type="email"
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          placeholder="email@congty.vn"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'quote-email-err' : undefined}
          className={inputClass}
        />
        {errors.email ? (
          <p id="quote-email-err" className="font-body text-body-sm text-flame-red">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="quote-phone" className="font-label text-label-md text-ink-black">
          Số điện thoại <span className="text-flame-red">*</span>
        </label>
        <input
          id="quote-phone"
          type="tel"
          value={values.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          placeholder="Nhập số điện thoại"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'quote-phone-err' : undefined}
          className={inputClass}
        />
        {errors.phone ? (
          <p id="quote-phone-err" className="font-body text-body-sm text-flame-red">
            {errors.phone}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="quote-serviceName" className="font-label text-label-md text-ink-black">
          Dịch vụ quan tâm
        </label>
        <input
          id="quote-serviceName"
          type="text"
          value={serviceName}
          readOnly
          aria-readonly="true"
          className="w-full px-4 py-2 rounded border border-border-gray bg-cloud-white text-ink-black font-semibold cursor-not-allowed text-body-md"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="quote-expectedDate" className="font-label text-label-md text-ink-black">
          Ngày dự kiến tổ chức <span className="text-flame-red">*</span>
        </label>
        <input
          id="quote-expectedDate"
          type="date"
          value={values.expectedDate}
          onChange={(e) => updateField('expectedDate', e.target.value)}
          aria-invalid={Boolean(errors.expectedDate)}
          aria-describedby={errors.expectedDate ? 'quote-expectedDate-err' : undefined}
          className={inputClass}
        />
        {errors.expectedDate ? (
          <p id="quote-expectedDate-err" className="font-body text-body-sm text-flame-red">
            {errors.expectedDate}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="quote-location" className="font-label text-label-md text-ink-black">
          Địa điểm dự kiến <span className="text-flame-red">*</span>
        </label>
        <input
          id="quote-location"
          type="text"
          value={values.location}
          onChange={(e) => updateField('location', e.target.value)}
          placeholder="Tỉnh/Thành phố hoặc địa điểm cụ thể"
          aria-invalid={Boolean(errors.location)}
          aria-describedby={errors.location ? 'quote-location-err' : undefined}
          className={inputClass}
        />
        {errors.location ? (
          <p id="quote-location-err" className="font-body text-body-sm text-flame-red">
            {errors.location}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="quote-guestCount" className="font-label text-label-md text-ink-black">
          Quy mô (số khách) <span className="text-flame-red">*</span>
        </label>
        <input
          id="quote-guestCount"
          type="text"
          value={values.guestCount}
          onChange={(e) => updateField('guestCount', e.target.value)}
          placeholder="Ví dụ: 300 – 500 khách"
          aria-invalid={Boolean(errors.guestCount)}
          aria-describedby={errors.guestCount ? 'quote-guestCount-err' : undefined}
          className={inputClass}
        />
        {errors.guestCount ? (
          <p id="quote-guestCount-err" className="font-body text-body-sm text-flame-red">
            {errors.guestCount}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="quote-budget" className="font-label text-label-md text-ink-black">
          Ngân sách dự kiến (tùy chọn)
        </label>
        <input
          id="quote-budget"
          type="text"
          value={values.budget ?? ''}
          onChange={(e) => updateField('budget', e.target.value)}
          placeholder="Ví dụ: Theo hạng mục đề xuất"
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-2 flex flex-col gap-1">
        <label htmlFor="quote-notes" className="font-label text-label-md text-ink-black">
          Yêu cầu thêm <span className="text-flame-red">*</span>
        </label>
        <textarea
          id="quote-notes"
          rows={4}
          value={values.notes}
          onChange={(e) => updateField('notes', e.target.value)}
          placeholder="Mô tả mục tiêu sự kiện, các hạng mục cần triển khai..."
          aria-invalid={Boolean(errors.notes)}
          aria-describedby={errors.notes ? 'quote-notes-err' : undefined}
          className={inputClass}
        />
        {errors.notes ? (
          <p id="quote-notes-err" className="font-body text-body-sm text-flame-red">
            {errors.notes}
          </p>
        ) : null}
      </div>

      {status ? (
        <div
          role={status.tone === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={
            status.tone === 'success'
              ? 'sm:col-span-2 rounded-md border border-emerald-500/40 bg-emerald-50 px-4 py-3 flex items-start gap-2 text-emerald-900'
              : 'sm:col-span-2 rounded-md border border-flame-red/40 bg-red-50 px-4 py-3 flex items-start gap-2 text-flame-red'
          }
        >
          {status.tone === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <p className="font-body text-body-sm">{status.message}</p>
        </div>
      ) : null}

      <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
        >
          <span>{isSubmitting ? 'Đang gửi...' : 'Nhận báo giá'}</span>
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
        <Link
          href="/ve-chung-toi#lien-he"
          className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded border border-deep-ocean-blue text-deep-ocean-blue hover:bg-primary-tint font-label text-label-lg transition-colors duration-state-change"
        >
          Liên hệ
        </Link>
      </div>
    </form>
  );
}
