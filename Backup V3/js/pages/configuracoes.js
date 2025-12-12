import {
    Config,
    Session,
    getACL,
    requireAuthOrRedirect,
} from "../core/core.js";

const user = requireAuthOrRedirect();
const acl = getACL(user.email || "");

const colorEl = () => document.getElementById("cfg-color");
const supEl = () => document.getElementById("cfg-suporte");
const saveBtn = () => document.getElementById("cfg-save");

const expBtn = () => document.getElementById("bk-export");
const impInput = () => document.getElementById("bk-import");
const bkHint = () => document.getElementById("bk-hint");

const wipeBtn = () => document.getElementById("wipe-all");
const dangerBox = () => document.getElementById("danger-zone");

document.getElementById("logout-top").addEventListener("click", () => {
    Session.logout();
    window.location.href = "./login.html";
});

(function initForm() {
    const cfg = Config.load();
    if (colorEl()) colorEl().value = cfg.color || "#7c3aed";
    if (supEl()) supEl().value = cfg.suporte || "";
})();

if (saveBtn())
    saveBtn().addEventListener("click", () => {
        if (!acl.isAdmin) {
            alert("Somente administradores podem alterar as configurações.");
            return;
        }
        const newCfg = {
            color: colorEl()?.value || "#7c3aed",
            suporte: (supEl()?.value || "").trim(),
        };
        Config.save(newCfg);
        Config.applyTheme();
        alert("Configurações salvas.");
    });

if (expBtn())
    expBtn().addEventListener("click", () => {
        const KEYS = [
            "usuarios",
            "clientes",
            "funcionarios",
            "departamentos",
            "docs",
            "casos",
            "chamados",
            "permissoes",
            "config",
            "recentes",
            "chamadoSeq",
            "loggedUser",
        ];
        const payload = {};
        KEYS.forEach(
            (k) =>
                (payload[k] = localStorage.getItem(k)
                    ? JSON.parse(localStorage.getItem(k))
                    : null)
        );
        const blob = new Blob([JSON.stringify(payload, null, 2)], {
            type: "application/json;charset=utf-8",
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `juritech-backup-${new Date()
            .toISOString()
            .slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(a.href);
        a.remove();
        if (bkHint()) bkHint().textContent = "Backup exportado com sucesso.";
    });

if (impInput())
    impInput().addEventListener("change", async (e) => {
        if (!acl.isAdmin) {
            alert("Somente administradores podem importar backup.");
            e.target.value = "";
            return;
        }
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const text = await file.text();
            const data = JSON.parse(text);

            const allowed = new Set([
                "usuarios",
                "clientes",
                "funcionarios",
                "departamentos",
                "docs",
                "casos",
                "chamados",
                "permissoes",
                "config",
                "recentes",
                "chamadoSeq",
                "loggedUser",
            ]);
            Object.keys(data || {}).forEach((k) => {
                if (!allowed.has(k)) return;
                localStorage.setItem(k, JSON.stringify(data[k]));
            });

            Config.applyTheme();
            if (bkHint())
                bkHint().textContent =
                    "Backup importado. Recarregue a página se algo não aparecer.";
            alert("Backup importado com sucesso.");
        } catch (err) {
            console.error(err);
            alert("Arquivo inválido.");
        } finally {
            e.target.value = "";
        }
    });

if (!acl.isAdmin) {
    if (dangerBox()) dangerBox().style.display = "none";
} else {
    if (wipeBtn())
        wipeBtn().addEventListener("click", () => {
            const ok = confirm(
                "Tem certeza? Isso apagará TODOS os dados locais do app."
            );
            if (!ok) return;
            localStorage.clear();
            alert("Tudo limpo. Você será redirecionado para o login.");
            window.location.href = "./login.html";
        });
}
