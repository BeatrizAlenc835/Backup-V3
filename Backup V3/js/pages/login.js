import { Usuario, Session } from "../core/core.js";

document.getElementById("login-btn").addEventListener("click", () => {
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value.trim();
    const user = Usuario.authenticate(email, password);
    if (!user) {
        alert("Credenciais inválidas.");
    } else {
        Session.login(user);
        window.location.href = "./dashboard.html";
    }
});
