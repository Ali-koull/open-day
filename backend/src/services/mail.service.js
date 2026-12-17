const nodemailer = require("nodemailer");
const env = require("../config/env");
const logger = require("../config/logger");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  } else {
    transporter = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "unix" });
  }
  return transporter;
}

async function sendMail({ to, subject, text, html }) {
  try {
    const info = await getTransporter().sendMail({ from: env.MAIL_FROM, to, subject, text, html });
    if (!env.SMTP_HOST) logger.info({ to, subject }, "Email simulated (SMTP not configured)");
    return info;
  } catch (error) {
    logger.warn({ err: error.message, to }, "Unable to send email");
    return null;
  }
}

async function sendPasswordReset(to, resetUrl) {
  return sendMail({
    to,
    subject: "Réinitialisation de votre mot de passe — Portail JPO",
    text: `Une réinitialisation de mot de passe a été demandée.\n\nLien valable 1 heure : ${resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`,
    html: `<p>Une réinitialisation de mot de passe a été demandée.</p><p><a href="${resetUrl}">Réinitialiser mon mot de passe</a> (valable 1 heure).</p><p>Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p>`,
  });
}

module.exports = { sendMail, sendPasswordReset };
