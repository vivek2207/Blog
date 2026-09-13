const STATUS = {
  operational: { label: "Operational", tone: "good" },
  degraded: { label: "Degraded performance", tone: "warn" },
  partial_outage: { label: "Partial outage", tone: "warn" },
  major_outage: { label: "Major outage", tone: "bad" },
  maintenance: { label: "Maintenance", tone: "maint" },
  investigating: { label: "Investigating", tone: "warn" },
  identified: { label: "Identified", tone: "warn" },
  monitoring: { label: "Monitoring", tone: "warn" },
  resolved: { label: "Resolved", tone: "good" }
};

const RANK = {
  operational: 0,
  maintenance: 1,
  degraded: 2,
  partial_outage: 3,
  major_outage: 4
};

const $ = (id) => document.getElementById(id);

function chip(status) {
  const meta = STATUS[status] || STATUS.operational;
  return `<span class="chip tone-${meta.tone}"><i></i>${meta.label}</span>`;
}

function formatWhen(iso, timeZone) {
  if (!iso) return "";
  const date = new Date(iso);
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone
  }).format(date);
}

function overall(services) {
  return services.reduce((worst, service) => {
    return RANK[service.status] > RANK[worst] ? service.status : worst;
  }, "operational");
}

function headline(status) {
  if (status === "operational") return "All systems operational";
  if (status === "maintenance") return "Scheduled maintenance in progress";
  if (status === "degraded" || status === "partial_outage") return "Some systems are having issues";
  return "A major outage is affecting services";
}

function barClass(char) {
  if (char === "d") return "d";
  if (char === "x") return "x";
  if (char === "m") return "m";
  if (char === "n") return "n";
  return "";
}

function renderServices(data) {
  const days = 90;
  $("services").innerHTML = data.services
    .map((service) => {
      const series = (data.uptime?.[service.id] || "n".repeat(days)).padEnd(days, "n").slice(-days);
      const bars = [...series]
        .map((char) => `<span class="${barClass(char)}" title="${char}"></span>`)
        .join("");
      return `
        <article class="service">
          <div>
            <h4>${service.name}</h4>
            <p>${service.description || ""}</p>
          </div>
          ${chip(service.status)}
          <div class="bars" aria-hidden="true">${bars}</div>
          <div class="uptime-note"><span>90 days ago</span><span>Today</span></div>
        </article>
      `;
    })
    .join("");
}

function renderIncidents(data) {
  if (!data.incidents?.length) {
    $("incidents").innerHTML = `<p class="empty">No incidents in the current window.</p>`;
    return;
  }

  $("incidents").innerHTML = data.incidents
    .map((incident) => {
      const open = !incident.resolvedAt;
      const when = open
        ? `Started ${formatWhen(incident.startedAt, data.timezone)}`
        : `${formatWhen(incident.startedAt, data.timezone)} – ${formatWhen(incident.resolvedAt, data.timezone)}`;
      const updates = (incident.updates || [])
        .slice()
        .reverse()
        .map(
          (update) => `
            <div class="update">
              <strong>${STATUS[update.status]?.label || update.status}</strong>
              <time>${formatWhen(update.at, data.timezone)}</time>
              <p>${update.message}</p>
            </div>
          `
        )
        .join("");
      return `
        <article class="incident">
          <header>
            <h4>${incident.title}</h4>
            ${chip(open ? incident.severity : "resolved")}
          </header>
          <p class="when">${when}</p>
          ${updates}
        </article>
      `;
    })
    .join("");
}

function render(data) {
  document.title = `${data.title} · Status`;
  $("title").textContent = data.title;
  $("org").textContent = data.org || "";
  const status = overall(data.services);
  $("banner").innerHTML = `
    <div>
      <h2>${headline(status)}</h2>
      <p>${data.description}</p>
    </div>
    ${chip(status)}
  `;
  $("updated").textContent = `Updated ${formatWhen(data.updatedAt, data.timezone)}`;
  $("contact").innerHTML = data.contact
    ? `Questions? <a href="mailto:${data.contact}">${data.contact}</a>`
    : "";
  $("pulse").style.background =
    STATUS[status].tone === "good" ? "var(--good)" : STATUS[status].tone === "bad" ? "var(--bad)" : "var(--warn)";
  renderServices(data);
  renderIncidents(data);
}

async function boot() {
  try {
    const res = await fetch("./data/status.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Could not load status data");
    render(await res.json());
  } catch (error) {
    $("banner").innerHTML = `
      <div>
        <h2>Status data unavailable</h2>
        <p>${error.message}. Check docs/data/status.json and refresh.</p>
      </div>
      ${chip("major_outage")}
    `;
  }
}

boot();
setInterval(boot, 60_000);
