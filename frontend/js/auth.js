document.querySelectorAll(".form-control label").forEach((label) => {
  label.innerHTML = label.innerText
    .split("")
    .map(
      (letter, idx) =>
        `<span style="transition-delay:${idx * 35}ms">${letter}</span>`
    )
    .join("");
});

// LOGIN
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username")?.value?.trim();
  const password = document.getElementById("password")?.value;

  try {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    localStorage.setItem("user", JSON.stringify(data));
    window.location.href = "index.html";
  } catch (err) {
    document.getElementById("message").innerText = err.message;
  }
});

// REGISTER
document
  .getElementById("registerForm")
  ?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name")?.value?.trim();
    const username = document.getElementById("username")?.value?.trim();
    const email = document.getElementById("email")?.value?.trim();
    const password = document.getElementById("password")?.value;

    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, username, email, password }),
      });

      alert("Kayıt başarılı! Şimdi giriş yapabilirsiniz.");
      window.location.href = "login.html";
    } catch (err) {
      document.getElementById("message").innerText = err.message;
    }
  });
