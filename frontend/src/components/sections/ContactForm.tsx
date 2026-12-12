import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, Loader2, Send } from 'lucide-react';
import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { contactForm } from '@/data/contact';
import { ApiError, postJson } from '@/lib/api';
import { cn } from '@/lib/cn';
import { EASE_EXPO } from '@/lib/motion';

type FieldName = 'name' | 'email' | 'message';
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;
type Status = 'idle' | 'sending' | 'success' | 'error';

interface ContactPayload extends Values {
  /** Honeypot: pessoas não veem; bots costumam preencher. */
  website: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const { limits, errors: messages } = contactForm;

/** Mesmas regras do schema Pydantic do back-end. */
function validate(values: Values): Errors {
  const errors: Errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) errors.name = messages.nameRequired;
  else if (name.length < limits.nameMin) errors.name = messages.nameShort;

  if (!email) errors.email = messages.emailRequired;
  else if (!EMAIL_PATTERN.test(email)) errors.email = messages.emailInvalid;

  if (message.length < limits.messageMin) errors.message = messages.messageShort;
  else if (message.length > limits.messageMax) errors.message = messages.messageLong;

  return errors;
}

const emptyValues: Values = { name: '', email: '', message: '' };

export function ContactForm() {
  const formId = useId();
  const [values, setValues] = useState<Values>(emptyValues);
  const [honeypot, setHoneypot] = useState('');
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');

  const errors = validate(values);
  const visibleError = (field: FieldName) => (touched[field] ? errors[field] : undefined);

  // Depois do sucesso, o botão volta ao normal sozinho.
  useEffect(() => {
    if (status !== 'success') return;
    const timer = window.setTimeout(() => setStatus('idle'), 4000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const onChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const field = event.target.name as FieldName;
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
    if (status === 'error') setStatus('idle');
  };

  const onBlur = (field: FieldName) => setTouched((prev) => ({ ...prev, [field]: true }));

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errors).length > 0 || status === 'sending') {
      // Foca o primeiro campo inválido.
      const first = (['name', 'email', 'message'] as const).find((f) => errors[f]);
      if (first) document.getElementById(`${formId}-${first}`)?.focus();
      return;
    }

    setStatus('sending');
    setServerError('');
    try {
      await postJson<ContactPayload, { ok: boolean }>('/api/contact', {
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
        website: honeypot,
      });
      setStatus('success');
      setValues(emptyValues);
      setTouched({});
    } catch (error) {
      setServerError(error instanceof ApiError ? error.message : messages.generic);
      setStatus('error');
    }
  };

  return (
    <form noValidate onSubmit={onSubmit} aria-label={contactForm.legend} className="space-y-5">
      <Field
        id={`${formId}-name`}
        name="name"
        label={contactForm.fields.name.label}
        placeholder={contactForm.fields.name.placeholder}
        value={values.name}
        error={visibleError('name')}
        onChange={onChange}
        onBlur={() => onBlur('name')}
        autoComplete="name"
        maxLength={limits.nameMax}
      />
      <Field
        id={`${formId}-email`}
        name="email"
        type="email"
        label={contactForm.fields.email.label}
        placeholder={contactForm.fields.email.placeholder}
        value={values.email}
        error={visibleError('email')}
        onChange={onChange}
        onBlur={() => onBlur('email')}
        autoComplete="email"
        maxLength={254}
      />
      <Field
        id={`${formId}-message`}
        name="message"
        multiline
        label={contactForm.fields.message.label}
        placeholder={contactForm.fields.message.placeholder}
        value={values.message}
        error={visibleError('message')}
        onChange={onChange}
        onBlur={() => onBlur('message')}
        maxLength={limits.messageMax}
        counter={`${values.message.trim().length}/${limits.messageMax}`}
      />

      {/* Honeypot fora da tela e fora da ordem de tabulação. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${formId}-website`}>{contactForm.honeypotLabel}</label>
        <input
          id={`${formId}-website`}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center">
        <SubmitButton status={status} />
        <p role="status" aria-live="polite" className="min-h-[1.5em] text-sm">
          {status === 'success' ? (
            <span className="font-medium text-pass">{contactForm.success}</span>
          ) : null}
          {status === 'error' ? (
            <span className="flex items-start gap-2 font-medium text-fail">
              <AlertCircle aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
              {serverError}
            </span>
          ) : null}
        </p>
      </div>
    </form>
  );
}

function SubmitButton({ status }: { status: Status }) {
  const swap = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.25, ease: EASE_EXPO },
  };

  return (
    <button
      type="submit"
      disabled={status === 'sending'}
      aria-busy={status === 'sending'}
      className={cn(
        buttonClasses({ size: 'lg' }),
        'min-w-[13.5rem] shrink-0 overflow-hidden whitespace-nowrap',
        status === 'success' && 'bg-pass text-white',
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {status === 'sending' ? (
          <motion.span key="sending" className="flex items-center gap-2.5" {...swap}>
            <Loader2 aria-hidden="true" size={18} className="animate-spin" />
            {contactForm.sending}
          </motion.span>
        ) : status === 'success' ? (
          <motion.span
            key="success"
            className="flex items-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 16 }}
          >
            <Check aria-hidden="true" size={24} strokeWidth={3} />
            <span className="sr-only">{contactForm.success}</span>
          </motion.span>
        ) : (
          <motion.span key="idle" className="flex items-center gap-2.5" {...swap}>
            {contactForm.submit}
            <Send aria-hidden="true" size={17} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

interface FieldProps {
  id: string;
  name: FieldName;
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  type?: string;
  multiline?: boolean;
  autoComplete?: string;
  maxLength: number;
  counter?: string;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur: () => void;
}

function Field({ id, label, error, multiline, counter, type = 'text', ...inputProps }: FieldProps) {
  const errorId = `${id}-error`;
  const className = cn(
    'w-full border-2 bg-white px-4 py-3 text-ink placeholder:text-ink/40',
    'transition-shadow duration-150 focus:outline-none focus-visible:outline-none',
    'focus:shadow-[4px_4px_0_0_#FFC21A]',
    error ? 'border-fail' : 'border-ink',
  );
  const shared = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
    required: true,
    className,
    ...inputProps,
  };

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label htmlFor={id} className="label-mono font-bold">
          {label}
        </label>
        {counter ? <span className="label-mono text-ink/55">{counter}</span> : null}
      </div>
      {multiline ? (
        <textarea rows={6} {...shared} className={cn(className, 'resize-y')} />
      ) : (
        <input type={type} {...shared} />
      )}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            id={errorId}
            className="mt-2 text-sm font-medium text-fail"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
