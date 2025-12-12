import {
    ADMIN_EMAIL,
    PERMISSIONS,
    Usuario,
    Permissoes,
    Session,
    getACL,
    requireAuthOrRedirect,
    TableUtil,
} from "../core/core.js";

const user = requireAuthOrRedirect();
const acl = getACL(user.email || "");

const $notAdmin = document.getElementById("not-admin");
const $select = document.getElementById("user-select");
const $permBox = Array.from(document.querySelectorAll(".perm"));
const $full = document.getElementById("perm-full");
const $apply = document.getElementById("apply-btn");
const $clear = document.getElementById("clear-btn");
const $table = document.getElementById("perm-table");

if (!acl.isAdmin) {
    document.querySelector(".section").style.display = "none";
    $notAdmin.style.display = "block";
} else {
    init();
}

document.getElementById("logout-top").addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

function init() {
    loadUsers();
    bindFullCheckbox();
    bindProfiles();
    renderTable();
}

function loadUsers() {
    const users = Usuario.getAll();
    if (!users.length) {
        $select.innerHTML = `<option value="">Cadastre usuários primeiro…</option>`;
        disableForm(true);
        return;
    }
    $select.innerHTML = users
        .map(
            (u) =>
                `<option value="${u.email}">${u.nome} — ${u.email}${
                    u.email === ADMIN_EMAIL ? " (admin)" : ""
                }</option>`
        )
        .join("");
    applyUserPerms($select.value);
    $select.addEventListener("change", () => applyUserPerms($select.value));
}

function applyUserPerms(email) {
    const map = Permissoes.getAll();
    const perms = map[email] || [];
    $permBox.forEach((cb) => {
        cb.checked = perms.includes(cb.value);
    });
    $full.checked = perms.includes("Controle total");
    syncFullState();
}

function collectPerms() {
    const perms = $permBox.filter((cb) => cb.checked).map((cb) => cb.value);
    if ($full.checked && !perms.includes("Controle total"))
        perms.push("Controle total");
    return perms;
}

function bindFullCheckbox() {
    $full.addEventListener("change", syncFullState);
}
function syncFullState() {
    const on = $full.checked;
    $permBox.forEach((el) => {
        if (el !== $full) {
            el.classList.toggle("muted", on);
        }
    });
}

function bindProfiles() {
    document.querySelectorAll(".chip-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const type = btn.dataset.profile;
            const sets = {
                leitor: ["Leitura"],
                colab: ["Leitura", "Inclusão", "Alteração"],
                gestor: ["Leitura", "Inclusão", "Alteração", "Exclusão"],
                full: ["Controle total"],
            };
            const pick = sets[type] || [];
            $permBox.forEach((cb) => (cb.checked = pick.includes(cb.value)));
            $full.checked = pick.includes("Controle total");
            syncFullState();
        });
    });
}

function disableForm(disabled) {
    [$select, ...$permBox, $full, $apply, $clear].forEach(
        (el) => el && (el.disabled = disabled)
    );
    if ($apply) $apply.style.opacity = disabled ? ".5" : "";
    if ($clear) $clear.style.opacity = disabled ? ".5" : "";
}

function renderTable() {
    const map = Permissoes.getAll();
    const emails = Object.keys(map).sort((a, b) => a.localeCompare(b));
    if (!emails.length) {
        $table.innerHTML =
            '<p class="vazio">Nenhuma permissão atribuída ainda.</p>';
        return;
    }
    const headers = ["Usuário (e-mail)", "Permissões"];
    const rows = emails.map((email) => {
        const list = map[email].join(", ");
        return [email, list || "—"];
    });
    $table.innerHTML = buildTable(headers, rows, "tbl-perms");
    document.querySelectorAll("#tbl-perms th").forEach((th, i) => {
        th.classList.add("sortable");
        th.addEventListener("click", () => TableUtil.sortTable("tbl-perms", i));
    });
}

function buildTable(headers, rows, id) {
    const thead = `<thead><tr>${headers
        .map((h, i) => `<th data-col="${i}">${h}</th>`)
        .join("")}</tr></thead>`;
    const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
        .join("")}</tbody>`;
    return `<table class="tbl" id="${id}">${thead}${tbody}</table>`;
}

$apply.addEventListener("click", () => {
    const email = $select.value;
    if (!email) return;
    const perms = collectPerms();
    Permissoes.setPermissao(email, perms);
    alert("Permissões aplicadas.");
    renderTable();
});

$clear.addEventListener("click", () => {
    const email = $select.value;
    if (!email) return;
    const map = Permissoes.getAll();
    delete map[email];
    Permissoes.saveAll(map);
    // limpa UI
    $permBox.forEach((cb) => (cb.checked = false));
    $full.checked = false;
    syncFullState();
    alert("Removido do mapa de permissões.");
    renderTable();
});
