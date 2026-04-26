function renderNavbar() {
  const container = document.getElementById("auth-links");
  if (!container) return;

  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user) {
    container.innerHTML = `
      <a href="login.html">Giriş Yap</a>
      <a href="register.html">Kayıt Ol</a>
    `;
    return;
  }

  container.innerHTML = `
    <a href="index.html">Anasayfa</a>
    <a href="create_camp.html">Kamp Oluştur</a>
    <a href="joined_camps.html" style="display:none"></a>
    <a href="profile.html">Profil</a>
    <a href="my_joined.html">Katıldığım Kamplar</a>
    <a href="my_created.html">Oluşturduğum Kamplar</a>
    <a href="#" id="logoutLink">Çıkış Yap</a>
  `;

  document
    .getElementById("logoutLink")
    ?.addEventListener("click", async (e) => {
      e.preventDefault();

      await fetch("http://localhost:8080/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      localStorage.clear();
      window.location.href = "login.html";
    });
}

document.addEventListener("DOMContentLoaded", renderNavbar);
