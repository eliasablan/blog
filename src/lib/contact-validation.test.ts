import assert from "node:assert/strict";
import { test } from "node:test";
import { contactSchema } from "./contact-validation.ts";

test("contact validation trims text and preserves submission defaults", () => {
  assert.deepEqual(
    contactSchema.parse({
      name: "  Reader  ",
      email: "reader@example.com",
      message: "  A valid message.  ",
    }),
    {
      name: "Reader",
      email: "reader@example.com",
      subject: "",
      message: "A valid message.",
      lang: "es",
      website: "",
    },
  );
});

test("contact validation rejects overlong fields and invalid email addresses", () => {
  const result = contactSchema.safeParse({
    name: "x".repeat(121),
    email: "reader..name@example.com",
    subject: "x".repeat(161),
    message: "x".repeat(5001),
  });

  assert.equal(result.success, false);
  assert.deepEqual(
    result.error.issues.map(({ path, code }) => [path[0], code]),
    [
      ["name", "too_big"],
      ["email", "invalid_format"],
      ["subject", "too_big"],
      ["message", "too_big"],
    ],
  );
});
