import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { profileFromHtml } from "./profile-html.mjs";
import { firstPublishedAt } from "./publish-history.mjs";
import { approvedIncompletePublication } from "./publication-exceptions.mjs";
import { files, maxFileBytes, validateProfile, isStarterProfile, username, validProfileFiles } from "./rules.mjs";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);
const profilesDir = new URL("profiles/", root);
const people = await fs.readdir(profilesDir, { withFileTypes: true });
const profiles = [];

// Validate all inputs before producing output. The public site contains only
// the intended assets, never workflow files, Git metadata, or private files.
for (const person of people) {
  if (!person.isDirectory() || username(person.name) !== person.name)
    throw new Error("Invalid profile folder: " + person.name);
  const folder = new URL(person.name + "/", profilesDir);
  const entries = await fs.readdir(folder, { withFileTypes: true });
  if (!validProfileFiles(entries.map(x => x.name)) ||
      entries.some(x => !x.isFile() || x.isSymbolicLink()))
    throw new Error("Expected three regular portfolio files (legacy JSON is optional): " + person.name);
  for (const file of entries.map(x=>x.name)) {
    const info = await fs.lstat(new URL(file, folder));
    if (info.size === 0 || info.size > maxFileBytes) throw new Error("Invalid file size: " + person.name + "/" + file);
  }
  const html = await fs.readFile(new URL("index.html", folder),"utf8");
  const profile = profileFromHtml(html,person.name);
  const errors = validateProfile(profile, person.name, { allowStarter: true });
  if (errors.length && !approvedIncompletePublication(person.name, html, errors))
    throw new Error(person.name + ": " + errors.join(" "));
  if (!isStarterProfile(profile, person.name)) {
    const publishedAt = firstPublishedAt(fileURLToPath(root), person.name);
    profiles.push(publishedAt ? {...profile, publishedAt} : profile);
  }
}
profiles.sort((a,b) => a.name.localeCompare(b.name));
await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(new URL("profiles/", dist), { recursive: true });
await fs.mkdir(new URL("fonts/", dist), { recursive: true });
for (const name of ["dm-sans.woff2", "newsreader.woff2", "DM-Sans-OFL.txt", "Newsreader-OFL.txt"])
  await fs.copyFile(new URL("fonts/" + name, root), new URL("fonts/" + name, dist));
for (const name of ["index.html","style.css","script.js"])
  await fs.copyFile(new URL(name,root), new URL(name,dist));
for (const profile of profiles) {
  const target = new URL("profiles/" + profile.username + "/", dist);
  await fs.mkdir(target, { recursive: true });
  for (const name of files)
    await fs.copyFile(new URL(profile.username + "/" + name, profilesDir), new URL(name,target));
  await fs.writeFile(new URL("profile.json",target), JSON.stringify(profile,null,2)+"\n");
}
await fs.writeFile(new URL("profiles.json",dist), JSON.stringify(profiles,null,2)+"\n");
await fs.writeFile(new URL(".nojekyll",dist), "");
console.log("Built " + profiles.length + " portfolios in " + path.basename(dist.pathname.replace(/\/$/,"")) + "/");
