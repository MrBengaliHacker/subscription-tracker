import nodemailer from "nodemailer";
import { EMAIL_USER, EMAIL_PASSWORD } from "./env.js";

if (!EMAIL_USER || !EMAIL_PASSWORD) {
  throw new Error(
    "Please define EMAIL_USER and EMAIL_PASSWORD in your environment file"
  );
}

export const accountEmail = EMAIL_USER;

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASSWORD,
  },
});

export default transporter;