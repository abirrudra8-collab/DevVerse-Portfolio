// Owner-approved temporary publication of the exact submitted HTML from PR #25.
// This exception is for Pages only; student PR review and claim completion still
// use the original strict validation. Once Reshma submits a complete profile,
// the new HTML must pass normal validation and this entry can be removed.
import { createHash } from "node:crypto";
const reshmaHtml = "8edbae21e3c3a8976eab3f4c02ff32331d268fe64c8f6478a2635335df56eac0";
export function approvedIncompletePublication(owner, html, errors) {
  return owner === "reshma-khatun-27" &&
    typeof html === "string" &&
    createHash("sha256").update(html).digest("hex") === reshmaHtml &&
    JSON.stringify(errors) === JSON.stringify([
      "Bio: 8–180 characters.",
      "Replace the starter name, role and bio before submitting your portfolio."
    ]);
}
