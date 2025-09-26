const AuthModel = require("../model/AuthModel");

class AuthController {
    constructor(app) {
        // Página de login
        app.get("/", (req, res) => {
            res.render("Auth/index.ejs", {
                invalido: "",
                senhaInvalida: "",
                usuarioInvalido: ""
            });
        });

        // Processa login
        app.post("/auth", async (req, res) => {
            const nif = req.body.usuario?.trim(); // garantir que não seja undefined
            const senha = req.body.senha?.trim();

            const auth = new AuthModel(nif, senha);
            const resultado = await auth.login();

            if (resultado.sucesso) {
                // Armazena usuário e permissões na sessão
                req.session.usuario = resultado.usuario;
                req.session.permissoes = resultado.permissoes;

                res.redirect("/home");
            } else {
                res.render("Auth/index.ejs", resultado);
            }
        });

        // Logout
        app.get("/logout", (req, res) => {
            req.session.destroy(err => {
                if (err) console.error(err);
                res.redirect("/");
            });
        });
    }
}

module.exports = AuthController;
