'use client';

import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { contactFormSchema, type ContactFormValues } from '@/lib/schemas/forms';

type FieldErrors = Partial<Record<keyof ContactFormValues, string>>;

interface InquiryApiResponse {
  ok: boolean;
  message?: string;
  fieldErrors?: FieldErrors;
}

const INITIAL_VALUES: ContactFormValues = {
  fullName: '',
  email: '',
  phone: '',
  message: '',
};

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);
    setIsSubmitting(true);

    const parsed = contactFormSchema.safeParse(values);

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof ContactFormValues | undefined;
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
          type: 'contact',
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
            'Không thể gửi tin nhắn liên hệ lúc này. Vui lòng thử lại hoặc sử dụng các kênh liên hệ bên cạnh.',
        });
        return;
      }

      setValues(INITIAL_VALUES);
      setStatus({
        tone: 'success',
        message:
          result.message ??
          'Tin nhắn liên hệ của bạn đã được gửi thành công. Chúng tôi sẽ phản hồi trong thời gian sớm nhất.',
      });
    } catch {
      setStatus({
        tone: 'error',
        message:
          'Không thể kết nối tới máy chủ để gửi tin nhắn. Vui lòng kiểm tra mạng hoặc sử dụng các kênh liên hệ bên cạnh.',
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
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="contact-fullName" className="font-label text-label-md text-ink-black">
          Họ và tên <span className="text-flame-red">*</span>
        </label>
        <input
          id="contact-fullName"
          type="text"
          value={values.fullName}
          onChange={(e) => updateField('fullName', e.target.value)}
          placeholder="Nhập họ và tên"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? 'contact-fullName-err' : undefined}
          className={inputClass}
        />
        {errors.fullName ? (
          <p id="contact-fullName-err" className="font-body text-body-sm text-flame-red">
            {errors.fullName}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="contact-email" className="font-label text-label-md text-ink-black">
          Email <span className="text-flame-red">*</span>
        </label>
        <input
          id="contact-email"
          type="email"
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          placeholder="email@congty.vn"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'contact-email-err' : undefined}
          className={inputClass}
        />
        {errors.email ? (
          <p id="contact-email-err" className="font-body text-body-sm text-flame-red">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="sm:col-span-2 flex flex-col gap-1">
        <label htmlFor="contact-phone" className="font-label text-label-md text-ink-black">
          Số điện thoại <span className="text-flame-red">*</span>
        </label>
        <input
          id="contact-phone"
          type="tel"
          value={values.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          placeholder="Nhập số điện thoại"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'contact-phone-err' : undefined}
          className={inputClass}
        />
        {errors.phone ? (
          <p id="contact-phone-err" className="font-body text-body-sm text-flame-red">
            {errors.phone}
          </p>
        ) : null}
      </div>

      <div className="sm:col-span-2 flex flex-col gap-1">
        <label htmlFor="contact-message" className="font-label text-label-md text-ink-black">
          Nội dung tin nhắn <span className="text-flame-red">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={values.message}
          onChange={(e) => updateField('message', e.target.value)}
          placeholder="Chia sẻ yêu cầu, thời gian và quy mô sự kiện dự kiến..."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-err' : undefined}
          className={inputClass}
        />
        {errors.message ? (
          <p id="contact-message-err" className="font-body text-body-sm text-flame-red">
            {errors.message}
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

      <div className="sm:col-span-2 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
        >
          <span>{isSubmitting ? 'Đang gửi...' : 'Gửi mail ngay'}</span>
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
