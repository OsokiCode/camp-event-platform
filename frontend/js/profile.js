document.addEventListener("DOMContentLoaded", loadProfile);

async function loadProfile() {
  const localUser = JSON.parse(localStorage.getItem("user") || "null");
  if (!localUser) {
    location.href = "login.html";
    return;
  }

  try {
    const me = await apiFetch("/profile/me");

    document.getElementById("profileName").innerText = me.name || "-";
    document.getElementById("profileUsername").innerText =
      "@" + (me.username || "-");

    const userInfo = document.getElementById("userInfo");
    if (userInfo) {
      userInfo.innerHTML = `
  <div class="meta-row"><strong>Email:</strong> ${escapeHtml(
    me.email || "-"
  )}</div>
`;
    }

    const created = await apiFetch("/profile/my-camps");
    const joinedReqs = await apiFetch("/profile/joined-camps");

    document.getElementById("createdCount").innerText = created.length;
    document.getElementById("joinedCount").innerText = joinedReqs.length;

    renderCamps("myCamps", created);

    renderJoined("joinedCamps", joinedReqs);
  } catch (err) {
    console.error("profile load error:", err);

    if (String(err.message || "").includes("401")) {
      localStorage.clear();
      location.href = "login.html";
      return;
    }

    alert(err.message);
  }
}

function renderCamps(containerId, camps) {
  const el = document.getElementById(containerId);
  if (!el) return;

  el.innerHTML = "";

  if (!Array.isArray(camps) || camps.length === 0) {
    el.innerHTML = `<li class="muted">Kamp bulunamadı</li>`;
    return;
  }

  camps.forEach((c) => {
    const li = document.createElement("li");
    li.className = "list-item";

    li.innerHTML = `
      <div class="mini-row">
        <div>
          <div class="mini-title">${escapeHtml(c.title || "Kamp")}</div>
          <div class="muted">${escapeHtml(c.location || "-")}</div>
        </div>
        <a class="btn btn-sm" href="camp_detail.html?id=${c.id}">Detay</a>
      </div>
    `;

    el.appendChild(li);
  });
}

function renderJoined(containerId, reqs) {
  const el = document.getElementById(containerId);
  if (!el) return;

  el.innerHTML = "";

  if (!Array.isArray(reqs) || reqs.length === 0) {
    el.innerHTML = `<li class="muted">Henüz katılım talebin yok</li>`;
    return;
  }

  reqs.forEach((r) => {
    const camp = r.camp || {};
    const status = String(r.status || "PENDING").toUpperCase();

    const li = document.createElement("li");
    li.className = "list-item";

    li.innerHTML = `
      <div class="mini-row">
        <div>
          <div class="mini-title">${escapeHtml(camp.title || "Kamp")}</div>
          <div class="muted">${escapeHtml(camp.location || "-")}</div>
        </div>

        <div style="display:flex; gap:10px; align-items:center;">
          <span class="status-badge ${statusClass(status)}">${statusLabel(
      status
    )}</span>
          <a class="btn btn-sm" href="camp_detail.html?id=${camp.id}">Detay</a>
        </div>
      </div>
    `;

    el.appendChild(li);
  });
}

function statusLabel(status) {
  switch (status) {
    case "APPROVED":
      return "Onaylandı";
    case "REJECTED":
      return "Reddedildi";
    case "CANCELED":
      return "İptal";
    default:
      return "Beklemede";
  }
}

function statusClass(status) {
  switch (status) {
    case "APPROVED":
      return "approved";
    case "REJECTED":
      return "rejected";
    case "CANCELED":
      return "canceled";
    default:
      return "pending";
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
