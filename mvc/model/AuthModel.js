const connection = require("../model/BancoModel");
const bcrypt = require("bcrypt");

class AuthModel {
    constructor(nif, senha) {
        this.nif = nif;
        this.senha = senha;
    }

    async login() {
        const invalido = "Preencha os campos corretamente";
        const senhaInvalida = "Senha inválida";
        const usuarioInvalido = "Usuário inválido";

        if (!this.nif || !this.senha) {
            return { invalido, senhaInvalida: "", usuarioInvalido: "" };
        }

        const [rows] = await connection.execute(
            "SELECT * FROM usuarios WHERE nif = ?",
            [this.nif]
        );

        if (rows.length === 0) return { invalido: "", senhaInvalida: "", usuarioInvalido };

        const usuario = rows[0];
        const senhaCorreta = await bcrypt.compare(this.senha, usuario.senha);

        if (!senhaCorreta) return { invalido: "", senhaInvalida, usuarioInvalido: "" };

        const [perms] = await connection.execute(
            "SELECT * FROM permissoes WHERE cargo = ? LIMIT 1",
            [usuario.cargo]
        );

        const permissoes = perms[0] || {};

        return { sucesso: true, usuario, permissoes };
    }
}

module.exports = AuthModel;
