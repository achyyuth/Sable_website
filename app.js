/**
 * Sable Official Website — Interactive Engine
 * Crafted by Magnitude Devs
 */

const BOT_INVITE =
  "https://discord.com/oauth2/authorize?client_id=1584760279391141962&permissions=8&integration_type=0&scope=applications.commands+bot";

const CHANNEL_ICONS = {
  text: "#",
  announcement: "📢",
  forum: "🗂️",
  voice: "🔊",
  stage: "🎙️",
};

const ACCESS_LABELS = {
  public: "Public",
  read_only: "Read-Only",
  staff_only: "Staff-Only",
};

const STATE = {
  meta: null,
  templates: [],
  filtered: [],
  activeGroup: "All",
  activeStyle: "all",
  featuredOnly: false,
  sortBy: "featured",
  search: "",
  visibleCount: 24,
  activeModalTemplate: null,
  activeModalChannel: null,
};

// DOM References
const $ = (id) => document.getElementById(id);

const els = {
  mobileMenuBtn: $("mobileMenuBtn"),
  mobileDrawer: $("mobileDrawer"),
  heroShowcaseTabs: $("heroShowcaseTabs"),
  heroShowcaseBody: $("heroShowcaseBody"),
  statTemplates: $("statTemplates"),
  statChannels: $("statChannels"),
  statRoles: $("statRoles"),
  statStyles: $("statStyles"),
  searchInput: $("searchInput"),
  styleFilter: $("styleFilter"),
  sortSelect: $("sortSelect"),
  featuredOnlyBtn: $("featuredOnlyBtn"),
  categoryPills: $("categoryPills"),
  resultsCount: $("resultsCount"),
  templateGrid: $("templateGrid"),
  loadMoreWrap: $("loadMoreWrap"),
  loadMoreBtn: $("loadMoreBtn"),
  randomBlueprintBtn: $("randomBlueprintBtn"),
  previewModal: $("previewModal"),
  modalTitle: $("modalTitle"),
  modalSubtitle: $("modalSubtitle"),
  modalCopyCmdBtn: $("modalCopyCmdBtn"),
  modalCloseBtn: $("modalCloseBtn"),
  simChannels: $("simChannels"),
  simChat: $("simChat"),
  simRoles: $("simRoles"),
  toast: $("toast"),
  // AI Prompt Studio
  studioName: $("studioName"),
  studioNiche: $("studioNiche"),
  studioStyle: $("studioStyle"),
  studioSizeChips: $("studioSizeChips"),
  studioFeatureChips: $("studioFeatureChips"),
  studioBox1: $("studioBox1"),
  studioBox2: $("studioBox2"),
  studioSizeEcho: $("studioSizeEcho"),
  copyBox1Btn: $("copyBox1Btn"),
  copyBox2Btn: $("copyBox2Btn"),
};

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
}

async function copyText(text, label = "Copied to clipboard!") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(label);
  }
}

/* ==========================================================================
   HERO LIVE DISCORD PREVIEW SWITCHER
   ========================================================================== */
function renderHeroShowcase(templateKey) {
  const tpl =
    STATE.templates.find((t) => t.k === templateKey) || STATE.templates[0];
  if (!tpl) return;

  const sidebarHtml = tpl.cats
    .slice(0, 4)
    .map((cat, cIdx) => {
      const chRows = cat.c
        .slice(0, 4)
        .map((ch, i) => {
          const icon = CHANNEL_ICONS[ch.t] || "#";
          const activeClass = cIdx === 0 && i === 0 ? " active" : "";
          return `<div class="mini-ch${activeClass}"><span>${icon}</span><span>${escapeHtml(ch.n)}</span></div>`;
        })
        .join("");
      return `<div class="mini-cat">${escapeHtml(cat.n)}</div>${chRows}`;
    })
    .join("");

  const rolePills = tpl.roles
    .slice(0, 8)
    .map(
      (r) =>
        `<span class="role-pill"><span class="role-dot" style="background:${escapeHtml(r.c)}"></span>${escapeHtml(r.n)}</span>`
    )
    .join("");

  els.heroShowcaseBody.innerHTML = `
    <div class="mini-discord-sidebar">
      <div class="mini-server-header">
        <span>${escapeHtml(tpl.name)}</span>
        <span style="font-size:0.68rem;color:#949ba4;">${tpl.chCount} ch</span>
      </div>
      ${sidebarHtml}
    </div>
    <div class="mini-discord-main">
      <div>
        <div class="sable-msg-head">
          <img src="./favicon.svg" alt="" width="24" height="24" />
          <strong style="font-size:0.84rem;color:#fff;">Sable</strong>
          <span class="app-tag">APP</span>
          <span style="font-size:0.7rem;color:#71717a;">Today</span>
        </div>
        <div class="sable-embed-card">
          <h4>${escapeHtml(tpl.name)}</h4>
          <p>${escapeHtml(tpl.desc)}</p>
          <div style="font-size:0.7rem;color:#a1a1aa;margin-bottom:6px;font-weight:600;">
            Roles (${tpl.roleCount}) • ${tpl.catCount} Categories • ${tpl.chCount} Channels
          </div>
          <div class="role-pills">${rolePills}</div>
          <div style="margin-top:10px;font-size:0.67rem;color:#71717a;">
            ${escapeHtml(tpl.styleName)} • Magnitude Devs
          </div>
        </div>
        <div class="mini-btn-row">
          <span class="fake-dc-btn green">Wipe All &amp; Build</span>
          <span class="fake-dc-btn red">Build (Keep)</span>
          <span class="fake-dc-btn blurple">Regenerate</span>
        </div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-xs" id="heroOpenModalBtn">Open Full Preview</button>
        <button class="btn btn-secondary btn-xs" id="heroCopyCmdBtn">Copy /blueprint</button>
      </div>
    </div>
  `;

  $("heroOpenModalBtn")?.addEventListener("click", () => openPreviewModal(tpl));
  $("heroCopyCmdBtn")?.addEventListener("click", () =>
    copyText(`/blueprint preset:${tpl.k}`, `Copied /blueprint preset:${tpl.k}`)
  );
}

/* ==========================================================================
   220 BLUEPRINTS EXPLORER
   ========================================================================== */
function buildFiltersUI() {
  // Style dropdown
  const styles = STATE.meta.styles || {};
  Object.entries(styles).forEach(([k, label]) => {
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = label;
    els.styleFilter.appendChild(opt);
  });

  // Category pills with exact counts
  const counts = {};
  for (const t of STATE.templates) {
    counts[t.group] = (counts[t.group] || 0) + 1;
  }

  const allGroups = ["All", ...(STATE.meta.groups || [])];
  els.categoryPills.innerHTML = allGroups
    .map((g) => {
      const cnt = g === "All" ? STATE.templates.length : counts[g] || 0;
      const active = g === STATE.activeGroup ? " active" : "";
      return `<button type="button" class="cat-pill${active}" data-group="${escapeHtml(g)}" role="tab" aria-selected="${g === STATE.activeGroup}">
        <span>${escapeHtml(g)}</span>
        <span class="cnt">${cnt}</span>
      </button>`;
    })
    .join("");

  els.categoryPills.querySelectorAll(".cat-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.activeGroup = btn.dataset.group;
      STATE.visibleCount = 24;
      els.categoryPills.querySelectorAll(".cat-pill").forEach((b) => {
        const isAct = b === btn;
        b.classList.toggle("active", isAct);
        b.setAttribute("aria-selected", String(isAct));
      });
      applyFiltersAndRender();
    });
  });
}

function applyFiltersAndRender() {
  const q = STATE.search.trim().toLowerCase();

  let list = STATE.templates.filter((t) => {
    if (STATE.activeGroup !== "All" && t.group !== STATE.activeGroup) return false;
    if (STATE.activeStyle !== "all" && t.style !== STATE.activeStyle) return false;
    if (STATE.featuredOnly && !t.featured) return false;
    if (!q) return true;
    const hay = `${t.k} ${t.name} ${t.group} ${t.styleName} ${t.tags} ${t.desc}`.toLowerCase();
    return hay.includes(q);
  });

  if (STATE.sortBy === "featured") {
    list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.chCount - a.chCount);
  } else if (STATE.sortBy === "channels") {
    list.sort((a, b) => b.chCount - a.chCount);
  } else if (STATE.sortBy === "roles") {
    list.sort((a, b) => b.roleCount - a.roleCount);
  } else if (STATE.sortBy === "az") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  STATE.filtered = list;
  renderTemplateGrid();
}

function renderTemplateGrid() {
  const total = STATE.filtered.length;
  const shown = STATE.filtered.slice(0, STATE.visibleCount);

  els.resultsCount.textContent =
    total === 0
      ? "No blueprints matched your filters."
      : `Showing ${shown.length} of ${total} unique blueprints`;

  if (total === 0) {
    els.templateGrid.innerHTML = `
      <div class="tpl-card" style="grid-column: 1 / -1; text-align:center; padding:42px 20px;">
        <h3 class="tpl-title">No matching blueprints</h3>
        <p class="tpl-desc" style="min-height:auto;max-width:440px;margin:0 auto 16px;">
          Try clearing your search or use Sable's AI Prompt Studio below to architect a 100% custom server from scratch.
        </p>
        <div>
          <button id="resetFiltersBtn" class="btn btn-primary btn-sm">Reset Filters</button>
        </div>
      </div>
    `;
    $("resetFiltersBtn")?.addEventListener("click", () => {
      STATE.activeGroup = "All";
      STATE.activeStyle = "all";
      STATE.featuredOnly = false;
      STATE.search = "";
      els.searchInput.value = "";
      els.styleFilter.value = "all";
      els.featuredOnlyBtn.setAttribute("aria-pressed", "false");
      els.featuredOnlyBtn.classList.remove("btn-primary");
      els.featuredOnlyBtn.classList.add("btn-secondary");
      els.categoryPills.querySelectorAll(".cat-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.group === "All");
      });
      applyFiltersAndRender();
    });
    els.loadMoreWrap.style.display = "none";
    return;
  }

  els.templateGrid.innerHTML = shown
    .map((t) => {
      const sampleCat = t.cats[1] || t.cats[0];
      const sampleChs = (sampleCat?.c || []).slice(0, 4);
      const dots = t.roles
        .slice(0, 6)
        .map((r) => `<i style="background:${escapeHtml(r.c)}" title="${escapeHtml(r.n)}"></i>`)
        .join("");

      return `
        <article class="tpl-card" data-key="${escapeHtml(t.k)}">
          <div>
            <div class="tpl-card-top">
              <span class="tpl-group-tag">${escapeHtml(t.group)}</span>
              ${t.featured ? '<span class="tpl-featured-star">★ Featured</span>' : `<span style="font-size:0.71rem;color:var(--text-muted);">${escapeHtml(t.styleName.split(" ")[0])}</span>`}
            </div>
            <h3 class="tpl-title">${escapeHtml(t.name)}</h3>
            <p class="tpl-desc">${escapeHtml(t.desc)}</p>

            <div class="tpl-preview-box">
              <div class="tpl-preview-cat">${escapeHtml(sampleCat?.n || "")}</div>
              <div class="tpl-preview-chs">
                ${sampleChs
                  .map(
                    (ch) =>
                      `<div class="tpl-preview-ch">${CHANNEL_ICONS[ch.t] || "#"} ${escapeHtml(ch.n)}</div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          <div>
            <div class="tpl-palette-row">
              <span>${t.catCount} cats • ${t.chCount} ch • ${t.roleCount} roles</span>
              <span class="palette-dots" aria-label="Role color palette">${dots}</span>
            </div>
            <div class="tpl-actions">
              <button type="button" class="btn btn-primary btn-xs js-preview" data-key="${escapeHtml(t.k)}">
                Live Preview
              </button>
              <button type="button" class="btn btn-secondary btn-xs js-copy" data-key="${escapeHtml(t.k)}">
                Copy Command
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  els.templateGrid.querySelectorAll(".js-preview").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tpl = STATE.templates.find((x) => x.k === btn.dataset.key);
      if (tpl) openPreviewModal(tpl);
    });
  });

  els.templateGrid.querySelectorAll(".js-copy").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(`/blueprint preset:${btn.dataset.key}`, `Copied /blueprint preset:${btn.dataset.key}`);
    });
  });

  if (shown.length < total) {
    els.loadMoreWrap.style.display = "flex";
    els.loadMoreBtn.textContent = `Load More (${total - shown.length} remaining)`;
  } else {
    els.loadMoreWrap.style.display = "none";
  }
}

/* ==========================================================================
   INTERACTIVE DISCORD CLIENT PREVIEW MODAL
   ========================================================================== */
function openPreviewModal(tpl) {
  STATE.activeModalTemplate = tpl;
  els.modalTitle.textContent = tpl.name;
  els.modalSubtitle.textContent = `${tpl.group} • ${tpl.styleName} • ${tpl.catCount} categories • ${tpl.chCount} channels • ${tpl.roleCount} roles`;

  // Render categories & channels
  let firstCh = null;
  let firstCat = null;

  els.simChannels.innerHTML = tpl.cats
    .map((cat, cIdx) => {
      const lockBadge =
        cat.a === "staff_only" ? "🔒" : cat.a === "read_only" ? "👁️" : "";
      const chButtons = cat.c
        .map((ch, chIdx) => {
          if (!firstCh) {
            firstCh = ch;
            firstCat = cat;
          }
          const icon = CHANNEL_ICONS[ch.t] || "#";
          const rightBadge =
            ch.a === "staff_only"
              ? "🔒"
              : ch.s > 0
              ? `${ch.s}s`
              : ch.a === "read_only"
              ? "RO"
              : "";
          return `
            <button type="button" class="sim-ch-btn" data-cidx="${cIdx}" data-chidx="${chIdx}">
              <span class="sim-ch-left">
                <span>${icon}</span>
                <span class="sim-ch-name">${escapeHtml(ch.n)}</span>
              </span>
              ${rightBadge ? `<span class="sim-ch-badge">${rightBadge}</span>` : ""}
            </button>
          `;
        })
        .join("");
      return `
        <div class="sim-cat-title">
          <span>${escapeHtml(cat.n)}</span>
          <span>${lockBadge}</span>
        </div>
        ${chButtons}
      `;
    })
    .join("");

  els.simChannels.querySelectorAll(".sim-ch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = tpl.cats[Number(btn.dataset.cidx)];
      const ch = cat.c[Number(btn.dataset.chidx)];
      selectModalChannel(tpl, cat, ch, btn);
    });
  });

  // Render roles sidebar
  els.simRoles.innerHTML = `
    <div class="sim-roles-head">Role Hierarchy (${tpl.roleCount})</div>
    ${tpl.roles
      .map(
        (r) => `
      <div class="sim-role-item">
        <span class="sim-role-left">
          <span class="role-dot" style="background:${escapeHtml(r.c)}"></span>
          <span class="sim-role-name" style="color:${escapeHtml(r.c)}">${escapeHtml(r.n)}</span>
        </span>
        ${r.s ? '<span class="sim-role-tag">STAFF</span>' : r.h ? '<span class="sim-role-tag">HOIST</span>' : ""}
      </div>
    `
      )
      .join("")}
  `;

  const firstBtn = els.simChannels.querySelector(".sim-ch-btn");
  if (firstCh && firstCat) {
    selectModalChannel(tpl, firstCat, firstCh, firstBtn);
  }

  els.previewModal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function selectModalChannel(tpl, cat, ch, activeBtn) {
  els.simChannels
    .querySelectorAll(".sim-ch-btn")
    .forEach((b) => b.classList.toggle("active", b === activeBtn));

  const icon = CHANNEL_ICONS[ch.t] || "#";
  const accessLabel = ACCESS_LABELS[ch.a] || "Public";
  const cmdStr = `/blueprint preset:${tpl.k}`;

  els.simChat.innerHTML = `
    <div class="sim-chat-bar">
      <h4>${icon} ${escapeHtml(ch.n)}</h4>
      <p>${escapeHtml(ch.d || `${tpl.name} — ${ch.t} channel inside ${cat.n}.`)}</p>
      <div class="sim-pills">
        <span class="sim-pill">Type: ${escapeHtml(ch.t)}</span>
        <span class="sim-pill">Access: ${escapeHtml(accessLabel)}</span>
        <span class="sim-pill">Slowmode: ${ch.s > 0 ? `${ch.s}s` : "Off"}</span>
        <span class="sim-pill">Category: ${escapeHtml(cat.n)}</span>
      </div>
    </div>

    <div class="sable-embed-card" style="padding:16px;">
      <div class="sable-msg-head">
        <img src="./favicon.svg" alt="" width="24" height="24" />
        <strong style="color:#fff;">Sable</strong>
        <span class="app-tag">APP</span>
        <span style="font-size:0.74rem;color:#71717a;">Instant Zero-API Deployment</span>
      </div>
      <h4>Build Complete: ${escapeHtml(tpl.name)}</h4>
      <p>${escapeHtml(tpl.desc)}</p>
      <p style="color:#d4d4d8;margin-bottom:0;">
        Created <strong>${tpl.roleCount}</strong> color-coded role(s),
        <strong>${tpl.catCount}</strong> category(s), and
        <strong>${tpl.chCount}</strong> channel(s) using the
        <strong>${escapeHtml(tpl.styleName)}</strong> visual system.
      </p>
      <div style="margin-top:10px;font-size:0.72rem;color:#71717a;">
        Built by Sable • Magnitude Devs
      </div>
    </div>

    <div class="sim-cmd-box">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:0.82rem;font-weight:600;color:#e4e4e7;">Deploy this exact server in Discord</span>
        <button type="button" class="btn btn-primary btn-xs" id="simInlineCopyBtn">Copy Command</button>
      </div>
      <code>${escapeHtml(cmdStr)}</code>
      <p style="margin:10px 0 0;font-size:0.78rem;color:#a1a1aa;">
        1. <a href="${BOT_INVITE}" target="_blank" rel="noopener noreferrer" style="color:#fff;text-decoration:underline;">Add Sable to your server</a>
        &nbsp;→&nbsp; 2. Run <code>${escapeHtml(cmdStr)}</code>
        &nbsp;→&nbsp; 3. Click <strong>Wipe All &amp; Build</strong>.
      </p>
    </div>
  `;

  $("simInlineCopyBtn")?.addEventListener("click", () =>
    copyText(cmdStr, `Copied ${cmdStr}`)
  );
}

function closePreviewModal() {
  els.previewModal.classList.remove("open");
  document.body.style.overflow = "";
}

/* ==========================================================================
   AI PROMPT STUDIO (/build GENERATOR)
   ========================================================================== */
const STUDIO_STATE = {
  size: "medium",
  features: new Set(["giveaways", "tickets", "j2c", "forums", "staff"]),
};

const STYLE_PROMPTS = {
  obsidian_bar: `Use Sable's Obsidian & Platinum minimalist aesthetic:
- Category headers: "| 01 • SECTION |" (bold uppercase with vertical bars)
- Text channels: "◦・" + clean lowercase name
- Voice channels: "◈ " + clean title
- Role palette: jet-black, pure white (#FFFFFF), platinum (#E4E4E7), silver (#A1A1AA), charcoal (#52525B)`,
  dot_minimal: `Use a minimalist Braille-dot aesthetic:
- Category headers: "﹒⠀⠀⠀⠀001 · Section⠀⠀⠀⠀﹒﹒"
- Text channels: soft emoji + "﹒" + lowercase slug (e.g. ✨﹒welcome, 💬﹒general)
- Voice channels: "☁️ ﹕ " + title (keep "Join to Create" plain)
- Role palette: obsidian white, soft lavender, muted silver`,
  slash_dev: `Use a sleek developer slash engineering style:
- Category headers: "// SECTION NAME"
- Text channels: "›・" + lowercase slug (use forum channels for help & bug reports)
- Voice channels: "⟐ " + title
- Keep automated webhook/update feeds in their own read-only category`,
  celestial: `Use a dreamy Celestial Starlight aesthetic:
- Category headers: "✧ ── ☾ Section ☽ ── ✧"
- Text channels: "⋆｡°✩・" + lowercase slug
- Voice channels: "☾ · " + title
- Role palette: moonlight white (#F8FAFC), soft lilac (#DDD6FE), astral violet (#818CF8)`,
  cafe_soft: `Use a cozy cafe & soft coquette aesthetic:
- Category headers: start with "୨୧" and end with "!" (e.g. "୨୧Info!", "୨୧Daily!", "୨୧Tickets!")
- Text channels: soft emoji + "・" + clean name (☕, 🎀, 🌷, 🌙, 🧸, ⭐, ☁️)
- Voice channels: "୨୧・" + title
- Role names: prefix with "୨୧ • " and warm pastel/mocha colors`,
  tactical_esports: `Use a high-clarity tactical esports HUD style:
- Category headers: "[ 01 // SECTION ]"
- Text channels: "▸・" + lowercase slug
- Voice channels: "🎧 [ " + title + " ]"
- Role palette: crimson red (#EF4444), amber gold (#F59E0B), tactical slate (#94A3B8)`,
  heraldic_crest: `Use a royal heraldic fantasy crest aesthetic:
- Category headers: "❖ SECTION NAME ❖"
- Text channels: "⚜・" + lowercase slug
- Voice channels: "🛡️ " + title
- Role palette: royal gold (#F59E0B), deep crimson (#DC2626), parchment ivory (#E7E5E4)`,
};

const NICHE_SECTIONS = {
  chill: "cozy daily chatting, late-night talks, introductions, media & selfies, playlists, QOTD polls, and chill voice lounges",
  gaming: "squad LFG, clips & highlights, patch alerts, tournaments, strategy discussions, and team voice lobbies",
  shop: "read-only terms of service, live catalog & pricing, restock alerts, verified customer vouches, legit proofs, and order handling",
  dev: "documentation, project showcase, code help & debugging forums, isolated read-only GitHub/CI update feeds, and pair-coding voice rooms",
  anime: "spoiler-free episode chats, separated manga-spoilers, fan art & AMV edits, seasonal recommendations, and watch party stages",
  rp: "clear OOC vs In-Character separation, lore & rules codex, character sheet/whitelist applications, faction rooms, and radio/table voice channels",
  study: "exam notices, daily accountability check-ins, subject doubt-solving forums, notes & PDF vault, and Pomodoro / silent cam study voice rooms",
};

function updatePromptStudio() {
  const name = (els.studioName.value || "My Server").trim();
  const niche = els.studioNiche.value;
  const styleKey = els.studioStyle.value;
  const feats = STUDIO_STATE.features;

  const modules = [];
  modules.push("1. Welcome & Info (read-only): welcome, rules, announcements (announcement channel), self-roles, and booster perks.");
  modules.push(`2. Core Hub: tailored channels for ${NICHE_SECTIONS[niche] || NICHE_SECTIONS.chill}.`);
  if (feats.has("trading")) modules.push("3. Trading / Market: trading channels with 10s slowmode, value checks, and vouches.");
  if (feats.has("giveaways")) modules.push("• Giveaways & Events (read-only): main giveaways, flash drops, event rules, and winner proofs.");
  if (feats.has("tickets")) modules.push("• Support & Tickets: open-ticket desk, claim tickets, and FAQ.");
  if (feats.has("forums")) modules.push("• Interactive Forums: dedicated Discord forum channels for suggestions, help, and showcases.");
  if (feats.has("bots")) modules.push("• Bots & Games: bot commands, counting (3s slowmode), and OwO/minigames.");
  if (feats.has("confessions")) modules.push("• Confessions: anonymous confessions channel (5s slowmode) and QOTD polls.");
  if (feats.has("j2c")) modules.push("• Voice Hub: Join to Create, themed voice lounges, and a community Stage channel.");
  if (feats.has("staff")) modules.push("• Staff HQ (staff-only): staff chat, mod logs, and ticket logs.");

  const box1 = `Create an original, polished Discord server named "${name}" built for ${NICHE_SECTIONS[niche] || "community engagement"}. Keep channel names cohesive, clutter-free, and complete with short helpful channel topics.\n\nInclude these sections:\n${modules.join("\n")}\n\nCreate a complete 16-20 role hierarchy with cohesive colors: hoisted staff tiers (Owner, Co-Owner, Admin, Moderator, Trial Mod), special/VIP/Booster roles, domain-specific & opt-in ping roles, plus Verified, Member, and Bot.`;

  els.studioBox1.textContent = box1;
  els.studioBox2.textContent = STYLE_PROMPTS[styleKey] || STYLE_PROMPTS.obsidian_bar;
  els.studioSizeEcho.textContent = STUDIO_STATE.size;
}

function initStudio() {
  els.studioName.addEventListener("input", updatePromptStudio);
  els.studioNiche.addEventListener("change", updatePromptStudio);
  els.studioStyle.addEventListener("change", updatePromptStudio);

  els.studioSizeChips.querySelectorAll(".toggle-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      STUDIO_STATE.size = chip.dataset.size;
      els.studioSizeChips
        .querySelectorAll(".toggle-chip")
        .forEach((c) => c.classList.toggle("active", c === chip));
      updatePromptStudio();
    });
  });

  els.studioFeatureChips.querySelectorAll(".toggle-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const f = chip.dataset.feat;
      if (STUDIO_STATE.features.has(f)) {
        STUDIO_STATE.features.delete(f);
        chip.classList.remove("active");
      } else {
        STUDIO_STATE.features.add(f);
        chip.classList.add("active");
      }
      updatePromptStudio();
    });
  });

  els.copyBox1Btn.addEventListener("click", () =>
    copyText(els.studioBox1.textContent, "Copied Box 1 (Server Prompt)!")
  );
  els.copyBox2Btn.addEventListener("click", () =>
    copyText(els.studioBox2.textContent, "Copied Box 2 (Custom Style)!")
  );

  updatePromptStudio();
}

/* ==========================================================================
   BOOT & EVENT WIRING
   ========================================================================== */
async function init() {
  // Mobile menu
  els.mobileMenuBtn.addEventListener("click", () => {
    const open = els.mobileDrawer.classList.toggle("open");
    els.mobileMenuBtn.setAttribute("aria-expanded", String(open));
  });
  els.mobileDrawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => els.mobileDrawer.classList.remove("open"));
  });

  // Hero tabs
  els.heroShowcaseTabs.querySelectorAll(".showcase-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      els.heroShowcaseTabs
        .querySelectorAll(".showcase-tab")
        .forEach((t) => t.classList.toggle("active", t === tab));
      renderHeroShowcase(tab.dataset.key);
    });
  });

  // Explorer controls
  els.searchInput.addEventListener("input", () => {
    STATE.search = els.searchInput.value;
    STATE.visibleCount = 24;
    applyFiltersAndRender();
  });

  els.styleFilter.addEventListener("change", () => {
    STATE.activeStyle = els.styleFilter.value;
    STATE.visibleCount = 24;
    applyFiltersAndRender();
  });

  els.sortSelect.addEventListener("change", () => {
    STATE.sortBy = els.sortSelect.value;
    applyFiltersAndRender();
  });

  els.featuredOnlyBtn.addEventListener("click", () => {
    STATE.featuredOnly = !STATE.featuredOnly;
    STATE.visibleCount = 24;
    els.featuredOnlyBtn.setAttribute("aria-pressed", String(STATE.featuredOnly));
    els.featuredOnlyBtn.classList.toggle("btn-primary", STATE.featuredOnly);
    els.featuredOnlyBtn.classList.toggle("btn-secondary", !STATE.featuredOnly);
    applyFiltersAndRender();
  });

  els.loadMoreBtn.addEventListener("click", () => {
    STATE.visibleCount += 24;
    renderTemplateGrid();
  });

  els.randomBlueprintBtn.addEventListener("click", () => {
    const pool = STATE.filtered.length ? STATE.filtered : STATE.templates;
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openPreviewModal(pick);
  });

  // Modal controls
  els.modalCloseBtn.addEventListener("click", closePreviewModal);
  els.previewModal.addEventListener("click", (e) => {
    if (e.target === els.previewModal) closePreviewModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.previewModal.classList.contains("open")) {
      closePreviewModal();
    }
  });
  els.modalCopyCmdBtn.addEventListener("click", () => {
    const tpl = STATE.activeModalTemplate;
    if (!tpl) return;
    copyText(`/blueprint preset:${tpl.k}`, `Copied /blueprint preset:${tpl.k}`);
  });

  initStudio();

  // Load real 220 blueprints dataset
  try {
    const res = await fetch("./data/blueprints.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    STATE.meta = data.meta;
    STATE.templates = data.templates || [];

    els.statTemplates.textContent = STATE.meta.totalTemplates.toLocaleString();
    els.statChannels.textContent = STATE.meta.totalChannels.toLocaleString();
    els.statRoles.textContent = STATE.meta.totalRoles.toLocaleString();
    els.statStyles.textContent = String(STATE.meta.totalStyles);

    buildFiltersUI();
    renderHeroShowcase("midnight_obsidian_lounge");
    applyFiltersAndRender();
  } catch (err) {
    console.error("Failed to load blueprints.json:", err);
    els.resultsCount.textContent =
      "Could not load ./data/blueprints.json — serve this site via GitHub Pages, Cloudflare Pages, or a local HTTP server.";
  }
}

init();
