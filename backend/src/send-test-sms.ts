import { getSmsProvider } from "./notifications/providers.ts";
import { phoneSchema } from "./validation/phone.ts";

const [numberArgument, ...words] = process.argv.slice(2);
const to = phoneSchema.safeParse(numberArgument);

if (!to.success || words.length === 0) {
  console.error('Usage: pnpm run sms:test 0241234567 "Your message"');
  process.exit(1);
}

try {
  const result = await getSmsProvider().send({
    to: to.data,
    body: words.join(" "),
  });
  console.log("Accepted by the provider", result);
} catch (error) {
  console.error("Not sent:", error instanceof Error ? error.message : error);
  process.exit(1);
}
