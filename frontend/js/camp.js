document.addEventListener("DOMContentLoaded", () => {
  loadCamps();
  loadMyCampsSection();
});

async function loadCamps() {
  try {
    const res = await fetch(`${CAMP_URL}/all`, { credentials: "include" });
    if (!res.ok) throw new Error("API error");

    const camps = await res.json();
    const campList = document.getElementById("camp-list");
    campList.innerHTML = "";

    const currentUser = JSON.parse(localStorage.getItem("user"));

    for (const camp of camps) {
      const countRes = await fetch(
        `${API_URL}/camps/${camp.id}/participant-count`,
        {
          credentials: "include",
        }
      );
      const participantCount = await countRes.json();

      const ownerId = camp.createdBy
        ? camp.createdBy.id
        : camp.created_by || null;

      const div = document.createElement("div");
      div.className = "camp-card-hero";

      const bgImage =
        camp.imageUrl ||
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";

      div.style.backgroundImage = `url(${bgImage})`;

      div.innerHTML = `
  <div class="camp-overlay">
    <div class="camp-date">
      <span>${camp.startDate?.split("-")[2] || "--"}</span>
      <small>${camp.startDate?.split("-")[1] || "--"}</small>
    </div>

    <div class="camp-info">
      <h3>${camp.title}</h3>
      <p>${camp.location || "-"}</p>
      <span>${participantCount} Katılımcı</span>

      <div class="camp-actions">
        <a href="camp_detail.html?id=${camp.id}">Detaya Git</a>

        ${
          currentUser && ownerId && currentUser.id === ownerId
            ? `<a href="requests.html?campId=${camp.id}" class="ghost">Talepler</a>`
            : ""
        }
      </div>
    </div>
  </div>
`;

      campList.appendChild(div);
    }
  } catch (err) {
    console.error("Kamp yükleme hatası:", err);
    document.getElementById("camp-list").innerHTML =
      "<p style='color:red'>Kamp listesi yüklenemedi!</p>";
  }
}

async function loadMyCampsSection() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const myList = document.getElementById("my-camp-list");
  if (!myList) return;

  if (!user) {
    myList.innerHTML = `<p class="muted">Giriş yapınca kampların burada görünecek.</p>`;
    return;
  }

  try {
    const createdRes = await fetch(`${API_URL}/profile/my-camps`, {
      credentials: "include",
    });
    if (!createdRes.ok) throw new Error("my-camps error");
    const createdCamps = await createdRes.json();

    const joinedRes = await fetch(`${API_URL}/profile/joined-camps`, {
      credentials: "include",
    });
    if (!joinedRes.ok) throw new Error("joined-camps error");
    const joinRequests = await joinedRes.json();

    const joinedCamps = (joinRequests || [])
      .map((jr) => jr.camp)
      .filter(Boolean);

    const map = new Map();
    for (const c of createdCamps) map.set(c.id, c);
    for (const c of joinedCamps) map.set(c.id, c);
    const myCamps = Array.from(map.values());

    if (myCamps.length === 0) {
      myList.innerHTML = `<p class="muted">Aktif kampınız bulunmamaktadır.</p>`;
      return;
    }

    myList.innerHTML = "";
    for (const camp of myCamps) {
      const div = document.createElement("div");
      div.className = "camp-card";
      div.innerHTML = `
        <h4>${camp.title}</h4>
        <p class="desc">${camp.description || ""}</p>
        <p><strong>Konum:</strong> ${camp.location || "-"}</p>
        <p><strong>Tarih:</strong> ${camp.startDate || "-"} - ${
        camp.endDate || "-"
      }</p>
        <div class="card-actions">
          <a class="btn" href="camp_detail.html?id=${camp.id}">Detaya Git</a>
        </div>
      `;
      myList.appendChild(div);
    }
  } catch (err) {
    console.error("Kamplarım yükleme hatası:", err);
    myList.innerHTML = `<p style="color:#c0392b">Kamplarım yüklenemedi.</p>`;
  }
}
