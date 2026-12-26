import React, { useEffect, useRef, useState } from 'react';
import { HelpTooltip } from '../components/HelpTooltip';
import { initScrollChoreography } from '../motion/scrollEngine';
import { useSillage } from '../store/SillageContext';

export const ContactPage: React.FC = () => {
  const { t, preferences } = useSillage();
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return initScrollChoreography({
      root: mainRef.current,
      reduceMotion: preferences.reduceMotion,
    });
  }, [preferences.reduceMotion]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(t.contact.subjects[0]);
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<{
    name: boolean;
    email: boolean;
    message: boolean;
  }>({ name: false, email: false, message: false });

  const [feedback, setFeedback] = useState<{ text: string; isError: boolean }>({
    text: '',
    isError: false,
  });

  const validate = (nextName: string, nextEmail: string, nextMessage: string) => {
    const nErr = !nextName.trim();
    const eErr = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail.trim());
    const mErr = !nextMessage.trim();

    setErrors({ name: nErr, email: eErr, message: mErr });

    if (nErr || eErr || mErr) {
      setFeedback({
        text: t.contact.feedbackError,
        isError: true,
      });
      return false;
    }

    setFeedback({
      text: t.contact.feedbackSuccess,
      isError: false,
    });
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validate(name, email, message);
  };

  const handlePreviewError = () => {
    setName('');
    setEmail('invalid-email');
    setMessage('');
    validate('', 'invalid-email', '');
  };

  return (
    <main
      ref={mainRef}
      id="main-content"
      tabIndex={-1}
      className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-section focus:outline-none"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-gutter-lg items-start">
        {/* Left Column: Coordinates & Demonstration Notice (5 cols) */}
        <section
          aria-labelledby="contact-coords-heading"
          className="lg:col-span-5 flex flex-col gap-gutter-lg md:gap-gutter-xl lg:pr-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-primary">
              {t.contact.eyebrow}
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              {t.contact.headline}
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty max-w-prose">
              {t.contact.intro}
            </p>
          </div>

          <h2 id="contact-coords-heading" className="sr-only">
            {t.fallbacks.coordinatesHeadingSr}
          </h2>

          <div className="flex flex-col divide-y divide-outline-variant border-t border-b border-outline-variant">
            <div className="py-gutter-sm md:py-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm uppercase text-outline">
                {t.contact.addressLabel}
              </span>
              <span className="font-body text-body-md text-on-surface">
                {t.meta.addressFull}
              </span>
            </div>
            <div className="py-gutter-sm md:py-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm uppercase text-outline">
                {t.contact.hoursLabel}
              </span>
              <span className="font-body text-body-md text-on-surface tabular-nums">
                {t.meta.hoursDesktop}
              </span>
            </div>
            <div className="py-gutter-sm md:py-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm uppercase text-outline">
                {t.contact.directLineLabel}
              </span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {t.meta.directLine}
              </span>
            </div>
          </div>

          {/* Demonstration Notice */}
          <aside className="bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <h3 className="font-mono text-mono-sm uppercase text-primary">
              {t.contact.noticeTitle}
            </h3>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {t.contact.noticeBody}
            </p>
          </aside>
        </section>

        {/* Right Column: Sober Contact Form (6 cols, offset) */}
        <section
          data-gsap-reveal
          aria-labelledby="contact-form-heading"
          className="lg:col-span-6 lg:col-start-7 bg-surface-container-low border border-outline-variant p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-md md:gap-gutter-lg"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs md:pb-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <h2
                id="contact-form-heading"
                className="font-mono text-mono-sm uppercase text-on-surface"
              >
                {t.contact.formTitle}
              </h2>
              <HelpTooltip
                text={t.tooltips.contactForm}
                triggerAriaLabel={t.tooltips.triggerAria}
                align="left"
              />
            </div>
            <button
              type="button"
              onClick={handlePreviewError}
              className="font-mono text-mono-sm uppercase text-primary underline cursor-pointer hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t.contact.previewErrorBtn}
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md md:gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="contact-name"
                className="font-mono text-mono-sm uppercase text-on-surface"
              >
                {t.contact.nameLabel}
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                aria-invalid={errors.name}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: false }));
                }}
                placeholder={t.contact.namePlaceholder}
                className={`w-full px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm bg-surface border rounded-xs font-body text-body-md text-on-surface focus:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  errors.name ? 'border-error' : 'border-outline-variant'
                }`}
              />
              {errors.name && (
                <span id="contact-name-error" role="alert" className="font-mono text-mono-sm text-error">
                  {t.contact.nameError}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="contact-email"
                className="font-mono text-mono-sm uppercase text-on-surface"
              >
                {t.contact.emailLabel}
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                aria-invalid={errors.email}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: false }));
                }}
                placeholder={t.contact.emailPlaceholder}
                className={`w-full px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm bg-surface border rounded-xs font-body text-body-md text-on-surface focus:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  errors.email ? 'border-error' : 'border-outline-variant'
                }`}
              />
              {errors.email && (
                <span id="contact-email-error" role="alert" className="font-mono text-mono-sm text-error">
                  {t.contact.emailError}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="contact-subject"
                className="font-mono text-mono-sm uppercase text-on-surface"
              >
                {t.contact.subjectLabel}
              </label>
              <select
                id="contact-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm bg-surface border border-outline-variant rounded-xs font-body text-body-md text-on-surface focus:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.contact.subjects.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="contact-msg"
                className="font-mono text-mono-sm uppercase text-on-surface"
              >
                {t.contact.messageLabel}
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                value={message}
                aria-invalid={errors.message}
                aria-describedby={errors.message ? 'contact-msg-error' : undefined}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: false }));
                }}
                placeholder={t.contact.messagePlaceholder}
                className={`w-full px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm bg-surface border rounded-xs font-body text-body-md text-on-surface focus:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  errors.message ? 'border-error' : 'border-outline-variant'
                }`}
              />
              {errors.message && (
                <span id="contact-msg-error" role="alert" className="font-mono text-mono-sm text-error">
                  {t.contact.messageError}
                </span>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-gutter-md pt-gutter-sm">
              <span
                role="status"
                aria-live="polite"
                className={`font-mono text-mono-sm ${
                  feedback.isError ? 'text-error' : 'text-on-surface-variant'
                }`}
              >
                {feedback.text}
              </span>
              <button
                type="submit"
                className="w-full sm:w-auto px-gutter-xl py-gutter-md bg-primary text-on-primary rounded-xs font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer hover:bg-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.contact.submitBtn}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
};
