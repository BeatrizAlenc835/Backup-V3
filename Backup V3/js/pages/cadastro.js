import { Utils, Usuario } from "../core/core.js";

const cpfInput = document.getElementById("reg-cpf");
cpfInput.addEventListener("input", () => {
    cpfInput.value = Utils.maskCpfCnpj(cpfInput.value);
});

const celInput = document.getElementById("reg-celular");
celInput.addEventListener("input", () => {
    celInput.value = Utils.maskTel(celInput.value);
});

document.getElementById("reg-btn").addEventListener("click", () => {
    const nome = document.getElementById("reg-nome").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const cpf = document.getElementById("reg-cpf").value.trim();
    const cel = document.getElementById("reg-celular").value.trim();
    const senha = document.getElementById("reg-senha").value;
    //const confirmar = document.getElementById("reg-confirmar").value;

    //if (!(nome && email && cpf && cel && senha) || senha !== confirmar) {
        //alert("Verifique os campos.");
       //return;
    //}
    if (
        !Utils.reEmail.test(email) ||
        !(Utils.isValidCPF(cpf) || Utils.isValidCNPJ(cpf)) ||
        !Utils.isValidTel(cel)
    ) {
        alert("Campos inválidos.");
        return;
    }
    const usuarios = Usuario.getAll();
    if (
        usuarios.some((u) => u.email === email || u.cpf === Utils.digits(cpf))
    ) {
        alert("Usuário já existe.");
        return;
    }
    Usuario.add({
        nome,
        email,
        cpf: Utils.digits(cpf),
        cel: Utils.digits(cel),
        senha,
    });
    alert("Usuário cadastrado!");
    window.location.href = "./login.html";
});
