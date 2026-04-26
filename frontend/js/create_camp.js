document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("campForm");
  const message = document.getElementById("message");

  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user) {
    message.textContent = "Kamp oluşturmak için giriş yapmalısınız!";
    form
      .querySelector("button[type='submit']")
      ?.setAttribute("disabled", "true");
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    message.textContent = "";

    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    if (startDate && endDate && endDate < startDate) {
      message.textContent = "Bitiş tarihi başlangıç tarihinden önce olamaz.";
      return;
    }

    const requiredItemsRaw =
      document.getElementById("requiredItems").value || "";
    const requiredItemsArray = requiredItemsRaw
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

    const campData = {
      title: document.getElementById("title").value.trim(),
      description: document.getElementById("description").value.trim(),
      location: document.getElementById("location").value.trim(),
      startDate,
      endDate,

      rules: document.getElementById("rules").value.trim() || null,
      capacity: document.getElementById("capacity").value
        ? Number(document.getElementById("capacity").value)
        : null,

      requiredItemsJson: requiredItemsArray.length
        ? JSON.stringify(requiredItemsArray)
        : null,
    };

    try {
      await apiFetch("/camps/add", {
        method: "POST",
        body: JSON.stringify(campData),
      });

      window.location.href = "index.html";
    } catch (err) {
      message.textContent = "Hata: " + err.message;
    }
  });
});
