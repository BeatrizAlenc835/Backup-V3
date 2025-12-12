import {
    Session,
    getACL,
    Cliente,
    Funcionario,
    Documento,
    Caso,
    Chamado,
} from "../core/core.js";

const user = Session.getLoggedUser();
if (!user) window.location.href = "./login.html";

const welcome = document.getElementById("welcome");
welcome.innerHTML = `Bem-vindo, <strong>${user.nome || ""}</strong>!`;

document.getElementById("logout-top").addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

function recordRecent(item) {
    const max = 12;
    const arr = JSON.parse(localStorage.getItem("recentes") || "[]");
    const filtered = arr.filter((x) => x.href !== item.href); // evita duplicado
    filtered.unshift({ ...item, ts: Date.now() });
    localStorage.setItem("recentes", JSON.stringify(filtered.slice(0, max)));
}
function getRecent() {
    return JSON.parse(localStorage.getItem("recentes") || "[]");
}

const acl = getACL(user.email || "");
const shortcuts = [
    {
        href: "./clientes.html",
        label: "Gerenciar Clientes",
        icon: "👥",
        color: "#5c4bff",
    },
    {
        href: "./funcionarios.html",
        label: "Gestão de Funcionários",
        icon: "🧑‍💼",
        color: "#4339f2",
    },
    ...(acl.isAdmin
        ? [
              {
                  href: "./permissoes.html",
                  label: "Permissões",
                  icon: "🔐",
                  color: "#7c3aed",
              },
          ]
        : []),
    {
        href: "./departamentos.html",
        label: "Departamentos",
        icon: "🏢",
        color: "#44c7b6",
    },
    {
        href: "./documentos.html",
        label: "Documentos",
        icon: "📄",
        color: "#ff5c75",
    },
    {
        href: "./casos.html",
        label: "Processos / Casos",
        icon: "⚖️",
        color: "#d6c4b4",
    },
    {
        href: "./suporte.html",
        label: "Suporte Técnico",
        icon: "🛠️",
        color: "#6e63ff",
    },
    {
        href: "./configuracoes.html",
        label: "Configurações",
        icon: "⚙️",
        color: "#7c3aed",
    },
];

const $shortcuts = document.getElementById("shortcuts");
$shortcuts.innerHTML = shortcuts
    .map(
        (s) => `
  <a class="tile" href="${s.href}" data-label="${s.label}">
    <div class="tile-bg" style="--tile:${s.color}"></div>
    <div class="tile-content">
      <span class="tile-icon">${s.icon}</span>
      <span class="tile-title">${s.label}</span>
    </div>
  </a>
`
    )
    .join("");
$shortcuts.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () =>
        recordRecent({ href: a.getAttribute("href"), label: a.dataset.label })
    );
});

const $recent = document.getElementById("recentes");
function renderRecent() {
    const recs = getRecent();
    $recent.innerHTML = recs.length
        ? recs
              .map(
                  (r) => `
        <a class="chip" href="${r.href}" title="${r.label}">
          <span class="dot"></span>${r.label}
        </a>
      `
              )
              .join("")
        : `<div class="empty">Nada por aqui ainda — use os atalhos acima e voltamos a listar o que você acessar 👍</div>`;
}
renderRecent();

function count(arr) {
    return Array.isArray(arr) ? arr.length : 0;
}
const overviewData = [
    {
        label: "Clientes",
        href: "./clientes.html",
        value: count(Cliente.getAll()),
        icon: "👥",
    },
    {
        label: "Funcionários",
        href: "./funcionarios.html",
        value: count(Funcionario.getAll()),
        icon: "🧑‍💼",
    },
    {
        label: "Documentos",
        href: "./documentos.html",
        value: count(Documento.getAll()),
        icon: "📄",
    },
    {
        label: "Casos",
        href: "./casos.html",
        value: count(Caso.getAll()),
        icon: "⚖️",
    },
    {
        label: "Chamados",
        href: "./suporte.html",
        value: count(Chamado.getAll()),
        icon: "🛠️",
    },
];

const $ov = document.getElementById("overview");
$ov.innerHTML = overviewData
    .map(
        (c) => `
  <a class="stat" href="${c.href}">
    <span class="stat-icon">${c.icon}</span>
    <span class="stat-value">${c.value}</span>
    <span class="stat-label">${c.label}</span>
  </a>
`
    )
    .join("");

const search = document.getElementById("global-search");
search.addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase();
    $shortcuts.querySelectorAll(".tile").forEach((el) => {
        el.style.display = el.dataset.label.toLowerCase().includes(q)
            ? ""
            : "none";
    });
    $recent.querySelectorAll(".chip").forEach((el) => {
        el.style.display = el.textContent.toLowerCase().includes(q)
            ? ""
            : "none";
    });
});
