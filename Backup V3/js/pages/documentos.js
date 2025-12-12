import {
    Utils,
    Documento,
    TableUtil,
    Session,
    getACL,
    requireAuthOrRedirect,
} from "../core/core.js";

let editingIndex = null;

const user = requireAuthOrRedirect();
const acl = getACL(user.email || "");

const tituloEl = () => document.getElementById("doc-titulo");
const tipoEl = () => document.getElementById("doc-tipo");
const respEl = () => document.getElementById("doc-resp");
const numEl = () => document.getElementById("doc-num");
const dataEl = () => document.getElementById("doc-data");
const urlEl = () => document.getElementById("doc-url");
const fileEl = () => document.getElementById("doc-file");
const tagsEl = () => document.getElementById("doc-tags");
const obsEl = () => document.getElementById("doc-obs");

const btnMain = () => document.getElementById("doc-btn");
const btnCancel = () => document.getElementById("doc-cancel");
const searchEl = () => document.getElementById("doc-search");
const exportEl = () => document.getElementById("doc-export");
const tableBox = () => document.getElementById("doc-table");

document.getElementById("logout-top").addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = reject;
        fr.readAsDataURL(file);
    });
}

function buildTable(headers, rows, id = "tbl-docs") {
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
    const docs = Documento.getAll();
    const rows = (acl.canRead ? docs : []).map((d, i) => {
        const vinculo = d.file?.data
            ? `<a class="dl-link" href="${d.file.data}" download="${
                  d.file.name
              }" title="Baixar anexo">${d.file.name || "Baixar"}</a>`
            : d.url
            ? `<a class="open-link" href="${d.url}" target="_blank" rel="noopener">Abrir link</a>`
            : '<span class="muted">—</span>';

        const actions = `
      <span class="tbl-actions">
        ${
            acl.canEdit
                ? `<button class="edit-doc" data-index="${i}">✏️</button>`
                : ``
        }
        ${
            acl.canDelete
                ? `<button class="delete-doc" data-index="${i}">🗑️</button>`
                : ``
        }
      </span>`;

        return [
            d.titulo || "-",
            d.tipo || "-",
            d.responsavel || "-",
            d.data || "-",
            vinculo,
            d.tags?.length ? d.tags.join(", ") : "—",
            actions,
        ];
    });

    const html = !acl.canRead
        ? '<p class="vazio">Sem permissão de visualização.</p>'
        : docs.length
        ? buildTable(
              [
                  "Título",
                  "Tipo",
                  "Responsável",
                  "Data",
                  "Anexo/Link",
                  "Tags",
                  " ",
              ],
              rows
          )
        : '<p class="vazio">Nenhum documento.</p>';

    tableBox().innerHTML = html;

    document.querySelectorAll("#tbl-docs th.sortable").forEach((th) => {
        th.addEventListener("click", () =>
            TableUtil.sortTable("tbl-docs", parseInt(th.dataset.col))
        );
    });
    document.querySelectorAll(".edit-doc").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            editDocumento(parseInt(e.currentTarget.dataset.index))
        );
    });
    document.querySelectorAll(".delete-doc").forEach((btn) => {
        btn.addEventListener("click", (e) =>
            deleteDocumento(parseInt(e.currentTarget.dataset.index))
        );
    });
}

async function saveDocumento() {
    const titulo = tituloEl()?.value?.trim();
    const tipo = tipoEl()?.value?.trim();
    const resp = respEl()?.value?.trim();
    const numero = numEl()?.value?.trim();
    const data = dataEl()?.value || "";
    const url = urlEl()?.value?.trim();
    const tags = (tagsEl()?.value || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    const obs = obsEl()?.value?.trim();
    const file = fileEl()?.files?.[0];

    if (!titulo || !tipo) {
        alert("Informe pelo menos Título e Tipo.");
        return;
    }
    if (url && !/^https?:\/\/|^\/\//i.test(url)) {
        alert("URL inválida. Use http(s)://");
        return;
    }
    if (file && file.size > 1_500_000) {
        alert("Arquivo muito grande para armazenamento local (máx. ~1.5MB).");
        return;
    }

    let fileData = null;
    if (file) {
        const dataUrl = await readFileAsDataURL(file);
        fileData = {
            name: file.name,
            type: file.type,
            size: file.size,
            data: dataUrl,
        };
    }

    const list = Documento.getAll();
    const dup = list.some(
        (d, i) =>
            i !== editingIndex &&
            d.titulo?.toLowerCase() === titulo.toLowerCase() &&
            (numero ? d.numero === numero : true)
    );
    if (dup) {
        alert(
            "Já existe um documento com esse título (e número, se informado)."
        );
        return;
    }

    const dataObj = {
        titulo,
        tipo,
        responsavel: resp,
        numero,
        data,
        url,
        file: fileData,
        tags,
        obs,
        createdAt: Date.now(),
    };

    if (editingIndex !== null) {
        if (!acl.canEdit) {
            alert("Sem permissão para alterar.");
            return;
        }
        Documento.update(editingIndex, dataObj);
        editingIndex = null;
    } else {
        if (!acl.canAdd) {
            alert("Sem permissão para incluir.");
            return;
        }
        Documento.add(dataObj);
    }

    resetForm();
    renderTable();
}

function editDocumento(index) {
    if (!acl.canEdit) {
        alert("Sem permissão para editar.");
        return;
    }
    const d = Documento.getAll()[index];
    tituloEl().value = d.titulo || "";
    tipoEl().value = d.tipo || "";
    respEl().value = d.responsavel || "";
    numEl().value = d.numero || "";
    dataEl().value = d.data || "";
    urlEl().value = d.url || "";
    tagsEl().value = (d.tags || []).join(", ");
    obsEl().value = d.obs || "";
    if (fileEl()) fileEl().value = "";
    editingIndex = index;
    btnMain().textContent = "Salvar Alterações";
    btnCancel().style.display = "inline-block";
}

function cancelEdit() {
    editingIndex = null;
    resetForm();
}

function deleteDocumento(index) {
    if (!acl.canDelete) {
        alert("Sem permissão para excluir.");
        return;
    }
    Documento.delete(index);
    renderTable();
}

function resetForm() {
    [
        tituloEl(),
        tipoEl(),
        respEl(),
        numEl(),
        dataEl(),
        urlEl(),
        tagsEl(),
        obsEl(),
    ].forEach((el) => {
        if (!el) return;
        if (el.tagName === "SELECT") el.selectedIndex = 0;
        else el.value = "";
    });
    if (fileEl()) fileEl().value = "";
    btnMain().textContent = "Cadastrar Documento";
    btnCancel().style.display = "none";
}

if (btnMain()) btnMain().addEventListener("click", () => saveDocumento());
if (btnCancel()) btnCancel().addEventListener("click", cancelEdit);
if (searchEl())
    searchEl().addEventListener("input", (e) =>
        TableUtil.filterRows("tbl-docs", e.target.value)
    );
if (exportEl())
    exportEl().addEventListener("click", () =>
        TableUtil.exportTableToCSV("tbl-docs", "documentos.csv")
    );

function applyACL() {
    const disableCreate = !acl.canAdd && editingIndex === null;
    [
        tituloEl(),
        tipoEl(),
        respEl(),
        numEl(),
        dataEl(),
        urlEl(),
        fileEl(),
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
