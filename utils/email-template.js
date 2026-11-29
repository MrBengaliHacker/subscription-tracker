const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const generateEmailTemplate = ({
  userName,
  subscriptionName,
  renewalDate,
  frequency,
  category,
  price,
  currency,
  paymentMethod,
  daysLeft,
}) => {
  const safeUser = escapeHtml(userName);
  const safeSub = escapeHtml(subscriptionName);
  const safeDate = escapeHtml(renewalDate);
  const safeFreq = escapeHtml(frequency || "N/A");
  const safeCategory = escapeHtml(category || "N/A");
  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    throw new Error("Invalid subscription price");
  }

  const safePrice = escapeHtml(
    `${currency} ${numericPrice.toFixed(2)}`,
  );
  const safePayment = escapeHtml(paymentMethod || "N/A");
  const dayText = daysLeft === 1 ? "1 day" : `${daysLeft} days`;

  return `
<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #ffffff; border: 2px solid #0f172a; border-radius: 8px; overflow: hidden;">
    <tr>
      <td style="background-color: #0f172a; padding: 24px 30px; text-align: center;">
        <p style="margin: 0; font-size: 32px; line-height: 36px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">SubCore</p>
        <p style="margin: 4px 0 0; font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Subscription Renewal Alert</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 32px 30px;">
        <p style="font-size: 16px; margin: 0 0 20px;">Hello <strong>${safeUser}</strong>,</p>
        
        <p style="font-size: 16px; margin: 0 0 24px;">
          Your <strong>${safeSub}</strong> subscription is scheduled to renew on 
          <strong style="color: #2563eb;">${safeDate}</strong> (${escapeHtml(dayText)} from today).
        </p>
        
        <table cellpadding="12" cellspacing="0" border="0" width="100%" style="background-color: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; margin-bottom: 24px;">
          <tr>
            <td style="font-size: 14px; color: #64748b; border-bottom: 1px solid #cbd5e1; width: 40%;"><strong>Billing Cycle</strong></td>
            <td style="font-size: 15px; color: #0f172a; border-bottom: 1px solid #cbd5e1; text-transform: capitalize;">${safeFreq}</td>
          </tr>
          <tr>
            <td style="font-size: 14px; color: #64748b; border-bottom: 1px solid #cbd5e1;"><strong>Category</strong></td>
            <td style="font-size: 15px; color: #0f172a; border-bottom: 1px solid #cbd5e1; text-transform: capitalize;">${safeCategory}</td>
          </tr>
          <tr>
            <td style="font-size: 14px; color: #64748b; border-bottom: 1px solid #cbd5e1;"><strong>Amount</strong></td>
            <td style="font-size: 15px; color: #0f172a; font-weight: 700; border-bottom: 1px solid #cbd5e1;">${safePrice}</td>
          </tr>
          <tr>
            <td style="font-size: 14px; color: #64748b;"><strong>Payment Method</strong></td>
            <td style="font-size: 15px; color: #0f172a;">${safePayment}</td>
          </tr>
        </table>
        
        <p style="font-size: 14px; color: #475569; margin: 0 0 24px;">
          If you no longer wish to continue this subscription, make sure to cancel it via the SubCore API before the renewal date to avoid being charged.
        </p>
        
        <p style="font-size: 15px; margin: 0;">
          Best regards,<br>
          <strong>SubCore Notification Service</strong>
        </p>
      </td>
    </tr>
    <tr>
      <td style="background-color: #f1f5f9; padding: 16px 30px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;">
        Automated reminder sent by SubCore • You are receiving this because this subscription is active on your account.
      </td>
    </tr>
  </table>
</div>
`;
};

const sanitizeHeader = (value) =>
  String(value ?? "").replace(/[\r\n]+/g, " ").trim();

export const emailTemplates = [
  {
    daysBefore: 7,
    label: "7 days before reminder",
    generateSubject: (data) =>
      `Reminder: Your ${sanitizeHeader(data.subscriptionName)} subscription renews in 7 days`,
    generateBody: (data) => generateEmailTemplate({ ...data, daysLeft: 7 }),
  },
  {
    daysBefore: 5,
    label: "5 days before reminder",
    generateSubject: (data) =>
      `5 Days Left: ${sanitizeHeader(data.subscriptionName)} renews on ${sanitizeHeader(data.renewalDate)}`,
    generateBody: (data) => generateEmailTemplate({ ...data, daysLeft: 5 }),
  },
  {
    daysBefore: 2,
    label: "2 days before reminder",
    generateSubject: (data) =>
      `2 Days Left: ${sanitizeHeader(data.subscriptionName)} subscription renewal`,
    generateBody: (data) => generateEmailTemplate({ ...data, daysLeft: 2 }),
  },
  {
    daysBefore: 1,
    label: "1 day before reminder",
    generateSubject: (data) =>
      `Final Reminder: ${sanitizeHeader(data.subscriptionName)} renews tomorrow`,
    generateBody: (data) => generateEmailTemplate({ ...data, daysLeft: 1 }),
  },
];