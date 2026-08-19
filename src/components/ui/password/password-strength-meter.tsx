'use client';

import { CheckIcon, XIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  checkPasswordStrength,
  getPasswordStrengthBarClass,
  getPasswordStrengthLabel,
  getPasswordStrengthScore,
  PASSWORD_REQUIREMENT_COUNT,
} from '@/shared/forms/password/password-strength';

type PasswordStrengthMeterProps = {
  password: string;
  /** Shared id prefix for aria-describedby / labels. */
  id: string;
  className?: string;
};

/**
 * Spacing/size come from globals tokens (`--form-feedback-gap`, `--meter-bar-height`).
 * Change `--spacing` in globals.css to rescale bars, gaps, and related form chrome.
 */
function PasswordStrengthMeter({
  password,
  id,
  className,
}: PasswordStrengthMeterProps) {
  const strength = checkPasswordStrength(password);
  const score = getPasswordStrengthScore(password);
  const descriptionId = `${id}-strength-description`;
  const hasPassword = password.length > 0;

  return (
    <div
      className={cn('flex flex-col gap-(--form-feedback-gap)', className)}
    >
      <div
        role="progressbar"
        aria-label="Fortaleza de la contraseña"
        aria-valuemin={0}
        aria-valuemax={PASSWORD_REQUIREMENT_COUNT}
        aria-valuenow={score}
        className="flex gap-1"
      >
        {Array.from({ length: PASSWORD_REQUIREMENT_COUNT }, (_, index) => (
          <div
            key={index}
            className={cn(
              'h-(--meter-bar-height) flex-1 rounded-full transition-colors duration-200 motion-reduce:transition-none',
              index < score
                ? getPasswordStrengthBarClass(score)
                : 'bg-border',
            )}
          />
        ))}
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <p
          id={descriptionId}
          className="text-xs font-medium leading-4 text-foreground"
        >
          {getPasswordStrengthLabel(score)}
        </p>
        <span className="font-mono text-[0.6875rem] leading-4 text-muted-foreground tabular-nums">
          {score}/{PASSWORD_REQUIREMENT_COUNT}
        </span>
      </div>

      {hasPassword ? (
        <ul
          aria-label="Requisitos de contraseña"
          className="grid gap-1 sm:grid-cols-2"
        >
          {strength.map((requirement) => (
            <li
              key={requirement.id}
              className="flex min-h-5 items-center gap-1.5"
            >
              {requirement.met ? (
                <CheckIcon
                  className="size-3 shrink-0 text-tertiary"
                  aria-hidden
                />
              ) : (
                <XIcon
                  className="size-3 shrink-0 text-muted-foreground/50"
                  aria-hidden
                />
              )}
              <span
                className={cn(
                  'text-[0.6875rem] leading-4 transition-colors duration-200 motion-reduce:transition-none',
                  requirement.met
                    ? 'text-tertiary'
                    : 'text-muted-foreground',
                )}
              >
                {requirement.text}
                <span className="sr-only">
                  {requirement.met
                    ? ' — requisito cumplido'
                    : ' — requisito pendiente'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export { PasswordStrengthMeter };
export type { PasswordStrengthMeterProps };
