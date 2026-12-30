'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { createSupabaseBrowserClient } from '@/modules/auth/supabase-browser';

type AuthMode = 'signIn' | 'signUp';

export function AuthForm() {
  const t = useTranslations('auth');
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isNotConfigured, setIsNotConfigured] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
    setStatusMessage(null);
    setIsNotConfigured(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setIsNotConfigured(false);

    let supabase: ReturnType<typeof createSupabaseBrowserClient>;
    try {
      supabase = createSupabaseBrowserClient();
    } catch {
      setIsNotConfigured(true);
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'signIn') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMessage(error.message || t('errorGeneric'));
          return;
        }
        router.push('/');
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMessage(error.message || t('errorGeneric'));
          return;
        }
        if (data.session) {
          router.push('/onboarding');
          router.refresh();
        } else {
          setStatusMessage(t('checkEmail'));
        }
      }
    } catch {
      setErrorMessage(t('errorGeneric'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="grid gap-6 p-7 sm:p-8">
      <div className="grid gap-1.5">
        <CardTitle className="text-xl tracking-[-0.02em]">
          {mode === 'signIn' ? t('signInTitle') : t('signUpTitle')}
        </CardTitle>
        <CardDescription>{t('subtitle')}</CardDescription>
      </div>

      {/* Mode toggle */}
      <div
        role="tablist"
        aria-label={mode === 'signIn' ? t('signInTitle') : t('signUpTitle')}
        className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--surface-subtle)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signIn'}
          onClick={() => switchMode('signIn')}
          className={`min-h-[44px] rounded-md px-3 text-sm font-medium transition-colors cursor-pointer ${
            mode === 'signIn'
              ? 'bg-[var(--surface-card)] text-[var(--text-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t('signInTab')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signUp'}
          onClick={() => switchMode('signUp')}
          className={`min-h-[44px] rounded-md px-3 text-sm font-medium transition-colors cursor-pointer ${
            mode === 'signUp'
              ? 'bg-[var(--surface-card)] text-[var(--text-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t('signUpTab')}
        </button>
      </div>

      {isNotConfigured && (
        <div
          role="alert"
          className="rounded-lg border border-[var(--status-warning)]/35 bg-[var(--status-warning)]/10 p-3.5 text-sm text-[var(--text-primary)]"
        >
          {t('notConfigured')}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-[var(--status-error)]/35 bg-[var(--status-error)]/10 p-3.5 text-sm text-[var(--text-primary)]"
        >
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[var(--status-success)]/35 bg-[var(--status-success)]/10 p-3.5 text-sm text-[var(--text-primary)]"
        >
          {statusMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        <div className="grid gap-1.5">
          <label
            htmlFor="auth-email"
            className="text-sm font-medium text-[var(--text-primary)]"
          >
            {t('email')}
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('emailPlaceholder')}
            disabled={isSubmitting}
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors hover:border-[var(--text-muted)]/50 disabled:opacity-50"
          />
        </div>

        <div className="grid gap-1.5">
          <label
            htmlFor="auth-password"
            className="text-sm font-medium text-[var(--text-primary)]"
          >
            {t('password')}
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={
              mode === 'signIn' ? 'current-password' : 'new-password'
            }
            required
            minLength={mode === 'signUp' ? 6 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
            aria-describedby={
              mode === 'signUp' ? 'auth-password-hint' : undefined
            }
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors hover:border-[var(--text-muted)]/50 disabled:opacity-50"
          />
          {mode === 'signUp' && (
            <p
              id="auth-password-hint"
              className="text-xs text-[var(--text-muted)]"
            >
              {t('passwordHint')}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || !email.trim() || !password}
          className="mt-2 w-full"
        >
          {isSubmitting
            ? t('submitting')
            : mode === 'signIn'
              ? t('signIn')
              : t('signUp')}
        </Button>
      </form>
    </Card>
  );
}
