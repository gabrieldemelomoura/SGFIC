const CreateModel = require("../model/CreateModel");
const verificarSenhaAlterada = require("../model/verficarSenhaAlterada");
const autenticar = require("../model/middlewares");

class HomeController {
    constructor(app) {
        app.get("/home", autenticar, verificarSenhaAlterada, async (req, res) => {
            try {
                const cursosDb = await CreateModel.getAllCursos();
                const cursosCompletos = [];

                for (const curso of cursosDb) {
                    const turmas = await CreateModel.getTurmasByCurso(curso.id_curso);
                    const turma = turmas[0] || {};

                    cursosCompletos.push({
                        id: curso.id_curso,
                        nome: curso.nome,
                        nivel: curso.nivel || "-",
                        nome_sgset: turma.nome_sgset || "-",
                        docente: turma.nome_docente || "-",
                        local: turma.local || "-",
                        turno: turma.turno || "-",
                        dias: turma.dias || "-",
                        horarioInicio: turma.horario_inicio || "-",
                        horarioFim: turma.horario_fim || "-",
                        dataInicio: turma.inicio ? turma.inicio.toISOString().split("T")[0] : "-",
                        dataTermino: turma.termino ? turma.termino.toISOString().split("T")[0] : "-",
                        cargaHoraria: turma.carga_horaria || "-",
                        vagas: turma.vagas || "-",
                        matriculas: turma.matriculas || 0,
                        statusCurso: turma.status || "sem-cor",
                        preco: curso.preco || 0,
                        parcelas_max: curso.parcelas_max || 0
                    });
                }

                // Garantir que usuario sempre existe
                const usuario = req.session.usuario || {};

                res.render("Home/home", { cursos: cursosCompletos, usuario });
            } catch (err) {
                console.error(err);
                res.send("Erro ao carregar cursos");
            }
        });
    }
}

module.exports = HomeController;
