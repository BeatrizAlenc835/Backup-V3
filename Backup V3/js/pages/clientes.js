import {
    Utils,
    Cliente,
    TableUtil,
    Session,
    getACL,
    requireAuthOrRedirect,
} from "../core/core.js";

let editingIndex = null;

const user = requireAuthOrRedirect();
const acl = getACL(user.email || "");

const nomeEl = () => document.getElementById("cli-nome");
const cpfEl = () => document.getElementById("cli-cpf");
const emailEl = () => document.getElementById("cli-email");
const celularEl = () => document.getElementById("cli-celular");

const btnMain = () => document.getElementById("cli-btn");
const btnCancel = () => document.getElementById("cli-cancel");
const searchEl = () => document.getElementById("cli-search");
const exportEl = () => document.getElementById("cli-export");
const tableBox = () => document.getElementById("cli-table");

if (cpfEl())
    cpfEl().addEventListener("input", () => {
        cpfEl().value = Utils.maskCpfCnpj(cpfEl().value);
    });
if (celularEl())
    celularEl().addEventListener("input", () => {
        celularEl().value = Utils.maskTel(celularEl().value);
    });

document.getElementById("logout-top").addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

function buildTable(headers, rows, id = "tbl-clientes") {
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
    const clientes = Cliente.getAll();
    const rows = (acl.canRead ? clientes : []).map((c, i) => {
        const actions = `
      <span class="tbl-actions">
        ${
            acl.canEdit
                ? `<button class="edit-cliente" data-index="${i}">✏️</button>`
                : ``
        }
        ${
            acl.canDelete
                ? `<button class="delete-cliente" data-index="${i}">🗑️</button>`
                : ``
        }
      </span>`;
        return [c.nome, c.cpf, c.email, c.celular, actions];
    });

    const html = !acl.canRead
        ? '<p class="vazio">Sem permissão de visualização.</p>'
        : clientes.length
        ? buildTable(["Nome", "CPF/CNPJ", "E-mail", "Celular", " "], rows)
        : '<p class="vazio">Nenhum cliente.</p>';

    tableBox().innerHTML = html;

    document.querySelectorAll("#tbl-clientes th.sortable").forEach((th) => {
        th.addEventListener("click", () =>
            TableUtil.sortTable("tbl-clientes", parseInt(th.dataset.col))
        );
    });
    document.querySelectorAll(".edit-cliente").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            editCliente(parseInt(e.currentTarget.dataset.index))
        );
    });
    document.querySelectorAll(".delete-cliente").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            deleteCliente(parseInt(e.currentTarget.dataset.index))
        );
    });
}

function saveCliente() {
    const nome = nomeEl()?.value?.trim();
    const cpf = cpfEl()?.value?.trim();
    const email = emailEl()?.value?.trim();
    const celular = celularEl()?.value?.trim();

    if (
        !nome ||
        !cpf ||
        !email ||
        !celular ||
        !Utils.reEmail.test(email) ||
        !(Utils.isValidCPF(cpf) || Utils.isValidCNPJ(cpf)) ||
        !Utils.isValidTel(celular)
    ) {
        alert("Campos inválidos.");
        return;
    }
    const list = Cliente.getAll();
    const dup = list.some(
        (c, i) =>
            i !== editingIndex &&
            (c.cpf === Utils.digits(cpf) || c.email === email)
    );
    if (dup) {
        alert("Duplicado.");
        return;
    }

    const data = {
        nome,
        cpf: Utils.digits(cpf),
        email,
        celular: Utils.digits(celular),
    };

    if (editingIndex !== null) {
        if (!acl.canEdit) {
            alert("Você não tem permissão para alterar clientes.");
            return;
        }
        Cliente.update(editingIndex, data);
        editingIndex = null;
    } else {
        if (!acl.canAdd) {
            alert("Você não tem permissão para incluir novos clientes.");
            return;
        }
        Cliente.add(data);
    }
    resetForm();
    renderTable();
}

function editCliente(index) {
    if (!acl.canEdit) {
        alert("Sem permissão para editar.");
        return;
    }
    const c = Cliente.getAll()[index];
    nomeEl().value = c.nome;
    cpfEl().value = Utils.maskCpfCnpj(c.cpf);
    emailEl().value = c.email;
    celularEl().value = Utils.maskTel(c.celular);
    editingIndex = index;
    btnMain().textContent = "Salvar Alterações";
    btnCancel().style.display = "inline-block";
}

function cancelEdit() {
    editingIndex = null;
    resetForm();
}

function deleteCliente(index) {
    if (!acl.canDelete) {
        alert("Sem permissão para excluir.");
        return;
    }
    Cliente.delete(index);
    renderTable();
}

function resetForm() {
    nomeEl().value = "";
    cpfEl().value = "";
    emailEl().value = "";
    celularEl().value = "";
    btnMain().textContent = "Cadastrar Cliente";
    btnCancel().style.display = "none";
}

if (btnMain()) btnMain().addEventListener("click", saveCliente);
if (btnCancel()) btnCancel().addEventListener("click", cancelEdit);
if (searchEl())
    searchEl().addEventListener("input", (e) =>
        TableUtil.filterRows("tbl-clientes", e.target.value)
    );
if (exportEl())
    exportEl().addEventListener("click", () =>
        TableUtil.exportTableToCSV("tbl-clientes", "clientes.csv")
    );

function applyACL() {
    const disableCreate = !acl.canAdd && editingIndex === null;
    [nomeEl(), cpfEl(), emailEl(), celularEl()].forEach(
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
