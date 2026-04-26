document.addEventListener("DOMContentLoaded", loadCreatedCamps);

async function loadCreatedCamps() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const container = document.getElementById("created-list");

  if (!user) {
    container.innerHTML = `<p class="muted">Bu sayfayı görmek için giriş yapmalısın.</p>`;
    return;
  }

  try {
    const camps = await apiFetch(`/profile/my-camps`);

    if (!Array.isArray(camps) || camps.length === 0) {
      container.innerHTML = `<p class="muted">Henüz oluşturduğun bir kamp yok.</p>`;
      return;
    }

    container.innerHTML = "";

    for (const camp of camps) {
      let participantCount = "—";
      try {
        participantCount = await apiFetch(
          `/camps/${camp.id}/participant-count`
        );
      } catch (_) {}

      const card = document.createElement("div");
      card.className = "camp-card";

      card.innerHTML = `
        <div class="card-top">
          <h4>${escapeHtml(camp.title || "Kamp")}</h4>
          ${
            camp.status === "CANCELED"
              ? `<span class="status-badge canceled">İptal Edildi</span>`
              : `<span class="status-badge approved">Senin Kampın</span>`
          }
        </div>

        <p class="desc">${escapeHtml(camp.description || "")}</p>
        <p><strong>Konum:</strong> ${escapeHtml(camp.location || "-")}</p>
        <p><strong>Tarih:</strong> ${camp.startDate || "-"} - ${
        camp.endDate || "-"
      }</p>
        <p><strong>Katılımcı Sayısı:</strong> ${participantCount}</p>

        <div class="card-actions">
          <a class="btn" href="camp_detail.html?id=${camp.id}">Detaya Git</a>
          <a class="btn btn-ghost" href="requests.html?campId=${
            camp.id
          }">Talepler</a>
          <a class="btn btn-ghost" href="participants.html?campId=${
            camp.id
          }">Katılımcılar</a>
          ${
            camp.status !== "CANCELED"
              ? `<button class="btn btn-danger" data-cancel="${camp.id}">Kampı İptal Et</button>`
              : ""
          }
        </div>
      `;

      container.appendChild(card);
    }

    container.querySelectorAll("[data-cancel]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const campId = btn.getAttribute("data-cancel");
        if (!confirm("Bu kampı iptal etmek istediğinize emin misiniz?")) return;

        try {
          await apiFetch(`/camps/cancel/${campId}`, { method: "PUT" });
          alert("Kamp iptal edildi");
          await loadCreatedCamps();
        } catch (err) {
          alert(err.message);
        }
      });
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="error-message">${err.message}</p>`;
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
