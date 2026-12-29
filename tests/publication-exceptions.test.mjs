import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { profileFromHtml } from "../scripts/profile-html.mjs";
import { validateProfile, isStarterProfile } from "../scripts/rules.mjs";
import { approvedIncompletePublication } from "../scripts/publication-exceptions.mjs";
import { starterFiles } from "../scripts/starter.mjs";

test("only the owner-approved incomplete submission can be temporarily published", () => {
  const owner = "reshma-khatun-27";
  const html = readFileSync(new URL("../profiles/" + owner + "/index.html", import.meta.url), "utf8");
  const profile = profileFromHtml(html, owner);
  const errors = validateProfile(profile, owner);
  // A later completed submission needs no exception.
  if (errors.length === 0) {
    assert.equal(approvedIncompletePublication(owner, html, errors), false);
    return;
  }
  assert.ok(errors.length);
  assert.equal(approvedIncompletePublication(owner, html, errors), true);
  assert.equal(approvedIncompletePublication("another-student", html, errors), false);
  assert.equal(approvedIncompletePublication(owner, html + " ", errors), false);
  assert.equal(approvedIncompletePublication(owner, html, [...errors, "unexpected error"]), false);
});
test("the shared starter remains blank for every new student", () => {
  const owner = "new-student";
  assert.equal(isStarterProfile(profileFromHtml(starterFiles(owner)["index.html"], owner), owner), true);
});
