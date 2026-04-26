const params = new URLSearchParams(window.location.search);
const userId = params.get("userId");

document.addEventListener("DOMContentLoaded", loadUserProfile);

async function loadUserProfile() {
  const localUser = JSON.parse(localStorage.getItem("user") || "null");
  if (!localUser) return (location.href = "login.html");

  if (!userId) {
    alert("userId bulunamadı!");
    location.href = "index.html";
    return;
  }

  try {
    const data = await apiFetch(`/profile/user/${encodeURIComponent(userId)}`);

    const u = data.user || data;

    document.getElementById("profileName").innerText = u.name || "-";
    document.getElementById("profileUsername").innerText =
      "@" + (u.username || "-");

    const userInfo = document.getElementById("userInfo");
    if (userInfo) {
      userInfo.innerHTML = `
        <div class="meta-row"><strong>Email:</strong> ${escapeHtml(
          u.email || "-"
        )}</div>
      `;
    }

    const created = Array.isArray(data.createdCamps) ? data.createdCamps : [];
    const joined = Array.isArray(data.joinedCamps) ? data.joinedCamps : [];

    document.getElementById("createdCount").innerText = created.length;
    document.getElementById("joinedCount").innerText = joined.length;

    renderCamps("createdList", created);
    renderCamps("joinedList", joined);
  } catch (err) {
    console.error(err);
    alert(err.message);
    location.href = "index.html";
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

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
