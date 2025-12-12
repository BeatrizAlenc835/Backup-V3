import {
    Utils,
    Funcionario,
    TableUtil,
    Session,
    getACL,
    requireAuthOrRedirect,
} from "../core/core.js";

let editingIndex = null;

const user = requireAuthOrRedirect();
const acl = getACL(user.email || "");

const nomeEl = () => document.getElementById("fun-nome");
const emailEl = () => document.getElementById("fun-email");
const cargoEl = () => document.getElementById("fun-cargo");
const salarioEl = () => document.getElementById("fun-salario");

const btnMain = () => document.getElementById("fun-btn");
const btnCancel = () => document.getElementById("fun-cancel");
const searchEl = () => document.getElementById("fun-search");
const exportEl = () => document.getElementById("fun-export");
const tableBox = () => document.getElementById("fun-table");

if (salarioEl())
    salarioEl().addEventListener("input", () => {
        salarioEl().value = Utils.maskMoney(salarioEl().value);
    });

document.getElementById("logout-top").addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

function buildTable(headers, rows, id = "tbl-funcs") {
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
    const funcs = Funcionario.getAll();
    const rows = (acl.canRead ? funcs : []).map((f, i) => {
        const salarioFmt = Utils.maskMoney(f.salario || "");
        const actions = `
      <span class="tbl-actions">
        ${
            acl.canEdit
                ? `<button class="edit-func" data-index="${i}">✏️</button>`
                : ``
        }
        ${
            acl.canDelete
                ? `<button class="delete-func" data-index="${i}">🗑️</button>`
                : ``
        }
      </span>`;
        return [f.nome, f.email, f.cargo || "-", salarioFmt || "-", actions];
    });

    const html = !acl.canRead
        ? '<p class="vazio">Sem permissão de visualização.</p>'
        : funcs.length
        ? buildTable(["Nome", "E-mail", "Cargo", "Salário", " "], rows)
        : '<p class="vazio">Nenhum funcionário.</p>';

    tableBox().innerHTML = html;

    document.querySelectorAll("#tbl-funcs th.sortable").forEach((th) => {
        th.addEventListener("click", () =>
            TableUtil.sortTable("tbl-funcs", parseInt(th.dataset.col))
        );
    });
    document.querySelectorAll(".edit-func").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            editFuncionario(parseInt(e.currentTarget.dataset.index))
        );
    });
    document.querySelectorAll(".delete-func").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            deleteFuncionario(parseInt(e.currentTarget.dataset.index))
        );
    });
}

function saveFuncionario() {
    const nome = nomeEl()?.value?.trim();
    const email = emailEl()?.value?.trim();
    const cargo = cargoEl()?.value?.trim();
    const salario = salarioEl()?.value;

    if (!nome || !email || !cargo || !Utils.reEmail.test(email)) {
        alert("Campos inválidos.");
        return;
    }

    const list = Funcionario.getAll();
    const dup = list.some((f, i) => i !== editingIndex && f.email === email);
    if (dup) {
        alert("Duplicado.");
        return;
    }

    const data = {
        nome,
        email,
        cargo,
        salario: Utils.digits(salario || ""),
    };

    if (editingIndex !== null) {
        if (!acl.canEdit) {
            alert("Sem permissão para alterar funcionários.");
            return;
        }
        Funcionario.update(editingIndex, data);
        editingIndex = null;
    } else {
        if (!acl.canAdd) {
            alert("Sem permissão para incluir funcionários.");
            return;
        }
        Funcionario.add(data);
    }
    resetForm();
    renderTable();
}

function editFuncionario(index) {
    if (!acl.canEdit) {
        alert("Sem permissão para editar.");
        return;
    }
    const f = Funcionario.getAll()[index];
    nomeEl().value = f.nome;
    emailEl().value = f.email;
    cargoEl().value = f.cargo || "";
    salarioEl().value = Utils.maskMoney(f.salario || "");
    editingIndex = index;
    btnMain().textContent = "Salvar Alterações";
    btnCancel().style.display = "inline-block";
}

function cancelEdit() {
    editingIndex = null;
    resetForm();
}

function deleteFuncionario(index) {
    if (!acl.canDelete) {
        alert("Sem permissão para excluir.");
        return;
    }
    Funcionario.delete(index);
    renderTable();
}

function resetForm() {
    nomeEl().value = "";
    emailEl().value = "";
    cargoEl().value = "";
    salarioEl().value = "";
    btnMain().textContent = "Cadastrar Funcionário";
    btnCancel().style.display = "none";
}

if (btnMain()) btnMain().addEventListener("click", saveFuncionario);
if (btnCancel()) btnCancel().addEventListener("click", cancelEdit);
if (searchEl())
    searchEl().addEventListener("input", (e) =>
        TableUtil.filterRows("tbl-funcs", e.target.value)
    );
if (exportEl())
    exportEl().addEventListener("click", () =>
        TableUtil.exportTableToCSV("tbl-funcs", "funcionarios.csv")
    );

function applyACL() {
    const disableCreate = !acl.canAdd && editingIndex === null;
    [nomeEl(), emailEl(), cargoEl(), salarioEl()].forEach(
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
