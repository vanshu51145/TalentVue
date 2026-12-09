const nodemailer = require("nodemailer");

const isConfigured = () =>
  Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );

const sendPasswordResetEmail = async ({ to, resetLink, otp }) => {
  if (!isConfigured()) {
    return { sent: false };
  }

  const port = Number(process.env.SMTP_PORT) || 587;
  const secure =
    String(process.env.SMTP_SECURE || "").toLowerCase() === "true" ||
    port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });

  const from =
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    "no-reply@talentvue.local";

  const isOtp = Boolean(otp);
  const subject = isOtp
    ? "Your TalentVue password reset OTP"
    : "Reset your TalentVue password";
  const text = isOtp
    ? `Your TalentVue password reset OTP is: ${otp}\n\nThis OTP expires in 10 minutes. If you did not request this, ignore this email.`
    : `You requested a password reset for TalentVue.\n\nUse this link to set a new password:\n${resetLink}\n\nIf you did not request this, you can ignore this email.`;
  const html = isOtp
    ? `<p>Your TalentVue password reset OTP is:</p><p style="font-size:24px;font-weight:700;letter-spacing:4px;">${otp}</p><p>This OTP expires in 10 minutes.</p>`
    : `<p>You requested a password reset for <strong>TalentVue</strong>.</p><p><a href="${resetLink}">Click here to set a new password</a>.</p><p style="word-break:break-all;color:#555;">${resetLink}</p>`;

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });

  return { sent: true };
};

module.exports = { sendPasswordResetEmail, isConfigured };
