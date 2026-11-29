import dayjs from "dayjs";
import transporter, { accountEmail } from "../config/nodemailer.js";
import { emailTemplates } from "./email-template.js";

export const sendReminderEmail = async ({ to, type, subscription }) => {
  if (!to || !type || !subscription) {
    throw new Error("Missing required parameters: to, type, or subscription");
  }

  const template = emailTemplates.find((t) => t.label === type);

  if (!template) {
    throw new Error(`Invalid email type: ${type}`);
  }

  const renewalDate = dayjs(subscription.renewal_date);

  if (!renewalDate.isValid()) {
    throw new Error("Invalid subscription renewal date");
  }

  const mailInfo = {
    userName: subscription.user_name,
    subscriptionName: subscription.name,
    renewalDate: renewalDate.format("MMM D, YYYY"),
    frequency: subscription.frequency,
    category: subscription.category,
    price: subscription.price,
    currency: subscription.currency,
    paymentMethod: subscription.payment_method,
  };

  const subject = template.generateSubject(mailInfo);
  const html = template.generateBody(mailInfo);

  const mailOptions = {
    from: `"SubCore" <${accountEmail}>`,
    to,
    subject,
    html,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log("Reminder email sent:", info.messageId);

  return info;
};