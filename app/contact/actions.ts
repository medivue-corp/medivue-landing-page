"use server";

import nodemailer from "nodemailer";

export type ContactState = {
  status: "idle" | "success" | "error";
  message: string;
  /** Sent back on an error so the visitor does not lose what they typed. */
  fields: { fullName: string; email: string; message: string };
};

const EMPTY = { fullName: "", email: "", message: "" };
const LIMITS = { fullName: 100, email: 200, message: 5000 };

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Sends a contact-form message to the Medivue inbox(es).
 *
 * Needs these environment variables (see .env.example):
 *   SMTP_USER  the Gmail address the mail is sent from
 *   SMTP_PASS  a Gmail "app password" for that address (never the normal password)
 *   CONTACT_TO comma-separated list of inboxes that receive the messages
 */
export async function sendContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const fields = {
    fullName: String(formData.get("fullName") ?? "").trim().replace(/\s+/g, " "),
    email: String(formData.get("email") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };

  // A hidden field that only bots fill in: pretend it worked and send nothing.
  if (String(formData.get("company") ?? "") !== "") {
    return { status: "success", message: "Thank you. We will be in touch soon.", fields: EMPTY };
  }

  const fail = (message: string): ContactState => ({ status: "error", message, fields });

  if (!fields.fullName || !fields.email || !fields.message) return fail("Please fill in every field.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return fail("Please enter a valid email address.");
  if (
    fields.fullName.length > LIMITS.fullName ||
    fields.email.length > LIMITS.email ||
    fields.message.length > LIMITS.message
  ) {
    return fail("Your message is a little too long. Please shorten it and try again.");
  }

  const { SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
  const recipients = (CONTACT_TO ?? "").split(",").map((address) => address.trim()).filter(Boolean);
  if (!SMTP_USER || !SMTP_PASS || recipients.length === 0) {
    console.error("Contact form: SMTP_USER, SMTP_PASS or CONTACT_TO is not set.");
    return fail("Messages cannot be sent right now. Please email us directly instead.");
  }

  try {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    await transport.sendMail({
      from: `"Medivue website" <${SMTP_USER}>`,
      to: recipients,
      replyTo: `"${fields.fullName.replace(/["\\]/g, "")}" <${fields.email}>`,
      subject: `Medivue inquiry from ${fields.fullName}`,
      text: `Full name: ${fields.fullName}\nEmail: ${fields.email}\n\n${fields.message}`,
      html:
        `<p><strong>Full name:</strong> ${escapeHtml(fields.fullName)}<br>` +
        `<strong>Email:</strong> ${escapeHtml(fields.email)}</p>` +
        `<p style="white-space:pre-wrap">${escapeHtml(fields.message)}</p>`,
    });
  } catch (error) {
    console.error("Contact form: sending failed", error);
    return fail("Something went wrong while sending. Please try again, or email us directly.");
  }

  return { status: "success", message: "Thank you. We will be in touch soon.", fields: EMPTY };
}
