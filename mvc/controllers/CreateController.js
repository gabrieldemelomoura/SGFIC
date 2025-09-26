const CreateModel = require("../model/CreateModel");
const autenticar = require("../model/middlewares");

class CreateController {
    constructor(app) {
        // Renderiza o formulário de criação
        app.get("/create", autenticar, (req, res) => {
            res.render("Create/create.ejs");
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
                await CreateModel.createTurma({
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
