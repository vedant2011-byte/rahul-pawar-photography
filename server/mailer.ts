import nodemailer from 'nodemailer';
import { env, emailConfigured } from './env';
import type { Application, ContactMessage } from '../shared/types';

const transporter = emailConfigured
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    })
  : null;

export const mailStatus = () => ({ configured: emailConfigured, from: env.smtp.from || null });

async function send(to: string, subject: string, text: string) {
  if (!transporter || !env.smtp.from || !to) return false;
  await transporter.sendMail({ from: env.smtp.from, to, subject, text });
  return true;
}

export async function notifyNewApplication(application: Application) {
  const adminText = [
    `New admission enquiry — ${application.ref}`,
    '',
    `Name: ${application.fullName}`,
    `Mobile: ${application.mobile}`,
    `WhatsApp: ${application.whatsapp || 'Not given'}`,
    `Email: ${application.email}`,
    `City / State: ${application.city}, ${application.state}`,
    `Course: ${application.course}`,
    `Experience: ${application.experience}`,
    `Used a camera before: ${application.usedCamera || 'Not given'}`,
    `Preferred contact: ${application.preferredContact}`,
    '',
    `What they want to learn: ${application.learningGoal}`,
    `Why they want to join: ${application.reason}`,
    `Questions: ${application.questions || 'None'}`,
    '',
    `Received: ${application.createdAt}`,
  ].join('\n');

  const applicantText = [
    `Hello ${application.fullName},`,
    '',
    'Thank you for your admission enquiry at Rahul Pawar School of Photography.',
    `Reference: ${application.ref}`,
    `Course: ${application.course}`,
    '',
    'Our team will contact you using the details you provided. If you need to speak to us sooner, call +91 8668358291.',
    '',
    'फोटोवाला — Rahul Pawar School of Photography',
    'Aishwaryam One Mall, Kalbhor Nagar, Chinchwad, Pune',
  ].join('\n');

  const results = await Promise.allSettled([
    send(env.smtp.to, `New admission enquiry ${application.ref}`, adminText),
    send(application.email, `Admission enquiry received — ${application.ref}`, applicantText),
  ]);
  return results.map((result) => result.status === 'fulfilled' && result.value === true);
}

export async function notifyContact(message: ContactMessage) {
  if (!transporter || !env.smtp.to) return;
  await send(
    env.smtp.to,
    `Website enquiry: ${message.subject}`,
    `Name: ${message.name}\nPhone: ${message.phone}\nEmail: ${message.email || 'Not given'}\n\n${message.message}`,
  );
}
