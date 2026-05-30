/* ══════════════════════════════════════
   main.js — David Kennedy Emmanuel
   Fetches from Flask backend API
══════════════════════════════════════ */

const API_BASE = "https://portifolio-cbnz.onrender.com"; // ← weka Render URL hapa

/* ── FETCH HELPER ── */
async function get(path) {
  const res = await fetch(API_BASE + path);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

/* ══════════════════════════
   PROFILE
══════════════════════════ */
async function loadProfile() {
  try {
    const p = await get("/api/profile");

    document.getElementById("hero-name").innerHTML = `
      <span>${p.name.split(" ").slice(0,2).join(" ")}</span><br/>
      ${p.name.split(" ").slice(2).join(" ")}`;
    document.getElementById("hero-title").textContent   = p.title;
    document.getElementById("hero-bio").textContent     = p.bio;
    document.getElementById("footer-name").textContent  = p.name;
    document.title = `${p.name} | ${p.title}`;

    const initials = p.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    document.getElementById("avatar-initials").textContent = initials;

  } catch (err) {
    console.error("Profile error:", err.message);
  }
}

/* ══════════════════════════
   SKILLS
   Flask returns: ["Python", "Flask", ...]
══════════════════════════ */
async function loadSkills() {
  const grid = document.getElementById("skills-grid");
  try {
    const skills = await get("/api/skills");
    grid.innerHTML = "";

    skills.forEach(skill => {
      const pill = document.createElement("span");
      pill.className   = "skill-pill reveal";
      pill.textContent = skill;
      grid.appendChild(pill);
    });

    activateReveal();
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--muted)">Could not load skills.</p>`;
    console.error("Skills error:", err.message);
  }
}

/* ══════════════════════════
   QUALIFICATIONS
   Flask returns: [{ degree, institution, year }]
══════════════════════════ */
async function loadQualifications() {
  const list = document.getElementById("qualifications-list");
  try {
    const quals = await get("/api/qualifications");
    list.innerHTML = "";

    quals.forEach(q => {
      const inProgress = q.year.toLowerCase().includes("present");
      const item = document.createElement("div");
      item.className = "timeline-item reveal";
      item.innerHTML = `
        <p class="timeline-year">
          ${q.year}
          <span style="
            margin-left:0.6rem;padding:0.2rem 0.65rem;
            border-radius:4px;font-size:0.72rem;font-weight:700;
            background:${inProgress ? 'rgba(223,208,184,0.1)' : 'rgba(148,137,121,0.15)'};
            color:${inProgress ? 'var(--accent)' : 'var(--muted)'};
            border:1px solid ${inProgress ? 'rgba(223,208,184,0.2)' : 'rgba(148,137,121,0.2)'}">
            ${inProgress ? 'In Progress' : 'Completed'}
          </span>
        </p>
        <p class="timeline-degree">${q.degree}</p>
        <p class="timeline-school">🏛 ${q.institution}</p>`;
      list.appendChild(item);
    });

    activateReveal();
  } catch (err) {
    list.innerHTML = `<p style="color:var(--muted)">Could not load qualifications.</p>`;
    console.error("Qualifications error:", err.message);
  }
}

/* ══════════════════════════
   PROJECTS
   Flask returns: [{ name, description, tech[], link }]
══════════════════════════ */
const emojis = ["🌐", "🏥", "🔄", "📊", "🤖", "💻"];

async function loadProjects() {
  const grid = document.getElementById("projects-grid");
  try {
    const projects = await get("/api/projects");
    grid.innerHTML = "";

    projects.forEach((p, i) => {
      const card = document.createElement("div");
      card.className = "project-card reveal";
      card.innerHTML = `
        <div class="project-emoji">${emojis[i] || "💻"}</div>
        <p class="project-name">${p.name}</p>
        <p class="project-desc">${p.description}</p>
        <div class="project-tech">
          ${(p.tech || []).map(t => `<span class="tech-tag">${t}</span>`).join("")}
        </div>
        <a href="${p.link}" class="project-link" target="_blank">⌥ View on GitHub →</a>`;
      grid.appendChild(card);
    });

    activateReveal();
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--muted)">Could not load projects.</p>`;
    console.error("Projects error:", err.message);
  }
}

/* ══════════════════════════
   CONTACT
   Flask returns: { email, phone, github, whatsapp, location }
══════════════════════════ */
async function loadContact() {
  const cards = document.getElementById("contact-cards");
  try {
    const c = await get("/api/contact");
    cards.innerHTML = "";

    const items = [
      { icon: "📧", label: "Email",    value: c.email,    href: `mailto:${c.email}` },
      { icon: "📞", label: "Phone",    value: c.phone,    href: `tel:${c.phone}` },
      { icon: "📍", label: "Location", value: c.location, href: "#" },
      { icon: "🐙", label: "GitHub",   value: "davidkennedyemmanuel-cyber", href: c.github },
      {
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#25D366">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>`,
        label: "WhatsApp",
        value: c.phone,
        href:  c.whatsapp
      },
    ];

    items.forEach(item => {
      const card = document.createElement("a");
      card.className = "contact-card reveal";
      card.href      = item.href;
      card.target    = item.href.startsWith("http") ? "_blank" : "_self";
      card.innerHTML = `
        <div class="contact-icon">${item.icon}</div>
        <div>
          <p class="contact-label">${item.label}</p>
          <p class="contact-value">${item.value}</p>
        </div>`;
      cards.appendChild(card);
    });

    activateReveal();
  } catch (err) {
    cards.innerHTML = `<p style="color:var(--muted)">Could not load contact info.</p>`;
    console.error("Contact error:", err.message);
  }
}

/* ══════════════════════════
   REVEAL ANIMATION
══════════════════════════ */
function activateReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add("visible"), i * 80);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal:not(.visible)").forEach(el => obs.observe(el));
}

/* ══════════════════════════
   INIT
══════════════════════════ */
document.addEventListener("DOMContentLoaded", () => {
  loadProfile();
  loadSkills();
  loadQualifications();
  loadProjects();
  loadContact();
});
