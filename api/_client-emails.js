// Confirmation emails sent to the person who filled a form on the website.
// They are built here, on the server, from a fixed template plus the escaped form
// fields. The browser only says which template to use, so /api/send-email cannot be
// used to send arbitrary content to arbitrary addresses.

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const clean = (value, maxLength) => escapeHtml(String(value ?? "").trim().slice(0, maxLength));

const EMAIL_PATTERN = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Z0-9-]+\.)+[A-Z]{2,}$/i;

export const isValidRecipient = (email) => {
  const value = String(email || "").trim();
  return value.length <= 254 && EMAIL_PATTERN.test(value) && !value.includes("..");
};

const TEMPLATES = {
  contact: {
    subject: "The House has received your Message!",
    allowPdfAttachment: false,
    html: ({ name, message }) => `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a; background-color: #ffffff; padding: 40px 20px;">
        <p style="font-size: 16px; margin-bottom: 20px;">Hi ${name},</p>
        <p style="font-size: 16px; margin-bottom: 20px;">Thank you for reaching out to PurpleBlue House.</p>
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">We have received your enquiry and are reviewing the details you shared. Our team will get back to you shortly to explore how we can help move your idea forward with clarity, creativity, and purpose.</p>
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">In the meantime, explore our work and discover how we have helped breakthrough ideas find their voice: <a href="https://www.purplebluehouse.com/work" style="color: #6865FA; text-decoration: none;">Explore Our Work</a></p>
        <p style="font-size: 16px; margin-bottom: 10px;">For your reference, here is a copy of your message:</p>
        <blockquote style="margin: 0 0 20px 0; padding: 15px 20px; border-left: 3px solid #e5e7eb; background-color: #f9fafb; font-size: 15px; font-style: italic; color: #4b5563; white-space: pre-wrap;">"${message}"</blockquote>
        <p style="font-size: 16px; margin-bottom: 5px;">Warmly,</p>
        <p style="font-size: 16px; margin-bottom: 0;">Team PurpleBlue House</p>
      </div>
    `,
  },
  blueprint: {
    subject: "Your Brand Strategy Blue Print by PurpleBlue House",
    allowPdfAttachment: true,
    html: ({ name, company, year }) => `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; background-color: #f4f4f5; margin: 0; padding: 40px 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
          <!-- Header -->
          <div style="background-color: #010836; padding: 40px 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600;">Your Brand Strategy Blueprint</h1>
            <p style="color: #94a3b8; margin: 10px 0 0 0; font-size: 14px;">Customized Blueprint for ${company}</p>
          </div>
          
          <!-- Content -->
          <div style="padding: 40px 30px;">
            <p style="color: #334155; font-size: 16px; margin-bottom: 20px;">Hello. Namaste. ${name},</p>
            <p style="color: #475569; font-size: 15px; line-height: 1.6; margin-bottom: 20px;">
              Thank you for completing the PurpleBlue House Scope Builder.<br/>
              Based on your responses, we've prepared your Brand Strategy Blueprint, a personalised assessment of your brand's current position, key opportunities, and the strategic initiatives that can help accelerate its next phase of growth.
            </p>
            <p style="color: #475569; font-size: 15px; line-height: 1.6; margin-bottom: 20px;">
              You'll find your Brand Strategy Blueprint attached to this email. We hope it provides valuable clarity as you evaluate your brand's next steps.
            </p>
            <p style="color: #475569; font-size: 15px; line-height: 1.6; margin-bottom: 30px;">
              Our team will review your Brand Strategy Blueprint and reach out shortly to discuss the recommendations, answer any questions, and explore the most relevant path forward for your brand. In the meantime, explore our work at <a href="https://purplebluehouse.com/work" style="color: #6865fa; text-decoration: underline;">our case studies</a>.
            </p>
            <p style="color: #334155; font-size: 15px; line-height: 1.6; margin-bottom: 0;">
              Warm Regards,<br/>
              Team PurpleBlue House
            </p>
          </div>
          
          <!-- Footer -->
          <div style="background-color: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #94a3b8; font-size: 12px;">© ${year} PurpleBlue House. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  },
};

/**
 * Builds a confirmation email from a request's `clientEmail` object.
 * @returns {{to: string, subject: string, html: string, attachments: Array}|{error: string}}
 */
export function buildClientEmail(clientEmail, attachments = []) {
  const template = TEMPLATES[clientEmail?.type];
  if (!template) return { error: "Unknown email type." };
  if (!isValidRecipient(clientEmail.to)) return { error: "A valid email address is required." };

  const html = template.html({
    name: clean(clientEmail.name, 120),
    company: clean(clientEmail.company, 160),
    message: clean(clientEmail.message, 5000),
    year: new Date().getFullYear(),
  });

  // Only the blueprint email carries an attachment, and only a single PDF.
  const safeAttachments = template.allowPdfAttachment
    ? (Array.isArray(attachments) ? attachments : [])
        .filter((a) => typeof a?.filename === "string" && /\.pdf$/i.test(a.filename) && typeof a?.content === "string")
        .slice(0, 1)
        .map((a) => ({ filename: a.filename.replace(/[^\w.\- ]/g, "_").slice(0, 120), content: a.content }))
    : [];

  return { to: String(clientEmail.to).trim(), subject: template.subject, html, attachments: safeAttachments };
}
