import {
    Utils,
    Caso,
    Cliente,
    TableUtil,
    Session,
    getACL,
    requireAuthOrRedirect,
} from "../core/core.js";

let editingIndex = null;

const user = requireAuthOrRedirect();
const acl = getACL(user.email || "");

const numEl = () => document.getElementById("caso-num");
const clienteEl = () => document.getElementById("caso-cliente");
const classeEl = () => document.getElementById("caso-classe");
const statusEl = () => document.getElementById("caso-status");
const respEl = () => document.getElementById("caso-resp");
const abertEl = () => document.getElementById("caso-abertura");
const prazoEl = () => document.getElementById("caso-prazo");
const valorEl = () => document.getElementById("caso-valor");
const foroEl = () => document.getElementById("caso-foro");
const varaEl = () => document.getElementById("caso-vara");
const tagsEl = () => document.getElementById("caso-tags");
const obsEl = () => document.getElementById("caso-obs");

const btnMain = () => document.getElementById("caso-btn");
const btnCancel = () => document.getElementById("caso-cancel");
const searchEl = () => document.getElementById("caso-search");
const exportEl = () => document.getElementById("caso-export");
const tableBox = () => document.getElementById("caso-table");

document.getElementById("logout-top").addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

if (valorEl())
    valorEl().addEventListener("input", () => {
        valorEl().value = Utils.maskMoney(valorEl().value);
    });

function fillClientDatalist() {
    const dl = document.getElementById("cli-list");
    if (!dl) return;
    const clientes = Cliente.getAll();
    dl.innerHTML = clientes
        .map((c) => `<option value="${c.nome}">${c.email || ""}</option>`)
        .join("");
}
fillClientDatalist();

function buildTable(headers, rows, id = "tbl-casos") {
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
    const casos = Caso.getAll();
    const rows = (acl.canRead ? casos : []).map((k, i) => {
        const valorFmt = k.valor ? Utils.maskMoney(k.valor) : "—";
        const tagsFmt = k.tags?.length ? k.tags.join(", ") : "—";
        const foroVara = [k.foro, k.vara].filter(Boolean).join(" / ") || "—";

        const actions = `
      <span class="tbl-actions">
        ${
            acl.canEdit
                ? `<button class="edit-caso" data-index="${i}">✏️</button>`
                : ``
        }
        ${
            acl.canDelete
                ? `<button class="delete-caso" data-index="${i}">🗑️</button>`
                : ``
        }
      </span>`;

        return [
            k.numero || "-",
            k.cliente || "-",
            k.classe || "-",
            k.status || "-",
            k.abertura || "-",
            k.prazo || "-",
            valorFmt,
            foroVara,
            tagsFmt,
            actions,
        ];
    });

    const html = !acl.canRead
        ? '<p class="vazio">Sem permissão de visualização.</p>'
        : casos.length
        ? buildTable(
              [
                  "Nº Processo",
                  "Cliente",
                  "Classe",
                  "Status",
                  "Abertura",
                  "Prazo",
                  "Valor",
                  "Foro/Vara",
                  "Tags",
                  " ",
              ],
              rows
          )
        : '<p class="vazio">Nenhum caso.</p>';

    tableBox().innerHTML = html;

    document.querySelectorAll("#tbl-casos th.sortable").forEach((th) => {
        th.addEventListener("click", () =>
            TableUtil.sortTable("tbl-casos", parseInt(th.dataset.col))
        );
    });
    document.querySelectorAll(".edit-caso").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            editCaso(parseInt(e.currentTarget.dataset.index))
        );
    });
    document.querySelectorAll(".delete-caso").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            deleteCaso(parseInt(e.currentTarget.dataset.index))
        );
    });
}

function normalizeNumero(v) {
    return (v || "").toString().trim().toUpperCase();
}

function collectTags() {
    return (tagsEl()?.value || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

function saveCaso() {
    const numero = numEl()?.value?.trim();
    const cliente = clienteEl()?.value?.trim();
    const classe = classeEl()?.value?.trim();
    const status = statusEl()?.value?.trim();
    const resp = respEl()?.value?.trim();
    const abertura = abertEl()?.value || "";
    const prazo = prazoEl()?.value || "";
    const valor = valorEl()?.value || "";
    const foro = foroEl()?.value?.trim();
    const vara = varaEl()?.value?.trim();
    const tags = collectTags();
    const obs = obsEl()?.value?.trim();

    if (!numero || !cliente || !classe || !status) {
        alert("Preencha Nº do processo, Cliente, Classe e Status.");
        return;
    }

    const list = Caso.getAll();
    const nNum = normalizeNumero(numero);
    const dup = list.some(
        (k, i) => i !== editingIndex && normalizeNumero(k.numero) === nNum
    );
    if (dup) {
        alert("Já existe um caso com esse número.");
        return;
    }

    const data = {
        numero,
        cliente,
        classe,
        status,
        responsavel: resp,
        abertura,
        prazo,
        valor: Utils.digits(valor || ""), // salva centavos
        foro,
        vara,
        tags,
        obs,
        updatedAt: Date.now(),
    };

    if (editingIndex !== null) {
        if (!acl.canEdit) {
            alert("Sem permissão para alterar.");
            return;
        }
        Caso.update(editingIndex, data);
        editingIndex = null;
    } else {
        if (!acl.canAdd) {
            alert("Sem permissão para incluir.");
            return;
        }
        Caso.add(data);
    }

    resetForm();
    renderTable();
}

function editCaso(index) {
    if (!acl.canEdit) {
        alert("Sem permissão para editar.");
        return;
    }
    const k = Caso.getAll()[index];
    numEl().value = k.numero || "";
    clienteEl().value = k.cliente || "";
    classeEl().value = k.classe || "";
    statusEl().value = k.status || "";
    respEl().value = k.responsavel || "";
    abertEl().value = k.abertura || "";
    prazoEl().value = k.prazo || "";
    valorEl().value = Utils.maskMoney(k.valor || "");
    foroEl().value = k.foro || "";
    varaEl().value = k.vara || "";
    tagsEl().value = (k.tags || []).join(", ");
    obsEl().value = k.obs || "";
    editingIndex = index;
    btnMain().textContent = "Salvar Alterações";
    btnCancel().style.display = "inline-block";
}

function cancelEdit() {
    editingIndex = null;
    resetForm();
}

function deleteCaso(index) {
    if (!acl.canDelete) {
        alert("Sem permissão para excluir.");
        return;
    }
    Caso.delete(index);
    renderTable();
}

function resetForm() {
    [
        numEl(),
        clienteEl(),
        classeEl(),
        statusEl(),
        respEl(),
        abertEl(),
        prazoEl(),
        valorEl(),
        foroEl(),
        varaEl(),
        tagsEl(),
        obsEl(),
    ].forEach((el) => {
        if (!el) return;
        if (el.tagName === "SELECT") el.selectedIndex = 0;
        else el.value = "";
    });
    btnMain().textContent = "Cadastrar Caso";
    btnCancel().style.display = "none";
}

if (btnMain()) btnMain().addEventListener("click", saveCaso);
if (btnCancel()) btnCancel().addEventListener("click", cancelEdit);
if (searchEl())
    searchEl().addEventListener("input", (e) =>
        TableUtil.filterRows("tbl-casos", e.target.value)
    );
if (exportEl())
    exportEl().addEventListener("click", () =>
        TableUtil.exportTableToCSV("tbl-casos", "casos.csv")
    );

function applyACL() {
    const disableCreate = !acl.canAdd && editingIndex === null;
    [
        numEl(),
        clienteEl(),
        classeEl(),
        statusEl(),
        respEl(),
        abertEl(),
        prazoEl(),
        valorEl(),
        foroEl(),
        varaEl(),
        tagsEl(),
        obsEl(),
    ].forEach((el) => el && (el.disabled = disableCreate));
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
