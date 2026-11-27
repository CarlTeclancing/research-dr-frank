import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import ContentIcon from '../components/ContentIcon';
import PublicLayout from '../components/PublicLayout';
import api from '../utils/api';
import usePageContent from '../hooks/usePageContent';

const getRevealAnimation = (shouldReduceMotion, delay = 0, y = 24) => ({
  initial: shouldReduceMotion ? false : { opacity: 0, y },
  whileInView: shouldReduceMotion ? undefined : { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: {
    duration: 0.65,
    delay,
    ease: 'easeOut',
  },
});

const Field = ({ label, error, children }) => (
  <div>
    <label className="label-light">{label}</label>
    {children}
    {error && (
      <p className="text-xs mt-1" style={{ color: '#dc2626' }}>
        {error}
      </p>
    )}
  </div>
);

export default function ContactPage() {
  const shouldReduceMotion = useReducedMotion();

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { content } = usePageContent('contact');

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Name is required';
    }

    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Valid email is required';
    }

    if (!form.subject.trim()) {
      nextErrors.subject = 'Subject is required';
    }

    if (form.message.length < 20) {
      nextErrors.message = 'Message must be at least 20 characters';
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = validate();

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError('');
    setSubmitting(true);

    try {
      await api.post('/contact', form);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          'Failed to send message. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const hero = content.hero || {};

  const contactItems = Array.isArray(content.contact_items)
    ? content.contact_items
    : [];

  const highlight = content.highlight || {};

  const successMessage = (
    content.success_message || "Thank you, {name}. We'll be in touch shortly."
  ).replace('{name}', form.name || 'there');

  return (
    <PublicLayout>
      {/* HERO */}
      <section className="brand-hero relative pt-40 pb-20 overflow-hidden">
        <motion.div
          className="dot-bg absolute inset-0 opacity-50"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ duration: 1 }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.h1
            className="font-display font-black mb-6 gradient-text"
            style={{ fontSize: 'clamp(2rem,4.5vw,3.5rem)' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          >
            {hero.title}
          </motion.h1>

          <motion.p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: '#475569' }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: 'easeOut' }}
          >
            {hero.description}
          </motion.p>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="public-section py-20">
        <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-5 gap-12">
          {/* CONTACT INFORMATION */}
          <div className="lg:col-span-2 space-y-5">
            <motion.div {...getRevealAnimation(shouldReduceMotion, 0, 20)}>
              <h2
                className="font-display font-bold text-2xl mb-3"
                style={{ color: '#0f172a' }}
              >
                {content.info_title}
              </h2>

              <p
                className="text-sm leading-relaxed"
                style={{ color: '#64748b' }}
              >
                {content.info_description}
              </p>
            </motion.div>

            {/* CONTACT ITEMS */}
            {contactItems.map((item, index) => (
              <motion.div
                key={item.label}
                className="card-flat p-4 flex items-start gap-3"
                style={{ borderColor: `${item.color}25` }}
                {...getRevealAnimation(shouldReduceMotion, index * 0.1, 20)}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { y: -4, transition: { duration: 0.25 } }
                }
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background: item.bg,
                    color: item.color,
                  }}
                >
                  <ContentIcon icon={item.icon} title={item.label} />
                </div>

                <div>
                  <div
                    className="text-xs font-mono font-bold tracking-widest mb-0.5"
                    style={{
                      color: '#94a3b8',
                      letterSpacing: '0.12em',
                    }}
                  >
                    {item.label.toUpperCase()}
                  </div>

                  <div
                    className="text-sm font-medium"
                    style={{ color: '#0f172a' }}
                  >
                    {item.value}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* HIGHLIGHT */}
            <motion.div
              className="card-flat p-5"
              style={{
                background: '#ddf0e8',
                borderColor: '#bbf7d0',
              }}
              {...getRevealAnimation(
                shouldReduceMotion,
                contactItems.length * 0.1,
                20,
              )}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { y: -4, transition: { duration: 0.25 } }
              }
            >
              <h4 className="font-semibold mb-2" style={{ color: '#2b9348' }}>
                {highlight.title}
              </h4>

              <p className="text-sm" style={{ color: '#475569' }}>
                {highlight.description}
              </p>
            </motion.div>
          </div>

          {/* CONTACT FORM */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  className="card-flat p-12 text-center h-full flex flex-col items-center justify-center"
                  style={{
                    minHeight: '400px',
                    background: '#ddf0e8',
                    borderColor: '#bbf7d0',
                  }}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, y: 25, scale: 0.97 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -15 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                >
                  <motion.div
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-5 text-2xl"
                    style={{
                      background: '#c8e6d6',
                      color: '#2b9348',
                    }}
                    initial={
                      shouldReduceMotion ? false : { scale: 0.5, opacity: 0 }
                    }
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.15,
                      ease: 'backOut',
                    }}
                  >
                    OK
                  </motion.div>

                  <h3
                    className="font-display font-bold text-2xl mb-3"
                    style={{ color: '#2b9348' }}
                  >
                    {content.success_title}
                  </h3>

                  <p className="mb-6" style={{ color: '#475569' }}>
                    {successMessage}
                  </p>

                  <motion.button
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: '',
                        email: '',
                        subject: '',
                        message: '',
                      });
                    }}
                    className="btn-outline text-sm"
                    whileHover={
                      shouldReduceMotion ? undefined : { scale: 1.04 }
                    }
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                  >
                    {content.resend_label}
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  className="card-flat p-8"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: 15 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  <h3
                    className="font-display font-semibold text-xl mb-6"
                    style={{ color: '#0f172a' }}
                  >
                    {content.form_title}
                  </h3>

                  <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                    noValidate
                  >
                    {/* SUBMISSION ERROR */}
                    <AnimatePresence>
                      {submitError && (
                        <motion.div
                          className="p-3 rounded-lg text-sm"
                          style={{
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#dc2626',
                          }}
                          initial={
                            shouldReduceMotion
                              ? false
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={
                            shouldReduceMotion
                              ? undefined
                              : { opacity: 0, height: 0 }
                          }
                          transition={{ duration: 0.25 }}
                        >
                          {submitError}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* NAME AND EMAIL */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <motion.div
                        {...getRevealAnimation(shouldReduceMotion, 0, 15)}
                      >
                        <Field label="Full Name" error={errors.name}>
                          <input
                            className="input-light"
                            placeholder="Dr. Jane Smith"
                            value={form.name}
                            onChange={(e) =>
                              setForm({ ...form, name: e.target.value })
                            }
                          />
                        </Field>
                      </motion.div>

                      <motion.div
                        {...getRevealAnimation(shouldReduceMotion, 0.08, 15)}
                      >
                        <Field label="Email Address" error={errors.email}>
                          <input
                            type="email"
                            className="input-light"
                            placeholder="jane@institution.edu"
                            value={form.email}
                            onChange={(e) =>
                              setForm({ ...form, email: e.target.value })
                            }
                          />
                        </Field>
                      </motion.div>
                    </div>

                    {/* SUBJECT */}
                    <motion.div
                      {...getRevealAnimation(shouldReduceMotion, 0.12, 15)}
                    >
                      <Field label="Subject" error={errors.subject}>
                        <input
                          className="input-light"
                          placeholder="Research collaboration inquiry"
                          value={form.subject}
                          onChange={(e) =>
                            setForm({ ...form, subject: e.target.value })
                          }
                        />
                      </Field>
                    </motion.div>

                    {/* MESSAGE */}
                    <motion.div
                      {...getRevealAnimation(shouldReduceMotion, 0.16, 15)}
                    >
                      <Field label="Message" error={errors.message}>
                        <textarea
                          className="textarea-light"
                          placeholder="Describe your project or inquiry in detail..."
                          rows={7}
                          value={form.message}
                          onChange={(e) =>
                            setForm({ ...form, message: e.target.value })
                          }
                        />

                        <p
                          className="text-xs mt-1"
                          style={{ color: '#94a3b8' }}
                        >
                          {form.message.length} characters
                        </p>
                      </Field>
                    </motion.div>

                    {/* SUBMIT BUTTON */}
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full justify-center"
                      style={{
                        opacity: submitting ? 0.7 : 1,
                      }}
                      whileHover={
                        shouldReduceMotion || submitting
                          ? undefined
                          : { scale: 1.015 }
                      }
                      whileTap={
                        shouldReduceMotion || submitting
                          ? undefined
                          : { scale: 0.98 }
                      }
                    >
                      {submitting
                        ? content.submitting_label || 'Sending...'
                        : content.submit_label || 'Send Message ->'}
                    </motion.button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
