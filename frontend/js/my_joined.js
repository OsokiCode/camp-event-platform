// js/my_joined.js
document.addEventListener("DOMContentLoaded", loadJoinedCamps);

async function loadJoinedCamps() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const container = document.getElementById("joined-list");

  if (!user) {
    container.innerHTML = `<p class="muted">Bu sayfayı görmek için giriş yapmalısın.</p>`;
    return;
  }

  try {
    const data = await apiFetch(`/profile/joined-camps`);

    if (!Array.isArray(data) || data.length === 0) {
      container.innerHTML = `<p class="muted">Henüz herhangi bir kampa katılım talebin yok.</p>`;
      return;
    }

    container.innerHTML = "";

    data.forEach((req) => {
      const camp = req.camp || {};
      const status = (req.status || "PENDING").toUpperCase();

      const items = Array.isArray(req.itemsProvided) ? req.itemsProvided : [];
      const itemsText = items.length ? items.join(", ") : "—";

      const card = document.createElement("div");
      card.className = "camp-card";

      card.innerHTML = `
        <div class="card-top">
          <h4>${escapeHtml(camp.title || "Kamp")}</h4>
          <span class="status-badge ${statusClass(status)}">${statusLabel(
        status
      )}</span>
        </div>

        <p class="desc">${escapeHtml(camp.description || "")}</p>
        <p><strong>Konum:</strong> ${escapeHtml(camp.location || "-")}</p>
        <p><strong>Tarih:</strong> ${camp.startDate || "-"} - ${
        camp.endDate || "-"
      }</p>

        <p><strong>Katılım Aralığı:</strong> ${
          req.joinStartDate || req.joinEndDate
            ? `${req.joinStartDate || "?"} - ${req.joinEndDate || "?"}`
            : "Tüm tarih"
        }</p>

        <p><strong>Getireceğim Eşyalar:</strong> ${escapeHtml(itemsText)}</p>

        <div class="card-actions">
          <a class="btn" href="camp_detail.html?id=${camp.id}">Detaya Git</a>
          ${
            status === "PENDING"
              ? `<button class="btn btn-ghost" data-cancel="${req.id}">Talebi İptal Et</button>`
              : ""
          }
        </div>
      `;

      container.appendChild(card);
    });

    container.querySelectorAll("[data-cancel]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const requestId = btn.getAttribute("data-cancel");
        await cancelRequest(requestId);
      });
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="error-message">${err.message}</p>`;
  }
}

async function cancelRequest(requestId) {
  if (!confirm("Katılım talebini iptal etmek istiyor musun?")) return;

  try {
    await apiFetch(`/join/cancel/${requestId}`, { method: "PUT" });
    alert("Talep iptal edildi.");
    await loadJoinedCamps();
  } catch (err) {
    alert(err.message);
  }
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
