"use strict";

export const ADMIN_EMAIL = "luishmsantana14@gmail.com";
export const PERMISSIONS = [
    "Alteração",
    "Exclusão",
    "Inclusão",
    "Leitura",
    "Controle total",
];
export const COLOR_PALETTE = [
    "#7c3aed",
    "#5c4bff",
    "#4339f2",
    "#6e63ff",
    "#ff5c75",
    "#d6c4b4",
    "#44c7b6",
];

/** === Utils === */
export class Utils {
    static reEmail = /^[^\s@]+\@[^\s@]+\.[^\s@]+$/;
    static digits(s) {
        return (s || "").toString().replace(/\D/g, "");
    }
    static isValidCPF(c) {
        return Utils.digits(c).length === 11;
    }
    static isValidCNPJ(c) {
        return Utils.digits(c).length === 14;
    }
    static isValidTel(t) {
        return Utils.digits(t).length >= 10;
    }
    static maskCpfCnpj(v) {
        v = Utils.digits(v).slice(0, 14);
        if (v.length <= 11) {
            v = v
                .replace(/(\d{3})(\d)/, "$1.$2")
                .replace(/(\d{3})(\d)/, "$1.$2")
                .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
        } else {
            v = v
                .replace(/^(\d{2})(\d)/, "$1.$2")
                .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
                .replace(/\.(\d{3})(\d)/, ".$1/$2")
                .replace(/(\d{4})(\d{2})$/, "$1-$2");
        }
        return v;
    }
    static maskTel(v) {
        v = Utils.digits(v).slice(0, 11);
        v = v
            .replace(/(\d{2})(\d)/, "($1) $2")
            .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
        return v;
    }
    static maskMoney(v) {
        const num = Utils.digits(v);
        if (!num) return "";
        let n = (Number(num) / 100).toFixed(2);
        n = n.replace(".", ",");
        return n.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    static lightenColor(hex, p) {
        const n = (x) =>
            Math.min(255, (parseInt(x, 16) * (1 + p / 100)) | 0)
                .toString(16)
                .padStart(2, "0");
        return (
            "#" +
            n(hex.substr(1, 2)) +
            n(hex.substr(3, 2)) +
            n(hex.substr(5, 2))
        );
    }
}

export class Session {
    static getLoggedUser() {
        const data = localStorage.getItem("loggedUser");
        return data ? JSON.parse(data) : null;
    }
    static login(userObj) {
        localStorage.setItem("loggedUser", JSON.stringify(userObj));
    }
    static logout() {
        localStorage.removeItem("loggedUser");
    }
}

export class Usuario {
    static getAll() {
        return JSON.parse(localStorage.getItem("usuarios") || "[]");
    }
    static saveAll(users) {
        localStorage.setItem("usuarios", JSON.stringify(users));
    }
    static add(user) {
        const arr = Usuario.getAll();
        arr.push(user);
        Usuario.saveAll(arr);
    }
    static authenticate(email, senha) {
        return (
            Usuario.getAll().find(
                (u) => u.email === email && u.senha === senha
            ) || null
        );
    }
}
export class Cliente {
    static getAll() {
        return JSON.parse(localStorage.getItem("clientes") || "[]");
    }
    static saveAll(v) {
        localStorage.setItem("clientes", JSON.stringify(v));
    }
    static add(x) {
        const a = this.getAll();
        a.push(x);
        this.saveAll(a);
    }
    static update(i, x) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a[i] = x;
            this.saveAll(a);
        }
    }
    static delete(i) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a.splice(i, 1);
            this.saveAll(a);
        }
    }
}
export class Funcionario {
    static getAll() {
        return JSON.parse(localStorage.getItem("funcionarios") || "[]");
    }
    static saveAll(v) {
        localStorage.setItem("funcionarios", JSON.stringify(v));
    }
    static add(x) {
        const a = this.getAll();
        a.push(x);
        this.saveAll(a);
    }
    static update(i, x) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a[i] = x;
            this.saveAll(a);
        }
    }
    static delete(i) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a.splice(i, 1);
            this.saveAll(a);
        }
    }
}
export class Documento {
    static getAll() {
        return JSON.parse(localStorage.getItem("docs") || "[]");
    }
    static saveAll(v) {
        localStorage.setItem("docs", JSON.stringify(v));
    }
    static add(x) {
        const a = this.getAll();
        a.push(x);
        this.saveAll(a);
    }
    static update(i, x) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a[i] = x;
            this.saveAll(a);
        }
    }
    static delete(i) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a.splice(i, 1);
            this.saveAll(a);
        }
    }
}
export class Caso {
    static getAll() {
        return JSON.parse(localStorage.getItem("casos") || "[]");
    }
    static saveAll(v) {
        localStorage.setItem("casos", JSON.stringify(v));
    }
    static add(x) {
        const a = this.getAll();
        a.push(x);
        this.saveAll(a);
    }
    static update(i, x) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a[i] = x;
            this.saveAll(a);
        }
    }
    static delete(i) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a.splice(i, 1);
            this.saveAll(a);
        }
    }
}
export class Departamento {
    static getAll() {
        return JSON.parse(localStorage.getItem("departamentos") || "[]");
    }
    static saveAll(v) {
        localStorage.setItem("departamentos", JSON.stringify(v));
    }
    static add(x) {
        const a = this.getAll();
        a.push(x);
        this.saveAll(a);
    }
    static update(i, x) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a[i] = x;
            this.saveAll(a);
        }
    }
    static delete(i) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a.splice(i, 1);
            this.saveAll(a);
        }
    }
}
export class Permissoes {
    static getAll() {
        return JSON.parse(localStorage.getItem("permissoes") || "{}");
    }
    static saveAll(map) {
        localStorage.setItem("permissoes", JSON.stringify(map));
    }
    static setPermissao(userEmail, permissions) {
        const map = this.getAll();
        map[userEmail] = permissions;
        this.saveAll(map);
    }
}
export class Chamado {
    static getAll() {
        return JSON.parse(localStorage.getItem("chamados") || "[]");
    }
    static saveAll(v) {
        localStorage.setItem("chamados", JSON.stringify(v));
    }
    static add(x) {
        const a = this.getAll();
        a.push(x);
        this.saveAll(a);
    }
    static update(i, x) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a[i] = x;
            this.saveAll(a);
        }
    }
    static delete(i) {
        const a = this.getAll();
        if (i >= 0 && i < a.length) {
            a.splice(i, 1);
            this.saveAll(a);
        }
    }
}

export class TableUtil {
    static filterRows(tableId, query) {
        const q = (query || "").toLowerCase();
        document.querySelectorAll(`#${tableId} tbody tr`).forEach((tr) => {
            tr.style.display = tr.textContent.toLowerCase().includes(q)
                ? ""
                : "none";
        });
    }
    static sortTable(tableId, colIndex) {
        const tbl = document.getElementById(tableId);
        if (!tbl) return;
        const tbody = tbl.tBodies[0];
        if (!tbody) return;
        const rows = Array.from(tbody.rows);
        const currentCol = tbl.dataset.col;
        const currentDir = tbl.dataset.dir;
        const newDir =
            currentCol == colIndex && currentDir === "asc" ? "desc" : "asc";
        rows.sort((a, b) => {
            let x = a.cells[colIndex].textContent.trim();
            let y = b.cells[colIndex].textContent.trim();
            const nx = parseFloat(x.replace(/\./g, "").replace(",", "."));
            const ny = parseFloat(y.replace(/\./g, "").replace(",", "."));
            if (!isNaN(nx) && !isNaN(ny)) {
                x = nx;
                y = ny;
            }
            if (newDir === "asc") return x > y ? 1 : x < y ? -1 : 0;
            else return x < y ? 1 : x > y ? -1 : 0;
        });
        rows.forEach((r) => tbody.appendChild(r));
        tbl.dataset.col = colIndex;
        tbl.dataset.dir = newDir;
        Array.from(tbl.tHead?.rows?.[0]?.cells || []).forEach((th, i) => {
            const sorted = i == colIndex;
            th.classList.toggle("sorted", sorted);
            th.dataset.dir = sorted ? newDir : "";
        });
    }
    static exportTableToCSV(tableId, filename) {
        const rows = document.querySelectorAll(`#${tableId} tr`);
        if (!rows.length) return;
        const csvLines = [];
        rows.forEach((tr) => {
            const cols = Array.from(tr.cells).filter(
                (td) => !td.querySelector("button")
            );
            const line = cols
                .map((td) => `"${td.textContent.replace(/"/g, '""')}"`)
                .join(";");
            csvLines.push(line);
        });
        const csvData = csvLines.join("\n");
        const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(a.href);
        a.remove();
    }
}

export class Config {
    static DEFAULT = { color: "#7c3aed", suporte: "" };
    static load() {
        const data = localStorage.getItem("config");
        const cfg = data ? JSON.parse(data) : {};
        return { ...Config.DEFAULT, ...cfg };
    }
    static save(cfg) {
        localStorage.setItem("config", JSON.stringify(cfg));
    }
    static applyTheme() {
        const cfg = Config.load();
        const hover = Utils.lightenColor(cfg.color, 15);
        let st = document.getElementById("theme-style");
        if (!st) {
            st = document.createElement("style");
            st.id = "theme-style";
            document.head.appendChild(st);
        }
        st.textContent = `:root{--accent:${cfg.color}; --accent-hover:${hover};}`;
    }
}

export function getACL(email) {
    const isAdmin = email === ADMIN_EMAIL;
    if (isAdmin) {
        return {
            isAdmin,
            hasFull: true,
            canRead: true,
            canAdd: true,
            canEdit: true,
            canDelete: true,
        };
    }
    const permMap = Permissoes.getAll();
    const userPerms = permMap[email] || [];
    const hasFull = userPerms.includes("Controle total");
    return {
        isAdmin,
        hasFull,
        canRead: hasFull || userPerms.includes("Leitura"),
        canAdd: hasFull || userPerms.includes("Inclusão"),
        canEdit: hasFull || userPerms.includes("Alteração"),
        canDelete: hasFull || userPerms.includes("Exclusão"),
    };
}

export function requireAuthOrRedirect() {
    const u = Session.getLoggedUser();
    if (!u) window.location.href = "../pages/login.html";
    return u;
}
