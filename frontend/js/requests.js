const params = new URLSearchParams(window.location.search);
const campId = params.get("campId");

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user) return (window.location.href = "login.html");
  await loadRequests();
});

function statusBadge(status) {
  const s = String(status || "PENDING").toUpperCase();
  if (s === "APPROVED")
    return `<span class="status-badge approved">✅ Onaylandı</span>`;
  if (s === "REJECTED")
    return `<span class="status-badge rejected">❌ Reddedildi</span>`;
  if (s === "CANCELED")
    return `<span class="status-badge canceled">🚫 İptal</span>`;
  return `<span class="status-badge pending">⏳ Beklemede</span>`;
}

async function loadRequests() {
  const list = document.getElementById("request-list");

  if (!campId) {
    list.innerHTML = `<p class="error-message">campId bulunamadı.</p>`;
    return;
  }

  try {
    const requests = await apiFetch(`/join/requests/${campId}`);

    if (!Array.isArray(requests) || requests.length === 0) {
      list.innerHTML = `<p class="muted">Hiç katılım talebi yok.</p>`;
      return;
    }

    list.innerHTML = "";

    requests.forEach((req) => {
      const items =
        Array.isArray(req.itemsProvided) && req.itemsProvided.length
          ? req.itemsProvided.join(", ")
          : "Yok";

      const joinDates =
        req.joinStartDate || req.joinEndDate
          ? `<p><strong>Katılım Tarihi:</strong> ${
              req.joinStartDate || "?"
            } - ${req.joinEndDate || "?"}</p>`
          : "";

      const status = String(req.status || "PENDING").toUpperCase();

      const actions =
        status === "PENDING"
          ? `
            <div class="req-actions">
              <button class="req-btn accept" data-accept="${req.id}">Onayla</button>
              <button class="req-btn reject" data-reject="${req.id}">Reddet</button>
            </div>
          `
          : `<p class="muted">Bu talep için işlem yapılmış.</p>`;

      const u = req.user || {};
      const userId = u.id ?? null;

      const userText = `@${u.username || "-"}`;

      const userLink = userId
        ? `<a class="user-link" href="user_profile.html?userId=${encodeURIComponent(
            userId
          )}"><strong>${escapeHtml(userText)}</strong></a>`
        : `<strong>${escapeHtml(userText)}</strong>`;

      const userLine = `
  <p class="user-line">
    ${userLink}
    <span class="muted">(${escapeHtml(u.name || "-")})</span>
    ${statusBadge(req.status)}
  </p>
`;

      const card = document.createElement("div");
      card.className = "request-card";
      card.innerHTML = `
        ${userLine}
        <p><strong>Mesaj:</strong> ${escapeHtml(req.message || "Mesaj yok")}</p>
        ${joinDates}
        <p><strong>Getirecek Eşyalar:</strong> ${escapeHtml(items)}</p>
        ${actions}
      `;

      list.appendChild(card);
    });

    list.querySelectorAll("[data-accept]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-accept");
        await acceptRequest(id);
      });
    });

    list.querySelectorAll("[data-reject]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-reject");
        await rejectRequest(id);
      });
    });
  } catch (err) {
    console.error(err);
    list.innerHTML = `<p class="error-message">${err.message}</p>`;
  }
}

async function acceptRequest(requestId) {
  try {
    await apiFetch(`/join/accept/${requestId}`, { method: "PUT" });
    alert("Katılım onaylandı ✅");
    await loadRequests();
  } catch (err) {
    alert(err.message);
  }
}

async function rejectRequest(requestId) {
  if (!confirm("Bu talebi reddetmek istediğinizden emin misiniz?")) return;

  try {
    await apiFetch(`/join/reject/${requestId}`, { method: "PUT" });
    alert("Talep reddedildi ❌");
    await loadRequests();
  } catch (err) {
    alert(err.message);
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
