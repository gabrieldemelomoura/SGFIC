const CreateModel = require("../model/CreateModel");
const verificarSenhaAlterada = require("../model/verficarSenhaAlterada");
const autenticar = require("../model/middlewares");

class CreateController {
    constructor(app) {
        // Renderiza o formulário de criação
        app.get("/create", autenticar, verificarSenhaAlterada, async (req, res) => {
            // Garantir que usuario sempre existe
            const usuario = req.session.usuario || {};

             // Bloquear assistentes sociais
            if (usuario.cargo === "asa") {
                return res.status(403).send("Acesso negado");
            }
            try {
                const docentes = await CreateModel.getAllDocentes();
                res.render("Home/create.ejs", { docentes });
            } catch (err) {
                console.error(err);
                res.send("Erro ao carregar o formulário");
            }
        });        
        // Recebe os dados do formulário
        app.post("/add", autenticar, async (req, res) => {
            try {
                const data = req.body;

                // Cria o curso
                const idCurso = await CreateModel.createCurso({
                    nome: data.nomeCurso,
                    nivel: data.nivelCurso,
                    preco: parseFloat(data.valorInteiro || 0),
                    parcelas_max: parseInt(data.numeroParcelas || 1)
                });

                // Trata os dias da semana corretamente
                let diasSelecionados = data.dias_semana;
                if (!Array.isArray(diasSelecionados)) {
                    diasSelecionados = diasSelecionados ? [diasSelecionados] : [];
                }

                // Cria a turma associada
                const idTurma = await CreateModel.createTurma({
                    id_curso: idCurso,
                    nome_sgset: data.nomeTurma,
                    docente: data.docente,
                    local: data.local,
                    turno: data.turno,
                    dias: diasSelecionados.join(', '),
                    horario_inicio: data.horarioInicio,
                    horario_fim: data.horarioFim,
                    inicio: data.dataInicio,
                    termino: data.dataTermino,
                    carga_horaria: parseInt(data.cargaHoraria || 0),
                    vagas: parseInt(data.vagas || 0),
                    matriculas: parseInt(data.matriculasRealizadas || 0),
                    status: data.statusCurso || "sem-cor"
                });
   

                // Cria parcelas se for curso pago
                if (data.cursoPago === "on" && parseFloat(data.valorMensal) > 0) {
                    await CreateModel.createParcelas({
                        id_curso: idCurso,
                        qtd_parcelas: parseInt(data.numeroParcelas || 1),
                        valor_parcela: parseFloat(data.valorMensal || 0)
                    });
                }

                res.redirect("/home");
            } catch (err) {
                console.error(err);
                res.send("Erro ao criar curso");
            }
        });
    }
}

module.exports = CreateController;
