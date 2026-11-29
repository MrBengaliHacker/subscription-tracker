import dayjs from "dayjs";
import { serve } from "@upstash/workflow/express";
import { pool } from "../database/postgresql.js";
import { sendReminderEmail } from "../utils/send-email.js";
import { emailTemplates } from "../utils/email-template.js";

const REMINDERS = [7, 5, 2, 1];

const fetchSubscriptionWithUser = async (subscriptionId) => {
  const query = `
    SELECT
      s.*,
      u.name AS user_name,
      u.email AS user_email
    FROM subscriptions s
    INNER JOIN users u ON s.user_id = u.id
    WHERE s.id = $1
  `;

  const { rows } = await pool.query(query, [subscriptionId]);

  return rows[0] || null;
};

export const sendReminders = serve(async (context) => {
  const { subscriptionId } = context.requestPayload;

  // 1. Fetch subscription and user from PostgreSQL
  const subscription = await context.run(
    "get subscription",
    async () => {
      return await fetchSubscriptionWithUser(subscriptionId);
    },
  );

  // 2. Validate subscription
  if (!subscription || subscription.status !== "active") {
    console.log(`Subscription ${subscriptionId} not found or inactive.`);
    return;
  }

  const renewalDate = dayjs(subscription.renewal_date);

  if (!renewalDate.isValid() || !renewalDate.isAfter(dayjs())) {
    console.log(`Renewal date has passed for subscription ${subscriptionId}.`);
    return;
  }

  // 3. Schedule reminders
  for (const dayBefore of REMINDERS) {
    const template = emailTemplates.find((t) => t.daysBefore === dayBefore);

    if (!template) {
      continue;
    }

    const reminderDate = renewalDate.subtract(dayBefore, "day");

    // Skip reminders whose scheduled dates have passed
    if (!reminderDate.isAfter(dayjs())) {
      continue;
    }

    // Wait until the scheduled reminder date
    await context.sleepUntil(
      template.label,
      reminderDate.toDate(),
    );

    // Trigger reminder
    await context.run(
      `trigger ${dayBefore}-day reminder`,
      async () => {
        const latestSubscription = await fetchSubscriptionWithUser(subscriptionId);

        if (!latestSubscription || latestSubscription.status !== "active") {
          console.log(
            `Skipping ${dayBefore}-day reminder: subscription ${subscriptionId} is no longer active.`,
          );
          return;
        }

        if (!dayjs(latestSubscription.renewal_date).isSame(renewalDate)) {
          console.log(
            `Skipping ${dayBefore}-day reminder: renewal date changed for subscription ${subscriptionId}.`,
          );
          return;
        }

        console.log(
          `Triggering ${dayBefore}-day reminder for subscription ${latestSubscription.id}`,
        );

        await sendReminderEmail({
          to: latestSubscription.user_email,
          type: template.label,
          subscription: latestSubscription,
        });
      },
    );
  }
});