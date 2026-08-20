const nodemailer = require('nodemailer');

const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10),
    secure: process.env.SMTP_PORT === '465',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

// ── Confirmation email to the person who submitted the form ──────────────────
const sendContactConfirmation = async ({ name, email, service }) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"Nexcore Technologies" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: 'We received your message — Nexcore Technologies',
    html: `
      <!DOCTYPE html><html><body style="font-family:'Segoe UI',sans-serif;background:#0c0d08;color:#dde8c0;margin:0;padding:24px;">
        <div style="max-width:520px;margin:0 auto;background:#141608;border:1px solid rgba(107,124,58,.25);border-radius:12px;padding:32px;">
          <div style="font-size:20px;font-weight:700;color:#b8cc70;letter-spacing:2px;margin-bottom:4px;">NEXCORE</div>
          <div style="font-size:11px;color:#6b7c4a;letter-spacing:.15em;margin-bottom:28px;">TECHNOLOGIES</div>
          <h2 style="font-size:22px;font-weight:700;color:#dde8c0;margin:0 0 12px;">Hi ${name}, we got your message!</h2>
          <p style="color:#8fa44a;font-size:14px;line-height:1.7;margin:0 0 20px;">
            Thank you for reaching out about <strong style="color:#b8cc70;">${service}</strong>. Our team will review your request and get back to you within <strong style="color:#b8cc70;">24 business hours</strong>.
          </p>
          <p style="color:#6b7c4a;font-size:13px;line-height:1.6;margin:0 0 28px;">
            In the meantime, feel free to check out our work at nexcore.in or reach us directly at <a href="mailto:hello@nexcore.in" style="color:#8fa44a;">hello@nexcore.in</a>.
          </p>
          <div style="border-top:1px solid rgba(107,124,58,.2);padding-top:20px;font-size:12px;color:#4a5830;">
            © 2026 Nexcore Technologies Pvt. Ltd. · Ahmedabad, Gujarat
          </div>
        </div>
      </body></html>
    `,
  });
};

// ── Notification email to the admin ──────────────────────────────────────────
const sendAdminNotification = async (contact) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"Nexcore Website" <${process.env.EMAIL_FROM}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `[New Lead] ${contact.name} — ${contact.service}`,
    html: `
      <!DOCTYPE html><html><body style="font-family:'Segoe UI',sans-serif;background:#f5f5f5;padding:24px;">
        <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:10px;padding:28px;border-top:4px solid #8fa44a;">
          <h2 style="margin:0 0 16px;color:#1a1f0e;">🔔 New contact form submission</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${[
              ['Name', contact.name],
              ['Company', contact.company || '—'],
              ['Email', contact.email],
              ['Phone', contact.phone || '—'],
              ['Service', contact.service],
            ].map(([k, v]) => `
              <tr>
                <td style="padding:8px 12px;background:#f9f9f9;border-bottom:1px solid #eee;color:#555;font-weight:600;width:110px;">${k}</td>
                <td style="padding:8px 12px;border-bottom:1px solid #eee;color:#222;">${v}</td>
              </tr>
            `).join('')}
          </table>
          <div style="margin-top:16px;padding:14px;background:#f4f9ec;border-radius:8px;font-size:14px;color:#333;line-height:1.6;">
            <strong>Message:</strong><br>${contact.message}
          </div>
          <p style="margin-top:16px;font-size:12px;color:#aaa;">Received at ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
        </div>
      </body></html>
    `,
  });
};

module.exports = { sendContactConfirmation, sendAdminNotification };
