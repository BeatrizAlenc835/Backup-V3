import {
    Utils,
    Chamado,
    Session,
    getACL,
    requireAuthOrRedirect,
    TableUtil,
} from "../core/core.js";

let editingIndex = null;
let viewingIndex = null;

const user = requireAuthOrRedirect();
const acl = getACL(user.email || "");
const isAdmin = acl.isAdmin;

const tituloEl = () => document.getElementById("sup-titulo");
const catEl = () => document.getElementById("sup-categoria");
const priEl = () => document.getElementById("sup-prioridade");
const atribEl = () => document.getElementById("sup-atribuido");
const descEl = () => document.getElementById("sup-desc");

const btnMain = () => document.getElementById("sup-btn");
const btnCancel = () => document.getElementById("sup-cancel");
const searchEl = () => document.getElementById("sup-search");
const exportEl = () => document.getElementById("sup-export");
const tableBox = () => document.getElementById("sup-table");

const logoutBtn = document.getElementById("logout-top");

const detailSec = () => document.getElementById("sup-detail");
const metaBox = () => document.getElementById("detail-meta");
const detStatusEl = () => document.getElementById("det-status");
const detAtribEl = () => document.getElementById("det-atribuido");
const detSaveBtn = () => document.getElementById("det-save-admin");
const detCloseBtn = () => document.getElementById("det-close");

const comBox = () => document.getElementById("comments-box");
const comInput = () => document.getElementById("com-input");
const comSendBtn = () => document.getElementById("com-send");

logoutBtn.addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

function nextTicketId() {
    const key = "chamadoSeq";
    const cur = parseInt(localStorage.getItem(key) || "0", 10) + 1;
    localStorage.setItem(key, String(cur));
    return `TKT-${String(cur).padStart(4, "0")}`;
}
function nowISODate() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const da = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${da}`;
}
function fmtDate(tsOrISO) {
    if (!tsOrISO) return "—";
    const d =
        typeof tsOrISO === "number"
            ? new Date(tsOrISO)
            : new Date(tsOrISO + "T00:00:00");
    return d.toLocaleString();
}
function badge(text, kind) {
    const cls = kind === "pri" ? `k-pri-${text}` : `k-st-${text}`;
    return `<span class="k-badge ${cls}">${text}</span>`;
}

function buildTable(headers, rows, id = "tbl-sup") {
    const thead = `<thead><tr>${headers
        .map((h, i) =>
            h === " "
                ? `<th>${h}</th>`
                : `<th class="sortable" data-col="${i}">${h}</th>`
        )
        .join("")}</tr></thead>`;
    const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
        .join("")}</tbody>`;
    return `<table class="tbl" id="${id}">${thead}${tbody}</table>`;
}

function renderTable() {
    const arr = Chamado.getAll();
    const rows = (acl.canRead ? arr : []).map((c, i) => {
        const actions = `
      <span class="tbl-actions">
        <button class="view-sup" data-index="${i}">👁</button>
        ${
            acl.canEdit
                ? `<button class="edit-sup" data-index="${i}">✏️</button>`
                : ``
        }
        ${
            acl.canDelete
                ? `<button class="delete-sup" data-index="${i}">🗑️</button>`
                : ``
        }
      </span>`;
        return [
            c.id || "—",
            c.titulo || "-",
            badge(c.prioridade || "—", "pri"),
            badge(c.status || "—", "st"),
            c.atribuido || "—",
            c.solicitante?.nome || c.solicitante?.email || "—",
            c.abertura || "—",
            c.atualizado ? fmtDate(c.atualizado) : "—",
            actions,
        ];
    });

    const html = !acl.canRead
        ? '<p class="vazio">Sem permissão de visualização.</p>'
        : rows.length
        ? buildTable(
              [
                  "ID",
                  "Título",
                  "Prioridade",
                  "Status",
                  "Atribuído",
                  "Solicitante",
                  "Abertura",
                  "Atualizado",
                  " ",
              ],
              rows
          )
        : '<p class="vazio">Nenhum chamado.</p>';

    tableBox().innerHTML = html;

    document.querySelectorAll("#tbl-sup th.sortable").forEach((th) => {
        th.addEventListener("click", () =>
            TableUtil.sortTable("tbl-sup", parseInt(th.dataset.col))
        );
    });
    document.querySelectorAll(".view-sup").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            openDetail(parseInt(e.currentTarget.dataset.index))
        );
    });
    document.querySelectorAll(".edit-sup").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            editChamado(parseInt(e.currentTarget.dataset.index))
        );
    });
    document.querySelectorAll(".delete-sup").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            deleteChamado(parseInt(e.currentTarget.dataset.index))
        );
    });
}

function resetForm() {
    [tituloEl(), catEl(), priEl(), atribEl(), descEl()].forEach(
        (el) => el && (el.value = "")
    );
    btnMain().textContent = "Abrir Chamado";
    btnCancel().style.display = "none";
    editingIndex = null;
    applyACL();
}
function saveChamado() {
    const titulo = tituloEl()?.value?.trim();
    const categoria = catEl()?.value?.trim();
    const prioridade = priEl()?.value?.trim();
    const atribuido = atribEl()?.value?.trim();
    const descricao = descEl()?.value?.trim();

    if (!titulo || !categoria || !prioridade || !descricao) {
        alert("Preencha Título, Categoria, Prioridade e Descrição.");
        return;
    }

    const list = Chamado.getAll();
    const base = {
        titulo,
        categoria,
        prioridade,
        atribuido: atribuido || "",
        descricao,
        status: "Aberto",
        solicitante: { nome: user.nome || "", email: user.email || "" },
        abertura: nowISODate(),
        atualizado: Date.now(),
        comments: [],
    };

    if (editingIndex !== null) {
        if (!acl.canEdit) {
            alert("Sem permissão para alterar.");
            return;
        }
        const old = list[editingIndex] || {};
        const updated = {
            ...old,
            ...base,
            id: old.id || nextTicketId(),
            status: old.status || "Aberto",
            comments: Array.isArray(old.comments) ? old.comments : [],
            atualizado: Date.now(),
        };
        Chamado.update(editingIndex, updated);
    } else {
        if (!acl.canAdd) {
            alert("Sem permissão para abrir chamado.");
            return;
        }
        const novo = { ...base, id: nextTicketId() };
        Chamado.add(novo);
    }

    resetForm();
    renderTable();
}
function editChamado(index) {
    if (!acl.canEdit) {
        alert("Sem permissão para editar.");
        return;
    }
    const c = Chamado.getAll()[index];
    tituloEl().value = c.titulo || "";
    catEl().value = c.categoria || "";
    priEl().value = c.prioridade || "";
    atribEl().value = c.atribuido || "";
    descEl().value = c.descricao || "";
    editingIndex = index;
    btnMain().textContent = "Salvar Alterações";
    btnCancel().style.display = "inline-block";
}
function cancelEdit() {
    resetForm();
}
function deleteChamado(index) {
    if (!acl.canDelete) {
        alert("Sem permissão para excluir.");
        return;
    }
    Chamado.delete(index);
    if (viewingIndex === index) closeDetail();
    renderTable();
}

function openDetail(index) {
    viewingIndex = index;
    const c = Chamado.getAll()[index];
    if (!c) return;

    metaBox().innerHTML = `
    <div style="display:grid;gap:6px">
      <div><strong>${c.id || ""} — ${c.titulo || ""}</strong></div>
      <div class="muted">${c.categoria || ""} • ${
        c.prioridade || ""
    } • Aberto em ${c.abertura || ""}</div>
      <div class="muted">Solicitante: ${
          c.solicitante?.nome || c.solicitante?.email || ""
      }</div>
      <div style="margin-top:6px">${c.descricao || ""}</div>
    </div>
  `;

    detStatusEl().value = c.status || "Aberto";
    detAtribEl().value = c.atribuido || "";

    detStatusEl().disabled = !isAdmin;
    detAtribEl().disabled = !isAdmin;
    detSaveBtn().disabled = !isAdmin;
    detSaveBtn().style.opacity = isAdmin ? "1" : ".5";

    renderComments(c);

    detailSec().style.display = "block";
}
function closeDetail() {
    detailSec().style.display = "none";
    viewingIndex = null;
}
detCloseBtn().addEventListener("click", closeDetail);

function renderComments(ch) {
    const cmts = Array.isArray(ch.comments) ? ch.comments : [];
    if (!cmts.length) {
        comBox().innerHTML = '<div class="muted">Sem comentários ainda.</div>';
    } else {
        comBox().innerHTML = cmts
            .map(
                (m) => `
      <div class="comment">
        <div><strong>${
            m.authorName || m.authorEmail
        }</strong> <span class="muted">• ${fmtDate(m.ts)}</span></div>
        <div>${m.text || ""}</div>
      </div>
    `
            )
            .join("");
    }
}
comSendBtn().addEventListener("click", () => {
    if (viewingIndex === null) return;
    const txt = comInput().value.trim();
    if (!txt) return;
    const list = Chamado.getAll();
    const c = list[viewingIndex];
    c.comments = Array.isArray(c.comments) ? c.comments : [];
    c.comments.push({
        authorName: user.nome || "",
        authorEmail: user.email || "",
        text: txt,
        ts: Date.now(),
    });
    c.atualizado = Date.now();
    Chamado.update(viewingIndex, c);
    comInput().value = "";
    renderComments(c);
    renderTable();
});

detSaveBtn().addEventListener("click", () => {
    if (!isAdmin || viewingIndex === null) return;
    const list = Chamado.getAll();
    const c = list[viewingIndex];
    c.status = detStatusEl().value;
    c.atribuido = detAtribEl().value.trim();
    c.atualizado = Date.now();
    Chamado.update(viewingIndex, c);
    openDetail(viewingIndex);
    renderTable();
});

if (btnMain()) btnMain().addEventListener("click", saveChamado);
if (btnCancel()) btnCancel().addEventListener("click", cancelEdit);
if (searchEl())
    searchEl().addEventListener("input", (e) =>
        TableUtil.filterRows("tbl-sup", e.target.value)
    );
if (exportEl())
    exportEl().addEventListener("click", () =>
        TableUtil.exportTableToCSV("tbl-sup", "chamados.csv")
    );

function applyACL() {
    const disableCreate = !acl.canAdd && editingIndex === null;
    [tituloEl(), catEl(), priEl(), atribEl(), descEl()].forEach(
        (el) => el && (el.disabled = disableCreate)
    );
    if (btnMain()) {
        btnMain().disabled = disableCreate;
        btnMain().style.opacity = disableCreate ? ".5" : "";
    }
}
applyACL();
renderTable();
