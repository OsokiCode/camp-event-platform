const urlParams = new URLSearchParams(window.location.search);
const campId = urlParams.get("id");

document.addEventListener("DOMContentLoaded", () => {
  loadCamp();
  document.getElementById("joinForm")?.addEventListener("submit", joinCamp);
});

async function loadCamp() {
  try {
    const res = await fetch(`${API_URL}/camps/${campId}`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Kamp bilgileri alınamadı.");

    const camp = await res.json();
    const creatorEl = document.getElementById("camp-creator");
    if (creatorEl) {
      creatorEl.innerHTML = "";

      const cb = camp.createdBy || null;
      const creatorId = cb?.id;
      const creatorName = cb?.name || cb?.username || "Kullanıcı";

      creatorEl.append("Oluşturan: ");

      if (creatorId) {
        const a = document.createElement("a");
        a.className = "link";
        a.href = `user_profile.html?userId=${encodeURIComponent(creatorId)}`;
        a.textContent = creatorName;
        creatorEl.appendChild(a);
      } else {
        creatorEl.append("-");
      }
    }

    document.getElementById("camp-title").textContent = camp.title || "-";
    document.getElementById("camp-info").textContent = `${
      camp.location || "-"
    } | ${camp.startDate || "-"} - ${camp.endDate || "-"}`;

    document.getElementById("camp-location").textContent = camp.location || "-";
    document.getElementById("camp-dates").textContent = `${
      camp.startDate || "-"
    } - ${camp.endDate || "-"}`;

    document.getElementById("camp-capacity").textContent = camp.capacity
      ? `${camp.capacity} kişi`
      : "Belirtilmemiş";

    document.getElementById("camp-rules").textContent = camp.rules?.trim()
      ? camp.rules
      : "Belirtilmemiş";

    renderRequiredItems(camp.requiredItemsJson);

    const countRes = await fetch(
      `${API_URL}/camps/${campId}/participant-count`,
      {
        credentials: "include",
      }
    );
    const count = countRes.ok ? await countRes.json() : 0;
    document.getElementById("participantCount").textContent = String(count);

    const start = camp.startDate;
    const end = camp.endDate;
    if (start)
      document.getElementById("joinStartDate").setAttribute("min", start);
    if (end) document.getElementById("joinEndDate").setAttribute("max", end);
  } catch (err) {
    alert(err.message);
    window.location.href = "index.html";
  }
}

function renderRequiredItems(requiredItemsJson) {
  const container = document.getElementById("required-items");
  if (!container) return;

  container.innerHTML = "";

  if (!requiredItemsJson) {
    container.innerHTML = `<span class="muted">Belirtilmemiş</span>`;
    return;
  }

  try {
    const arr = JSON.parse(requiredItemsJson);
    if (!Array.isArray(arr) || arr.length === 0) {
      container.innerHTML = `<span class="muted">Belirtilmemiş</span>`;
      return;
    }

    arr.forEach((item) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = item;
      container.appendChild(chip);
    });
  } catch {
    container.innerHTML = `<span class="muted">Belirtilmemiş</span>`;
  }
}

async function joinCamp(e) {
  e.preventDefault();

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const msg = document.getElementById("joinMessage");
  msg.textContent = "";

  if (!user) {
    msg.textContent = "Katılmak için giriş yapmalısınız.";
    return;
  }

  const message = document.getElementById("message").value.trim();
  const itemsProvided = (document.getElementById("items").value || "")
    .split(",")
    .map((i) => i.trim())
    .filter(Boolean);

  const joinStartDate = document.getElementById("joinStartDate").value || null;
  const joinEndDate = document.getElementById("joinEndDate").value || null;

  if (joinStartDate && joinEndDate && joinEndDate < joinStartDate) {
    msg.textContent = "Katılım bitiş tarihi başlangıçtan önce olamaz.";
    return;
  }

  const body = {
    campId: Number(campId),
    message,
    itemsProvided,
    joinStartDate,
    joinEndDate,
  };

  try {
    const res = await fetch(`${API_URL}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || "Katılım başarısız!");
    }

    alert("Katılım isteği gönderildi!");
  } catch (err) {
    msg.textContent = err.message;
  }
}
