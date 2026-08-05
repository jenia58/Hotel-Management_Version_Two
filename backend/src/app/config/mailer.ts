import nodemailer from "nodemailer";
import { getSmtpEnv } from "./integration-env";

let transporter: nodemailer.Transporter | undefined;

export const getMailer = (): nodemailer.Transporter => {
  if (transporter) {
    return transporter;
  }

  const smtp = getSmtpEnv();

  transporter = nodemailer.createTransport({
    host: smtp.EMAIL_SENDER_SMTP_HOST,
    port: smtp.EMAIL_SENDER_SMTP_PORT,
    secure: smtp.EMAIL_SENDER_SMTP_PORT === 465,
    auth: {
      user: smtp.EMAIL_SENDER_SMTP_USER,
      pass: smtp.EMAIL_SENDER_SMTP_PASS,
    },
    pool: true,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
  } as any);

  return transporter;
};

export const closeMailer = (): void => {
  if (transporter) {
    transporter.close();
    transporter = undefined;
  }
};
