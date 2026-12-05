const $ = (s) => document.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const c = window.SITE_CONFIG || {};
const msg = (t, bad) => { $("#msg").textContent = t; $("#msg").style.color = bad ? "#ff9b9b" : "#eadfc6"; };
const FIELDS = [
  ["__group", "Identitas situs"],
  ["name", "Nama"], ["page_title", "Judul tab browser"], ["page_description", "Deskripsi hasil pencarian", 1], ["role", "Subjudul cover"], ["hero_title", "Judul cover"], ["brand_label", "Label kecil header"], ["footer_label", "Teks footer"],
  ["__group", "Daftar isi"],
  ["toc_heading", "Judul daftar isi"], ["toc_text", "Teks daftar isi", 1],
  ["toc_intro_label", "Tautan daftar isi: Introduction"], ["toc_about_label", "Tautan daftar isi: About me"], ["toc_skills_label", "Tautan daftar isi: Tech stack"], ["toc_projects_label", "Tautan daftar isi: Proyek"], ["toc_contact_label", "Tautan daftar isi: Kontak"], ["toc_thanks_label", "Tautan daftar isi: Thank you"],
  ["__group", "Teks bagian situs"],
  ["intro_heading", "Judul Introduction"], ["intro_text", "Teks Introduction", 1], ["about_heading", "Judul About me"],
  ["about_1", "About me — paragraf 1", 1], ["about_2", "About me — paragraf 2", 1],
  ["__group", "Judul dan petunjuk bagian"],
  ["skills_heading", "Judul Tech Stack"], ["skills_note", "Petunjuk Tech Stack"], ["skill_back_label", "Teks tombol kembali dari skill"], ["empty_skill_text", "Teks jika belum ada proyek untuk skill"], ["projects_heading", "Judul bagian proyek"], ["contact_heading", "Judul kontak"], ["thanks_heading", "Judul penutup"], ["modal_demo_label", "Teks tautan demo proyek"], ["github_link_label", "Teks tautan GitHub proyek"], ["modal_close_label", "Label aksesibilitas tombol tutup proyek"], ["next_section_label", "Label aksesibilitas tombol lanjut"],
  ["__group", "Kontak"],
  ["email", "Alamat email"], ["email_label", "Teks tautan email"], ["instagram", "Tautan Instagram"], ["instagram_label", "Teks tautan Instagram"], ["tiktok", "Tautan TikTok"], ["tiktok_label", "Teks tautan TikTok"], ["github", "Tautan GitHub"], ["github_label", "Teks tautan GitHub"], ["linkedin", "Tautan LinkedIn"], ["linkedin_label", "Teks tautan LinkedIn"],
  ["cv_url", "Tautan CV (otomatis terisi jika kamu unggah file di bagian CV)"], ["cv_label", "Teks tombol CV"], ["contact_note", "Kalimat singkat di bagian Contact", 1]
];

/* shrink images before upload so the site stays fast for visitors */
async function compress(file, max, alpha) {
  const bmp = await createImageBitmap(file), k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
  const to = (t, q) => new Promise((r) => cv.toBlob(r, t, q));
  let b = await to("image/webp", 0.8);
  if (b.type !== "image/webp") b = alpha ? await to("image/png") : await to("image/jpeg", 0.82);
  return b;
}
async function upload(sb, file, max, alpha, folder = "projects") {
  const b = await compress(file, max, alpha), ext = b.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const up = await sb.storage.from("project-images").upload(path, b, { cacheControl: "31536000", contentType: b.type });
  if (up.error) throw up.error;
  return sb.storage.from("project-images").getPublicUrl(path).data.publicUrl;
}

if (!c.url || !c.anonKey || !window.supabase) {
  msg("Fill in config.js with your Supabase URL and anon key first.", true); $("#loginBox").hidden = true;
} else {
  const sb = window.supabase.createClient(c.url, c.anonKey);
  let skills = [], interests = [], projects = [], settings = { ...window.DEFAULTS.settings };
  const show = (on) => { $("#app").hidden = !on; $("#loginBox").hidden = on; };
  sb.auth.getSession().then(({ data }) => { if (data.session) { show(true); refresh(); } });
  $("#loginBtn").onclick = async () => {
    const button = $("#loginBtn"); button.disabled = true;
    try {
      const { error } = await sb.auth.signInWithPassword({ email: $("#email").value.trim(), password: $("#pass").value });
      if (error) return msg(`Gagal masuk. Pastikan email dan kata sandinya benar serta akun editor sudah dibuat di Supabase → Authentication → Users. (${error.message})`, true);
      msg(""); show(true); await refresh();
    } catch (error) {
      msg(`Tidak bisa menghubungi Supabase. Periksa koneksi dan URL/key di config.js. (${error.message || error})`, true);
    } finally { button.disabled = false; }
  };
  $("#logoutBtn").onclick = async () => { await sb.auth.signOut(); show(false); };

  async function refresh() {
    const r = await Promise.all([
      sb.from("skills").select("*").order("sort_order").order("id"), sb.from("interests").select("*").order("sort_order").order("id"),
      sb.from("projects").select("*").order("sort_order").order("created_at", { ascending: false }), sb.from("settings").select("*")
    ]);
    const bad = r.find((x) => x.error); if (bad) return msg(bad.error.message, true);
    [skills, interests, projects] = [r[0].data, r[1].data, r[2].data];
    r[3].data.forEach((x) => (settings[x.key] = x.value));
    renderAll();
  }
  function renderAll() {
    $("#fields").innerHTML = FIELDS.map(([k, l, big]) => k === "__group" ? `<h3 class="fields-group">${l}</h3>` : `<label for="f_${k}">${l}</label>${big ? `<textarea id="f_${k}">${esc(settings[k] || "")}</textarea>` : `<input id="f_${k}" value="${esc(settings[k] || "")}">`}`).join("");
    $("#currentPhoto").src = settings.photo_url || "images/gita.webp";
    $("#photoState").textContent = settings.photo_url ? "Foto kustom sedang dipakai" : "Foto bawaan project sedang dipakai";
    const introPhoto = settings.intro_photo_url == null ? (settings.photo_url || "images/gita.webp") : (settings.intro_photo_url || "images/gita.webp");
    $("#introCurrentPhoto").src = introPhoto;
    $("#introPhotoState").textContent = settings.intro_photo_url ? "Foto khusus Introduction sedang dipakai" : (settings.intro_photo_url == null && settings.photo_url ? "Masih mengikuti foto cover lama" : "Foto bawaan project sedang dipakai");
    $("#cvState").textContent = settings.cv_url ? "CV sedang dipakai" : "Belum ada CV";
    $("#cvLink").hidden = !settings.cv_url; if (settings.cv_url) $("#cvLink").href = settings.cv_url;
    $("#ilist").innerHTML = interests.map((x) => `<div class="item"><input class="grow" data-interest-name="${x.id}" value="${esc(x.name)}" aria-label="Interest name"><input type="number" data-interest-order="${x.id}" value="${x.sort_order || 0}" aria-label="Interest order" style="width:76px"><button data-saveinterest="${x.id}">Save</button><button class="ghost" data-delint="${x.id}">Delete</button></div>`).join("");
    $("#slist").innerHTML = skills.map((s) => `<div class="item"><input class="grow" data-skill-name="${s.id}" value="${esc(s.name)}" aria-label="Skill name">
      <select data-skill-level="${s.id}" aria-label="Familiarity label">${["Used in projects", "Learning", "Exploring"].map((v) => `<option ${v === (s.level || "Used in projects") ? "selected" : ""}>${v}</option>`).join("")}</select>
      <select data-size="${s.id}" aria-label="Display size">${[3, 2, 1].map((n) => `<option value="${n}" ${n === (s.size || 2) ? "selected" : ""}>${["", "Small", "Medium", "Big"][n]}</option>`).join("")}</select>
      <input type="number" data-skill-order="${s.id}" value="${s.sort_order || 0}" aria-label="Skill order" style="width:76px"><button data-saveskill="${s.id}">Save</button><button class="ghost" data-delskill="${s.id}">Delete</button></div>`).join("");
    $("#plist").innerHTML = projects.map((p) => {
      const gallery = p.gallery_urls?.length ? p.gallery_urls : (p.image_url ? [p.image_url] : []), cover = gallery[0]; return `<div class="item">${cover ? `<img src="${esc(cover)}" alt="">` : "<img alt=''>"}
      <div class="grow"><b>${esc(p.name)}</b><small>${gallery.length} foto · ${(p.skills || []).join(", ")}</small></div>
      <button class="ghost" data-edit="${p.id}">Edit foto &amp; detail</button><button class="ghost" data-del="${p.id}">Hapus proyek</button></div>`;
    }).join("") || "<p>Belum ada proyek.</p>";
    renderChecks([]);
  }
  const renderChecks = (sel) => ($("#skillChecks").innerHTML = skills.map((s) => `<label><input type="checkbox" value="${esc(s.name)}" ${sel.includes(s.name) ? "checked" : ""}>${esc(s.name)}</label>`).join(""));
  const run = async (p) => { const { error } = await p; if (error) msg(error.message, true); else msg("Perubahan tersimpan."); refresh(); };

  $("#saveSite").onclick = async () => {
    try {
      const rows = FIELDS.filter(([k]) => k !== "__group").map(([k]) => ({ key: k, value: $("#f_" + k).value }));
      await run(sb.from("settings").upsert(rows));
    } catch (e) { msg(e.message, true); }
  };
  let profilePreviewUrl = "";
  $("#sphoto").addEventListener("change", () => {
    const f = $("#sphoto").files[0];
    if (profilePreviewUrl) URL.revokeObjectURL(profilePreviewUrl);
    if (!f) { $("#profilePreviewWrap").hidden = true; return; }
    profilePreviewUrl = URL.createObjectURL(f); $("#profilePreview").src = profilePreviewUrl;
    $("#profileFileName").textContent = f.name; $("#profilePreviewWrap").hidden = false;
  });
  $("#savePhoto").onclick = async () => {
    const f = $("#sphoto").files[0];
    if (!f) return msg("Pilih dan lihat preview foto dulu.", true);
    try {
      const photo_url = await upload(sb, f, 1200, true, "home");
      const { error } = await sb.from("settings").upsert({ key: "photo_url", value: photo_url });
      if (error) return msg(error.message, true);
      $("#sphoto").value = ""; $("#profilePreviewWrap").hidden = true;
      if (profilePreviewUrl) URL.revokeObjectURL(profilePreviewUrl); profilePreviewUrl = "";
      msg("Foto beranda tersimpan. Foto proyek tidak berubah."); refresh();
    } catch (e) { msg(e.message, true); }
  };
  $("#restoreHomePhoto").onclick = async () => {
    if (!confirm("Pakai kembali gita.webp bawaan untuk cover dan Introduction? Foto yang pernah diunggah tetap tersimpan di Storage.")) return;
    const { error } = await sb.from("settings").upsert({ key: "photo_url", value: "" });
    if (error) return msg(error.message, true);
    $("#sphoto").value = ""; $("#profilePreviewWrap").hidden = true;
    if (profilePreviewUrl) URL.revokeObjectURL(profilePreviewUrl); profilePreviewUrl = "";
    msg("Foto bawaan dipulihkan khusus untuk cover. Foto Introduction tidak berubah."); refresh();
  };
  let introPreviewUrl = "";
  $("#introPhoto").addEventListener("change", () => {
    const f = $("#introPhoto").files[0];
    if (introPreviewUrl) URL.revokeObjectURL(introPreviewUrl);
    if (!f) { $("#introPreviewWrap").hidden = true; return; }
    introPreviewUrl = URL.createObjectURL(f); $("#introPreview").src = introPreviewUrl;
    $("#introFileName").textContent = f.name; $("#introPreviewWrap").hidden = false;
  });
  $("#saveIntroPhoto").onclick = async () => {
    const f = $("#introPhoto").files[0];
    if (!f) return msg("Pilih dan lihat preview foto Introduction dulu.", true);
    try {
      const intro_photo_url = await upload(sb, f, 1200, true, "introduction");
      const { error } = await sb.from("settings").upsert({ key: "intro_photo_url", value: intro_photo_url });
      if (error) return msg(error.message, true);
      $("#introPhoto").value = ""; $("#introPreviewWrap").hidden = true;
      if (introPreviewUrl) URL.revokeObjectURL(introPreviewUrl); introPreviewUrl = "";
      msg("Foto Introduction tersimpan. Foto cover tidak berubah."); refresh();
    } catch (e) { msg(e.message, true); }
  };
  $("#restoreIntroPhoto").onclick = async () => {
    if (!confirm("Pakai kembali foto Introduction bawaan? Foto cover tidak berubah dan foto yang pernah diunggah tetap tersimpan di Storage.")) return;
    const { error } = await sb.from("settings").upsert({ key: "intro_photo_url", value: "" });
    if (error) return msg(error.message, true);
    $("#introPhoto").value = ""; $("#introPreviewWrap").hidden = true;
    if (introPreviewUrl) URL.revokeObjectURL(introPreviewUrl); introPreviewUrl = "";
    msg("Foto bawaan dipulihkan khusus untuk Introduction."); refresh();
  };
  $("#saveCv").onclick = async () => {
    const f = $("#cvFile").files[0];
    if (!f) return msg("Pilih file CV (PDF) dulu.", true);
    if (f.size > 10 * 1024 * 1024) return msg("File CV maksimal 10 MB.", true);
    try {
      const path = `cv/cv-${Date.now()}.${(f.name.split(".").pop() || "pdf").toLowerCase()}`;
      const up = await sb.storage.from("project-images").upload(path, f, { cacheControl: "3600", contentType: f.type || "application/pdf" });
      if (up.error) return msg(up.error.message, true);
      const cv_url = sb.storage.from("project-images").getPublicUrl(path).data.publicUrl;
      const { error } = await sb.from("settings").upsert({ key: "cv_url", value: cv_url });
      if (error) return msg(error.message, true);
      $("#cvFile").value = ""; msg("CV tersimpan. Tombol CV di bagian Contact sudah aktif."); refresh();
    } catch (e) { msg(e.message, true); }
  };
  $("#removeCv").onclick = async () => {
    if (!confirm("Hapus tombol CV dari situs? File lama tetap ada di Storage.")) return;
    const { error } = await sb.from("settings").upsert({ key: "cv_url", value: "" });
    if (error) return msg(error.message, true);
    msg("Tombol CV disembunyikan."); refresh();
  };
  $("#addInterest").onclick = () => { const n = $("#newInterest").value.trim(); if (n) { $("#newInterest").value = ""; run(sb.from("interests").insert({ name: n, sort_order: interests.length + 1 })); } };
  $("#addSkill").onclick = () => { const n = $("#newSkill").value.trim(); if (n) { $("#newSkill").value = ""; run(sb.from("skills").insert({ name: n, level: $("#newLevel").value, size: +$("#newSize").value, sort_order: skills.length + 1 })); } };

  function showCurrentGallery(urls = []) {
    $("#galleryCurrent").innerHTML = urls.map((entry, i) => {
      const url = typeof entry === "string" ? entry : entry.url, keep = typeof entry === "string" ? true : entry.keep;
      return `<div class="gallery-current__item"><img src="${esc(url)}" width="96" height="64" alt="Current project photo ${i + 1}"><div class="gallery-current__tools"><button type="button" class="ghost" data-photo-move="${i},-1" aria-label="Move photo ${i + 1} earlier" ${i === 0 ? "disabled" : ""}>↑</button><button type="button" class="ghost" data-photo-move="${i},1" aria-label="Move photo ${i + 1} later" ${i === urls.length - 1 ? "disabled" : ""}>↓</button><label><input type="checkbox" data-keep-url="${esc(url)}" ${keep ? "checked" : ""}>Keep ${i + 1}</label></div></div>`;
    }).join("");
  }
  let pendingPreviewUrls = [];
  function previewProjectFiles() {
    pendingPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    pendingPreviewUrls = [...$("#pfile").files].map((f) => URL.createObjectURL(f));
    $("#pendingPhotos").innerHTML = [...$("#pfile").files].map((f, i) => `<figure><img src="${pendingPreviewUrls[i]}" width="88" height="66" alt="Preview ${i + 1}"><figcaption>${esc(f.name)}</figcaption></figure>`).join("");
  }
  $("#pfile").addEventListener("change", previewProjectFiles);
  function resetForm() { ["pid", "pname", "pdesc", "plink", "pGithub", "pfile"].forEach((id) => ($("#" + id).value = "")); pendingPreviewUrls.forEach((url) => URL.revokeObjectURL(url)); pendingPreviewUrls = []; $("#pendingPhotos").innerHTML = ""; $("#porder").value = 0; $("#galleryCurrent").innerHTML = ""; $("#formTitle").textContent = "Tambah proyek baru"; renderChecks([]); }
  $("#resetBtn").onclick = resetForm;
  $("#saveBtn").onclick = async () => {
    if (!$("#pname").value.trim()) return msg("Project name is required.", true);
    try {
      const id = $("#pid").value, files = [...$("#pfile").files];
      const projectFolder = `projects/${$("#pname").value.trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project"}`;
      const gallery_urls = [...document.querySelectorAll("#galleryCurrent [data-keep-url]:checked")].map((el) => el.dataset.keepUrl);
      for (const file of files) gallery_urls.push(await upload(sb, file, 1400, false, projectFolder));
      const row = {
        name: $("#pname").value.trim(), description: $("#pdesc").value, demo_url: $("#plink").value || null, github_url: $("#pGithub").value || null,
        gallery_urls, image_url: gallery_urls[0] || null,
        skills: [...document.querySelectorAll("#skillChecks input:checked")].map((i) => i.value), sort_order: +$("#porder").value || 0
      };
      const { error } = id ? await sb.from("projects").update(row).eq("id", id) : await sb.from("projects").insert(row);
      if (error) return msg(error.message, true);
      resetForm(); msg("Proyek dan galeri fotonya tersimpan."); refresh();
    } catch (e) { msg(e.message, true); }
  };

  document.addEventListener("click", async (e) => {
    const t = e.target.dataset;
    if (t.photoMove) {
      const [fromText, deltaText] = t.photoMove.split(","), from = +fromText, to = from + +deltaText;
      const current = [...$("#galleryCurrent").children].map((item) => ({ url: item.querySelector("[data-keep-url]").dataset.keepUrl, keep: item.querySelector("[data-keep-url]").checked }));
      if (to >= 0 && to < current.length) { [current[from], current[to]] = [current[to], current[from]]; showCurrentGallery(current); }
      return;
    }
    if (t.saveskill) {
      const id = t.saveskill, oldName = skills.find((s) => String(s.id) === id)?.name, name = document.querySelector(`[data-skill-name="${id}"]`).value.trim(), level = document.querySelector(`[data-skill-level="${id}"]`).value, sort_order = +document.querySelector(`[data-skill-order="${id}"]`).value || 0;
      if (!name) return msg("Skill name is required.", true);
      if (skills.some((s) => String(s.id) !== id && s.name.toLowerCase() === name.toLowerCase())) return msg("A skill with that name already exists.", true);
      if (oldName && oldName !== name) {
        const { data, error } = await sb.from("projects").select("id,skills");
        if (error) return msg(error.message, true);
        for (const p of data.filter((x) => (x.skills || []).includes(oldName))) {
          const result = await sb.from("projects").update({ skills: p.skills.map((x) => x === oldName ? name : x) }).eq("id", p.id);
          if (result.error) return msg(result.error.message, true);
        }
      }
      run(sb.from("skills").update({ name, level, sort_order, size: +document.querySelector(`[data-size="${id}"]`).value }).eq("id", id));
    }
    if (t.saveinterest) {
      const id = t.saveinterest, name = document.querySelector(`[data-interest-name="${id}"]`).value.trim(), sort_order = +document.querySelector(`[data-interest-order="${id}"]`).value || 0;
      if (!name) return msg("Interest label is required.", true);
      run(sb.from("interests").update({ name, sort_order }).eq("id", id));
    }
    if (t.edit) {
      const p = projects.find((x) => String(x.id) === t.edit);
      $("#pid").value = p.id; $("#pname").value = p.name; $("#pdesc").value = p.description || ""; $("#plink").value = p.demo_url || ""; $("#pGithub").value = p.github_url || ""; $("#porder").value = p.sort_order || 0;
      showCurrentGallery(p.gallery_urls?.length ? p.gallery_urls : (p.image_url ? [p.image_url] : [])); $("#formTitle").textContent = `Edit foto & detail: ${p.name}`; renderChecks(p.skills || []);
      $("#projectEditor").scrollIntoView({ behavior: "smooth" });
    }
    if (t.del && confirm("Delete this project?")) run(sb.from("projects").delete().eq("id", t.del));
    if (t.delskill && confirm("Delete this skill and remove it from project tags?")) {
      const s = skills.find((x) => String(x.id) === t.delskill);
      const { data, error } = await sb.from("projects").select("id,skills");
      if (error) return msg(error.message, true);
      for (const p of data.filter((x) => (x.skills || []).includes(s?.name))) {
        const result = await sb.from("projects").update({ skills: p.skills.filter((x) => x !== s.name) }).eq("id", p.id);
        if (result.error) return msg(result.error.message, true);
      }
      run(sb.from("skills").delete().eq("id", t.delskill));
    }
    if (t.delint) run(sb.from("interests").delete().eq("id", t.delint));
  });
}