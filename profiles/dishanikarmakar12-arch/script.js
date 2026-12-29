// The folder name is the student's GitHub username, assigned by Checker Buddy.
// Automatically display its public GitHub avatar; initials remain if offline.
const avatar = document.querySelector("#avatar");
const name = document.querySelector("h1").innerText.trim();
avatar.querySelector("span").textContent = name.split(/\s+/).map(word => Array.from(word)[0]).slice(0, 2).join("").toUpperCase();
const match = location.pathname.match(/\/profiles\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/(?:index\.html)?)?$/);
if (match && match[1].length <= 39) {
  const handle = match[1];
  document.querySelector("#handle").textContent = "@" + handle;
  document.querySelector("#github-link").href = "https://github.com/" + handle;
  // Link to this student's actual workshop PR history, not a fabricated count.
  const links = document.querySelector(".links");
  if (links) {
    const contributions = document.createElement("a");
    contributions.className = "contribution-link";
    contributions.href = "https://github.com/Jnyananjan/DevVerse-Portfolio/pulls?q=" +
      encodeURIComponent("is:pr author:" + handle);
    contributions.textContent = "Workshop contributions";
    contributions.title = "View this student's DevVerse pull requests on GitHub";
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    contributions.append(arrow);
    links.append(contributions);
  }
  const image = document.createElement("img");
  image.alt = "";
  image.hidden = true;
  image.referrerPolicy = "no-referrer";
  image.addEventListener("load", () => { image.hidden = false; });
  image.addEventListener("error", () => { image.hidden = true; });
  image.src = "https://github.com/" + handle + ".png?size=192";
  avatar.append(image);
}

// Toggle the theme with one DOM event.
const button = document.querySelector("#theme");
button.addEventListener("click", function () {
  const dark = document.body.classList.toggle("dark");
  button.setAttribute("aria-pressed", String(dark));
  button.textContent = dark ? "Light mode" : "Dark mode";
});

// Automatic social logos. No external icon service and no guessed Instagram identity.
const socialPaths = Object.freeze({
  github: "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.6 9.6 0 0 1 12 7.49c.85 0 1.7.11 2.5.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.09c0 .27.18.58.69.48A10 10 0 0 0 12 2Z",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1.2-5.2h.1",
  website: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18m-5 0c0 5-1.8 9-4 9s-4-4-4-9 1.8-9 4-9 4 4 4 9Z"
});
function instagramUrl(value) {
  const handle = String(value || "").trim().replace(/^@/,"");
  return /^(?=.{1,30}$)[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*$/.test(handle)
    ? "https://www.instagram.com/" + encodeURIComponent(handle) + "/" : null;
}
const instagram = document.querySelector("#instagram-link");
if (instagram) {
  const url = instagramUrl(instagram.dataset.instagram);
  if (url) {
    instagram.href = url;
    instagram.hidden = false;
  } else {
    instagram.removeAttribute("href");
    instagram.hidden = true;
  }
}
for (const link of document.querySelectorAll("[data-social]")) {
  const brand = link.dataset.social;
  if (!Object.hasOwn(socialPaths,brand) || link.querySelector("svg")) continue;
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  if (brand === "github") svg.setAttribute("fill","currentColor");
  else {
    svg.setAttribute("fill","none");
    svg.setAttribute("stroke","currentColor");
    svg.setAttribute("stroke-width","1.7");
    svg.setAttribute("stroke-linecap","round");
    svg.setAttribute("stroke-linejoin","round");
  }
  const path = document.createElementNS("http://www.w3.org/2000/svg","path");
  path.setAttribute("d",socialPaths[brand]);
  svg.append(path);
  link.prepend(svg);
}

// Prebuilt project icons. Students only edit project text and links.
// Optional data-icon values: code, hardware, web, app, design.
const projectIcons = Object.freeze({
  code: "M9 8 4 12l5 4m6-8 5 4-5 4m-2-9-2 10",
  hardware: "M7 7h10v10H7zM9 4v3m6-3v3M9 17v3m6-3v3M4 9h3m-3 6h3m10-6h3m-3 6h3M10 10h4v4h-4z",
  web: "M4 5h16v14H4zM4 9h16m-11 4-2 2 2 2m6-4 2 2-2 2",
  app: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm4 15h2",
  design: "M4 19 5 14 16 3l5 5L10 19l-6 1zm10-14 5 5M5 14l5 5"
});
for (const project of document.querySelectorAll(".project")) {
  // Preserve any custom icon already supplied by the author.
  if (project.querySelector(".project-icon")) {
    project.classList.add("icon-ready");
    continue;
  }
  const icon = document.createElement("span");
  icon.className = "project-icon second";
  icon.setAttribute("aria-hidden","true");
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("fill","none");
  svg.setAttribute("stroke","currentColor");
  svg.setAttribute("stroke-width","1.6");
  svg.setAttribute("stroke-linecap","round");
  svg.setAttribute("stroke-linejoin","round");
  const path = document.createElementNS("http://www.w3.org/2000/svg","path");
  const selected = project.dataset.icon;
  path.setAttribute("d",Object.hasOwn(projectIcons,selected)?projectIcons[selected]:projectIcons.code);
  svg.append(path);
  icon.append(svg);
  project.prepend(icon);
  project.classList.add("icon-ready");
}
