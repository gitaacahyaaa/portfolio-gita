const $ = (s) => document.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* bars for every slide */
const slides = [...document.querySelectorAll(".slide")];
slides.forEach((s, i) => {
  const next = s.dataset.next || "#" + (slides[i + 1] ? slides[i + 1].id : "home");
  s.insertAdjacentHTML("afterbegin", `<header class="bar bar--top"><span data-k="brand_label">Creative Portfolio</span><a class="arrow" href="${next}" aria-label="Next section"></a></header>`);
  s.insertAdjacentHTML("beforeend", `<footer class="bar bar--bottom"><span class="nm">Gita Cahya</span><span class="${s.id === "home" ? "role" : ""}" ${s.id === "home" ? "" : 'data-k="footer_label"'}>${s.id === "home" ? "" : "Portfolio 2026"}</span></footer>`);
});

/* data: Supabase first, defaults for anything unavailable */
async function loadData() {
  const D = window.DEFAULTS, c = window.SITE_CONFIG || {};
  const out = { skills: D.skills, interests: D.interests, projects: D.projects, settings: D.settings };
  if (!(c.url && c.anonKey && window.supabase)) return out;
  try {
    const sb = window.supabase.createClient(c.url, c.anonKey);
    const [s, i, p, t] = await Promise.all([
      sb.from("skills").select("name,size,level").order("sort_order").order("id"),
      sb.from("interests").select("name").order("sort_order").order("id"),
      sb.from("projects").select("*").order("sort_order").order("created_at", { ascending: false }),
      sb.from("settings").select("key,value")
    ]);
    if (!s.error) out.skills = s.data;
    if (!i.error) out.interests = i.data.map((x) => x.name);
    if (!p.error) out.projects = p.data.map((x) => ({ name: x.name, desc: x.description, skills: x.skills || [], gallery: x.gallery_urls?.length ? x.gallery_urls : (x.image_url ? [x.image_url] : []), image: x.image_url, link: x.demo_url, github: x.github_url }));
    if (!t.error) out.settings = { ...D.settings, ...Object.fromEntries(t.data.map((r) => [r.key, r.value])) };
  } catch (e) { console.warn("Supabase unavailable, using defaults.", e); }
  return out;
}

let projects = [];
const rowHTML = (p, i) => `<li><button class="prow" data-i="${i}"><span class="prow__index">${String(i + 1).padStart(2, "0")}</span><span class="prow__n">${esc(p.name)}</span><span class="prow__t">${esc((p.skills || []).join(" · "))}</span></button></li>`;

function showSkill(name) {
  $("#skName").textContent = name;
  const hits = projects.map((p, i) => [p, i]).filter(([p]) => (p.skills || []).includes(name));
  $("#skList").innerHTML = hits.length ? hits.map(([p, i]) => rowHTML(p, i)).join("") : `<p class="empty">${esc(window._siteSettings?.empty_skill_text || "No project with this skill yet. I'm still learning it.")}</p>`;
}
let galleryIndex = 0;
function renderGallery(p) {
  const images = p.gallery?.length ? p.gallery : (p.image ? [p.image] : []);
  const track = $("#galleryTrack");
  track.innerHTML = images.length ? images.map((src, i) => `<div class="gallery-slide"><img src="${esc(src)}" alt="${esc(p.name)} — photo ${i + 1}" width="1400" height="1000" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></div>`).join("") : `<div class="gallery-slide gallery-slide--empty"><div class="gallery-empty"><span>${esc(p.name)}</span></div></div>`;
  $("#galleryDots").innerHTML = images.map((_, i) => `<button class="gallery-dot${i === 0 ? " is-active" : ""}" data-slide="${i}" aria-label="Show photo ${i + 1}"></button>`).join("");
  $("#galleryDots").hidden = images.length < 2;
  $("#galleryPrev").hidden = $("#galleryNext").hidden = images.length < 2;
  $("#galleryCount").textContent = images.length > 1 ? `01 / ${String(images.length).padStart(2, "0")}` : "";
  galleryIndex = 0;
  track.scrollLeft = 0;
}
function updateGalleryIndex() {
  const track = $("#galleryTrack"), slides = [...track.querySelectorAll(".gallery-slide")];
  if (!slides.length) return;
  galleryIndex = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
  $("#galleryDots").querySelectorAll(".gallery-dot").forEach((dot, i) => dot.classList.toggle("is-active", i === galleryIndex));
  $("#galleryCount").textContent = slides.length > 1 ? `${String(galleryIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}` : "";
}
function moveGallery(index) {
  const track = $("#galleryTrack"), slides = track.querySelectorAll(".gallery-slide");
  if (!slides.length) return;
  const next = (index + slides.length) % slides.length;
  track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
}
function openModal(i) {
  const p = projects[i];
  renderGallery(p);
  $("#mTitle").textContent = p.name; $("#mDesc").textContent = p.desc || "";
  $("#mTags").innerHTML = (p.skills || []).map((s) => `<span class="tag">${esc(s)}</span>`).join("");
  const l = $("#mLink"); l.hidden = !p.link; if (p.link) l.href = p.link;
  const gh = $("#mGithub"); gh.hidden = !p.github; if (p.github) gh.href = p.github;
  $("#modal").showModal();
}
$("#galleryPrev").onclick = () => moveGallery(galleryIndex - 1);
$("#galleryNext").onclick = () => moveGallery(galleryIndex + 1);
$("#galleryTrack").addEventListener("scroll", () => requestAnimationFrame(updateGalleryIndex), { passive: true });

document.addEventListener("click", (e) => {
  const row = e.target.closest(".prow"); if (row) openModal(+row.dataset.i);
  const dot = e.target.closest(".gallery-dot"); if (dot) moveGallery(+dot.dataset.slide);
});
$("#mClose").onclick = () => $("#modal").close();
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") e.target.close(); });

loadData().then((d) => {
  projects = d.projects; window._loadedSkills = d.skills; const S = d.settings; window._siteSettings = S;
  document.querySelectorAll("[data-k]").forEach((el) => { if (S[el.dataset.k] != null) el.textContent = S[el.dataset.k]; });
  document.querySelectorAll("[data-aria-k]").forEach((el) => { if (S[el.dataset.ariaK] != null) el.setAttribute("aria-label", S[el.dataset.ariaK]); });
  document.querySelectorAll(".arrow").forEach((el) => { el.setAttribute("aria-label", S.next_section_label || "Next section"); });
  document.title = S.page_title || document.title;
  const description = document.querySelector('meta[name="description"]');
  if (description && S.page_description) description.content = S.page_description;
  document.querySelectorAll(".hero__word--outline").forEach((el) => { el.textContent = S.hero_title || "PORTFOLIO"; });
  document.querySelectorAll(".hero__word--fill").forEach((el) => { el.setAttribute("aria-label", S.hero_title || "PORTFOLIO"); });
  document.querySelectorAll(".hero__word").forEach((el) => {
    const title = el.textContent.trim();
    el.replaceChildren(...Array.from(title, (letter) => {
      const span = document.createElement("span");
      span.className = "hero__char";
      span.textContent = letter;
      return span;
    }));
  });
  document.querySelectorAll(".nm").forEach((el) => (el.textContent = S.name));
  document.querySelectorAll(".role").forEach((el) => (el.textContent = S.role));
  if (S.photo_url) document.querySelectorAll("img[data-photo]").forEach((im) => (im.src = S.photo_url));
  const introPhoto = S.intro_photo_url == null ? (S.photo_url || "images/gita.webp") : (S.intro_photo_url || "images/gita.webp");
  document.querySelectorAll("img[data-intro-photo]").forEach((im) => (im.src = introPhoto));
  if ($("#orbitL")) $("#orbitL").innerHTML = d.interests.filter((_, i) => i % 2 === 0).map((t) => `<li>${esc(t)}</li>`).join("");
  if ($("#orbitR")) $("#orbitR").innerHTML = d.interests.filter((_, i) => i % 2 === 1).map((t) => `<li>${esc(t)}</li>`).join("");
  if ($("#cloud")) {
    const skillLink = (s, clone = false, index = 0) => `<a class="sk${index % 3 === 1 ? " sk--outline" : ""}" href="skill.html?skill=${encodeURIComponent(s.name)}" data-size="${s.size || 2}" aria-label="${esc(s.name)}: ${esc(s.level || "Used in projects")}" ${clone ? 'tabindex="-1"' : ""}>${esc(s.name)}<small>${esc(s.level || "Used in projects")}</small></a>`;
    const reelRows = [0, 1, 2].map((row) => d.skills.filter((_, i) => i % 3 === row));
    $("#cloud").innerHTML = `<div class="skill-reel">${reelRows.map((skills, row) => `<div class="skill-reel__row" data-direction="${row === 1 ? "reverse" : "forward"}"><div class="skill-reel__track">${Array.from({ length: 8 }, (_, copy) => `<div class="skill-reel__set" ${copy ? 'aria-hidden="true"' : ""}>${skills.map((s, column) => skillLink(s, copy > 0, row + column * 3)).join("")}</div>`).join("")}</div></div>`).join("")}</div>`;
  }
  if ($("#allList")) $("#allList").innerHTML = projects.map(rowHTML).join("");
  const skillPageName = new URLSearchParams(location.search).get("skill");
  if ($("#skName")) {
    const selectedSkill = d.skills.find((s) => s.name.toLowerCase() === (skillPageName || "").toLowerCase());
    if (selectedSkill) { showSkill(selectedSkill.name); document.title = `${selectedSkill.name} — ${S.name}`; }
    else { $("#skName").textContent = "Skill not found"; $("#skList").innerHTML = `<p class="empty">Return to the Tech Stack and choose a skill.</p>`; }
  }
  const links = [[S.email_label || "Email", S.email && "mailto:" + S.email], [S.instagram_label || "Instagram", S.instagram], [S.github_label || "GitHub", S.github], [S.linkedin_label || "LinkedIn", S.linkedin]].filter((x) => x[1]);
  if ($("#contactLinks")) $("#contactLinks").innerHTML = links.map(([l, h], i) => `<a class="pill ${i % 2 ? "pill--fill" : "pill--line"}" href="${esc(h)}" target="_blank" rel="noopener">${l}</a>`).join("");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) document.querySelectorAll(".skill-reel__track").forEach((el) => { el.style.animation = "none"; });
  fitHero();
});

/* hero word fills the width */
function fitHero() {
  const stage = $(".hero__stage"), words = document.querySelectorAll(".hero__word");
  if (!stage || !words.length) return;
  if (matchMedia("(max-width: 600px)").matches) {
    words.forEach((el) => el.style.removeProperty("font-size"));
    return;
  }
  const probe = document.createElement("span"); probe.textContent = words[0]?.textContent || "PORTFOLIO";
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:400 100px var(--display)";
  document.body.append(probe); const w = probe.getBoundingClientRect().width; probe.remove();
  const size = (100 * stage.clientWidth * 0.94) / w;
  words.forEach((el) => (el.style.fontSize = Math.min(size, stage.clientHeight * 0.62) + "px"));
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(fitHero);
addEventListener("resize", fitHero);

/* Hold the first scroll while the portrait rises into view. */
const heroPhoto = $(".hero__photo");
const portraitScrollLock = document.documentElement;
let portraitIsRevealing = false;
function revealPortraitBeforeScroll(event) {
  if (portraitIsRevealing) {
    if (event.cancelable) event.preventDefault();
    return;
  }
  portraitIsRevealing = true;
  if (event.cancelable) event.preventDefault();
  heroPhoto?.classList.add("is-visible");
  setTimeout(() => {
    portraitScrollLock.classList.remove("portrait-pending");
    removeEventListener("wheel", revealPortraitBeforeScroll, true);
    removeEventListener("touchmove", revealPortraitBeforeScroll, true);
    removeEventListener("keydown", handlePortraitKeydown, true);
  }, 2000);
}
function handlePortraitKeydown(event) {
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) revealPortraitBeforeScroll(event);
}
if (window.scrollY > 0) heroPhoto?.classList.add("is-visible");
else {
  portraitScrollLock.classList.add("portrait-pending");
  addEventListener("wheel", revealPortraitBeforeScroll, { capture: true, passive: false });
  addEventListener("touchmove", revealPortraitBeforeScroll, { capture: true, passive: false });
  addEventListener("keydown", handlePortraitKeydown, true);
}
