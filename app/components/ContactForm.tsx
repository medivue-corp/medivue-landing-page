"use client";

import { useActionState } from "react";
import { sendContactMessage, type ContactState } from "../contact/actions";

const INITIAL: ContactState = { status: "idle", message: "", fields: { fullName: "", email: "", message: "" } };

export default function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessage, INITIAL);

  return (
    // The key remounts the fields after a result, so a success clears them and an error restores what was typed.
    <form className="contact-form" action={action} key={`${state.status}-${state.message}`}>
      <div className="contact-form__field">
        <label htmlFor="contact-full-name">Full name</label>
        <input id="contact-full-name" name="fullName" type="text" autoComplete="name" required maxLength={100} placeholder="Your name" defaultValue={state.fields.fullName} />
      </div>
      <div className="contact-form__field">
        <label htmlFor="contact-email">Email address</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={200} placeholder="you@company.com" defaultValue={state.fields.email} />
      </div>
      <div className="contact-form__field contact-form__field--message">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" rows={5} required maxLength={5000} placeholder="Tell us what you would like to explore with Medivue." defaultValue={state.fields.message} />
      </div>
      {/* Honeypot: invisible to people, tempting to bots. */}
      <div className="contact-form__trap" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="contact-form__footer">
        <div className="contact-form__info">
          <p className="contact-form__status" aria-live="polite" data-status={state.status}>{state.message}</p>
          <ul className="contact-form__links">
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="m4 7.5 8 5.5 8-5.5" />
              </svg>
              <a href="mailto:medivuecorporation@163.com">medivuecorporation@163.com</a>
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17" cy="7" r=".6" fill="currentColor" />
              </svg>
              <a href="https://www.instagram.com/medivueforall/" target="_blank" rel="noopener noreferrer">@medivueforall</a>
            </li>
          </ul>
        </div>
        <button className="button button--dark" type="submit" disabled={pending}>
          {pending ? "Sending…" : <>Send message <span aria-hidden="true">→</span></>}
        </button>
      </div>
    </form>
  );
}
