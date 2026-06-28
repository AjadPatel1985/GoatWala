import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import { projectName } from "../constants/branding";
import { submitContact } from "../services/storefront/contactService";
import { extractIndian10Digits, isValidIndianPhone } from "../utils/indianPhone";
import { fullNameValidationMessage, isValidFullName, normalizeFullName } from "../utils/nameValidation";
import { isValidEmailShape } from "../utils/formValidation";
import { Seo } from "../seo/Seo";

const CONTACT_ADDRESS = "Chhatrasal Nagar, Chhatarpur (M.P.) 471001";
const CONTACT_PHONE = "9993576235";
const MAP_QUERY = "Chhatrasal Nagar, Chhatarpur, Madhya Pradesh 471001";
const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&hl=en&z=15&output=embed`;
const MAP_LINK_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;

type ContactFieldErrors = {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
};

function validateContact(
  name: string,
  email: string,
  phone: string,
  subject: string,
  message: string,
): ContactFieldErrors {
  const out: ContactFieldErrors = {};
  if (!isValidFullName(name)) out.name = fullNameValidationMessage("Name");
  const em = email.trim();
  if (!em) out.email = "Enter your email.";
  else if (!isValidEmailShape(em)) out.email = "Enter a valid email address.";
  const digits = extractIndian10Digits(phone);
  if (phone.trim() && !isValidIndianPhone(digits)) out.phone = "Phone number must be exactly 10 digits.";
  if (!subject.trim()) out.subject = "Enter a subject.";
  if (!message.trim()) out.message = "Enter a message.";
  return out;
}

export const Contact = () => {
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});

  /** Prefill from `/contact?order=PH-…` or `?subject=&message=` (e.g. Help with order). */
  useEffect(() => {
    const orderNo = searchParams.get("order");
    const subjectParam = searchParams.get("subject");
    const messageParam = searchParams.get("message");
    if (subjectParam) setSubject(subjectParam);
    else if (orderNo) setSubject(`Question about order ${orderNo}`);
    if (messageParam) setMessage(messageParam);
    else if (orderNo) setMessage(`Regarding order ${orderNo}:\n\n`);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    const next = validateContact(name, email, phone, subject, message);
    if (Object.keys(next).length > 0) {
      setFieldErrors(next);
      return;
    }

    setPending(true);
    try {
      await submitContact({
        name: normalizeFullName(name),
        email: email.trim(),
        phone: phone.trim() ? extractIndian10Digits(phone) : "",
        subject: subject.trim(),
        message: message.trim(),
      });
      toast.success("Thank you — your message was sent. We'll get back to you soon.");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setSubject("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  const inputBorder = (key: keyof ContactFieldErrors) =>
    fieldErrors[key]
      ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
      : "border-slate-200 focus:border-brand-500 focus:ring-brand-500/20";

  return (
    <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <Seo
        title="Contact us"
        description={`Reach the ${projectName} team for farm visits, goat inquiries, or partnerships. We respond as soon as we can.`}
      />
      <h1 className="text-3xl font-semibold text-slate-900">Contact Us</h1>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-slate-900">Questions? Send us an email</h2>

          <form noValidate onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="support-name" className="block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  id="support-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFieldErrors((p) => ({ ...p, name: undefined }));
                  }}
                  aria-invalid={fieldErrors.name ? true : undefined}
                  aria-describedby={fieldErrors.name ? "support-name-error" : undefined}
                  className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${inputBorder("name")}`}
                />
                {fieldErrors.name ? (
                  <p id="support-name-error" className="mt-1 text-sm text-red-600" role="alert">
                    {fieldErrors.name}
                  </p>
                ) : null}
              </div>
              <div className="min-w-0">
                <label htmlFor="support-email" className="block text-sm font-medium text-slate-700">
                  Email *
                </label>
                <input
                  id="support-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFieldErrors((p) => ({ ...p, email: undefined }));
                  }}
                  aria-invalid={fieldErrors.email ? true : undefined}
                  aria-describedby={fieldErrors.email ? "support-email-error" : undefined}
                  className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${inputBorder("email")}`}
                />
                {fieldErrors.email ? (
                  <p id="support-email-error" className="mt-1 text-sm text-red-600" role="alert">
                    {fieldErrors.email}
                  </p>
                ) : null}
              </div>
              <div className="min-w-0">
                <label htmlFor="support-phone" className="block text-sm font-medium text-slate-700">
                  Phone number <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  id="support-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setFieldErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  aria-invalid={fieldErrors.phone ? true : undefined}
                  aria-describedby={fieldErrors.phone ? "support-phone-error" : undefined}
                  className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${inputBorder("phone")}`}
                />
                {fieldErrors.phone ? (
                  <p id="support-phone-error" className="mt-1 text-sm text-red-600" role="alert">
                    {fieldErrors.phone}
                  </p>
                ) : null}
              </div>
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="support-subject" className="block text-sm font-medium text-slate-700">
                  Subject *
                </label>
                <input
                  id="support-subject"
                  name="subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setFieldErrors((p) => ({ ...p, subject: undefined }));
                  }}
                  aria-invalid={fieldErrors.subject ? true : undefined}
                  aria-describedby={fieldErrors.subject ? "support-subject-error" : undefined}
                  className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${inputBorder("subject")}`}
                />
                {fieldErrors.subject ? (
                  <p id="support-subject-error" className="mt-1 text-sm text-red-600" role="alert">
                    {fieldErrors.subject}
                  </p>
                ) : null}
              </div>
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="support-message" className="block text-sm font-medium text-slate-700">
                  Message *
                </label>
                <textarea
                  id="support-message"
                  name="message"
                  rows={6}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setFieldErrors((p) => ({ ...p, message: undefined }));
                  }}
                  aria-invalid={fieldErrors.message ? true : undefined}
                  aria-describedby={fieldErrors.message ? "support-message-error" : undefined}
                  className={`mt-1 w-full min-w-0 rounded-lg border px-3 py-2.5 text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${inputBorder("message")}`}
                />
                {fieldErrors.message ? (
                  <p id="support-message-error" className="mt-1 text-sm text-red-600" role="alert">
                    {fieldErrors.message}
                  </p>
                ) : null}
              </div>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-gold-500 py-3 text-sm font-semibold text-brand-950 shadow-sm hover:bg-gold-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/30 focus-visible:ring-offset-2 disabled:opacity-60 sm:w-auto sm:px-8"
            >
              {pending ? "Sending..." : "Send"}
            </button>
          </form>
        </section>

        <aside className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">{projectName}</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li>{CONTACT_ADDRESS}</li>
            <li>
              <a href={`tel:+91${CONTACT_PHONE}`} className="font-medium text-brand-800 hover:text-brand-900 hover:underline">
                {CONTACT_PHONE}
              </a>
            </li>
          </ul>
          <p className="mt-5 text-sm text-slate-600">
            <span className="font-medium text-slate-800">Working hours:</span>
            <br />
            9:30 AM to 6:00 PM (Mon to Sat)
          </p>

          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <iframe
              title={`${projectName} location on Google Maps`}
              src={MAP_EMBED_URL}
              className="aspect-[4/3] min-h-[220px] w-full border-0 sm:aspect-video"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <a
            href={MAP_LINK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex text-sm font-medium text-brand-800 hover:text-brand-900 hover:underline"
          >
            Open in Google Maps
          </a>
        </aside>
      </div>
    </main>
  );
};
