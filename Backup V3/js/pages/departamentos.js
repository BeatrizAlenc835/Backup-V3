import {
    Utils,
    Departamento,
    TableUtil,
    Session,
    getACL,
    requireAuthOrRedirect,
} from "../core/core.js";

let editingIndex = null;

const user = requireAuthOrRedirect();
const acl = getACL(user.email || "");

const nomeEl = () => document.getElementById("dep-nome");
const respEl = () => document.getElementById("dep-resp");
const emailEl = () => document.getElementById("dep-email");
const ramalEl = () => document.getElementById("dep-ramal");
const descEl = () => document.getElementById("dep-desc");

const btnMain = () => document.getElementById("dep-btn");
const btnCancel = () => document.getElementById("dep-cancel");
const searchEl = () => document.getElementById("dep-search");
const exportEl = () => document.getElementById("dep-export");
const tableBox = () => document.getElementById("dep-table");

document.getElementById("logout-top").addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

function buildTable(headers, rows, id = "tbl-deps") {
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
    const deps = Departamento.getAll();
    const rows = (acl.canRead ? deps : []).map((d, i) => {
        const actions = `
      <span class="tbl-actions">
        ${
            acl.canEdit
                ? `<button class="edit-dep" data-index="${i}">✏️</button>`
                : ``
        }
        ${
            acl.canDelete
                ? `<button class="delete-dep" data-index="${i}">🗑️</button>`
                : ``
        }
      </span>`;
        return [
            d.nome || "-",
            d.responsavel || "-",
            d.email || "-",
            d.ramal || "-",
            d.descricao
                ? d.descricao.length > 60
                    ? d.descricao.slice(0, 60) + "…"
                    : d.descricao
                : "-",
            actions,
        ];
    });

    const html = !acl.canRead
        ? '<p class="vazio">Sem permissão de visualização.</p>'
        : deps.length
        ? buildTable(
              ["Nome", "Responsável", "E-mail", "Ramal", "Descrição", " "],
              rows
          )
        : '<p class="vazio">Nenhum departamento.</p>';

    tableBox().innerHTML = html;

    document.querySelectorAll("#tbl-deps th.sortable").forEach((th) => {
        th.addEventListener("click", () =>
            TableUtil.sortTable("tbl-deps", parseInt(th.dataset.col))
        );
    });
    document.querySelectorAll(".edit-dep").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            editDepartamento(parseInt(e.currentTarget.dataset.index))
        );
    });
    document.querySelectorAll(".delete-dep").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            deleteDepartamento(parseInt(e.currentTarget.dataset.index))
        );
    });
}

function saveDepartamento() {
    const nome = nomeEl()?.value?.trim();
    const resp = respEl()?.value?.trim();
    const email = emailEl()?.value?.trim();
    const ramal = ramalEl()?.value?.trim();
    const desc = descEl()?.value?.trim();

    if (!nome || !resp) {
        alert("Preencha pelo menos Nome e Responsável.");
        return;
    }
    if (email && !Utils.reEmail.test(email)) {
        alert("E-mail inválido.");
        return;
    }

    const list = Departamento.getAll();
    const dup = list.some(
        (d, i) =>
            i !== editingIndex && d.nome?.toLowerCase() === nome.toLowerCase()
    );
    if (dup) {
        alert("Já existe um departamento com esse nome.");
        return;
    }

    const data = { nome, responsavel: resp, email, ramal, descricao: desc };

    if (editingIndex !== null) {
        if (!acl.canEdit) {
            alert("Sem permissão para alterar.");
            return;
        }
        Departamento.update(editingIndex, data);
        editingIndex = null;
    } else {
        if (!acl.canAdd) {
            alert("Sem permissão para incluir.");
            return;
        }
        Departamento.add(data);
    }

    resetForm();
    renderTable();
}

function editDepartamento(index) {
    if (!acl.canEdit) {
        alert("Sem permissão para editar.");
        return;
    }
    const d = Departamento.getAll()[index];
    nomeEl().value = d.nome || "";
    respEl().value = d.responsavel || "";
    emailEl().value = d.email || "";
    ramalEl().value = d.ramal || "";
    descEl().value = d.descricao || "";
    editingIndex = index;
    btnMain().textContent = "Salvar Alterações";
    btnCancel().style.display = "inline-block";
}

function cancelEdit() {
    editingIndex = null;
    resetForm();
}

function deleteDepartamento(index) {
    if (!acl.canDelete) {
        alert("Sem permissão para excluir.");
        return;
    }
    Departamento.delete(index);
    renderTable();
}

function resetForm() {
    nomeEl().value = "";
    respEl().value = "";
    emailEl().value = "";
    ramalEl().value = "";
    descEl().value = "";
    btnMain().textContent = "Cadastrar Departamento";
    btnCancel().style.display = "none";
}

if (btnMain()) btnMain().addEventListener("click", saveDepartamento);
if (btnCancel()) btnCancel().addEventListener("click", cancelEdit);
if (searchEl())
    searchEl().addEventListener("input", (e) =>
        TableUtil.filterRows("tbl-deps", e.target.value)
    );
if (exportEl())
    exportEl().addEventListener("click", () =>
        TableUtil.exportTableToCSV("tbl-deps", "departamentos.csv")
    );

function applyACL() {
    const disableCreate = !acl.canAdd && editingIndex === null;
    [nomeEl(), respEl(), emailEl(), ramalEl(), descEl()].forEach(
        (el) => el && (el.disabled = disableCreate)
    );
    if (btnMain()) {
        btnMain().disabled = disableCreate;
        btnMain().style.opacity = disableCreate ? ".5" : "";
    }
    if (!acl.canRead) {
        if (searchEl()) searchEl().disabled = true;
        if (exportEl()) {
            exportEl().disabled = true;
            exportEl().style.opacity = ".5";
        }
    }
}

applyACL();
renderTable();
