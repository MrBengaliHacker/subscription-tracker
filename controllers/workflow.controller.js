
import dayjs from "dayjs";
import { serve } from "@upstash/workflow/express";
import { pool } from "../database/postgresql.js";

const REMINDERS = [7, 5, 2, 1];

export const sendReminders = serve(async (context) => {
  const { subscriptionId } = context.requestPayload;

  // 1. Fetch subscription from PostgreSQL
  const subscription = await context.run(
    "get subscription",
    async () => {
      const query = `
        SELECT *
        FROM subscriptions
        WHERE id = $1
      `;

      const { rows } = await pool.query(query, [subscriptionId]);

      return rows[0] || null;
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
    const reminderDate = renewalDate.subtract(dayBefore, "day");

    // Skip reminders whose scheduled dates have passed
    if (!reminderDate.isAfter(dayjs())) {
      continue;
    }

    // Wait until the scheduled reminder date
    await context.sleepUntil(
      `Reminder ${dayBefore} days before`,
      reminderDate.toDate(),
    );

    // Trigger reminder
    await context.run(
      `trigger ${dayBefore}-day reminder`,
      async () => {
        console.log(
          `Triggering ${dayBefore}-day reminder for subscription ${subscription.id}`,
        );

        // Nodemailer integration comes later.
      },
    );
  }
});
