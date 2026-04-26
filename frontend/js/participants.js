const params = new URLSearchParams(window.location.search);
const campId = params.get("campId");

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user) return (window.location.href = "login.html");
  await loadParticipants();
});

async function loadParticipants() {
  const list = document.getElementById("participant-list");

  if (!campId) {
    list.innerHTML = `<p class="error-message">Camp ID bulunamadı!</p>`;
    return;
  }

  try {
    const participants = await apiFetch(`/camps/${campId}/participants`);

    if (!Array.isArray(participants) || participants.length === 0) {
      list.innerHTML = `<p class="muted">Henüz onaylanan katılımcı yok.</p>`;
      return;
    }

    list.innerHTML = "";

    participants.forEach((req) => {
      const u = req.user || {};
      const items =
        Array.isArray(req.itemsProvided) && req.itemsProvided.length
          ? req.itemsProvided.join(", ")
          : "Yok";

      const joinDates =
        req.joinStartDate || req.joinEndDate
          ? `<p><strong>Katılım Tarihi:</strong> ${escapeHtml(
              req.joinStartDate || "?"
            )} - ${escapeHtml(req.joinEndDate || "?")}</p>`
          : "";

      const card = document.createElement("div");
      card.className = "participant-card";
      const userId = u.id ?? null;
      const userText = `@${u.username || "-"}`;

      const userLink = userId
        ? `<a class="user-link" href="user_profile.html?userId=${encodeURIComponent(
            userId
          )}"><strong>${escapeHtml(userText)}</strong></a>`
        : `<strong>${escapeHtml(userText)}</strong>`;

      card.innerHTML = `
  <p class="user-line">
    ${userLink}
    <span class="muted">(${escapeHtml(u.name || "-")})</span>
  </p>

  <p><strong>Mesaj:</strong> ${escapeHtml(req.message || "Mesaj yok")}</p>
  ${joinDates}
  <p><strong>Getireceği Eşyalar:</strong> ${escapeHtml(items)}</p>
`;

      list.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    list.innerHTML = `<p class="error-message">${err.message}</p>`;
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
