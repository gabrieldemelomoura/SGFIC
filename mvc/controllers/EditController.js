const EditModel = require("../model/EditModel");
const autenticar = require("../model/middlewares"); // importar middleware
const verificarSenhaAlterada = require("../model/verficarSenhaAlterada");

class EditController {
    constructor(app) {

        // Formulário de edição protegido
        app.get("/edit/:id", autenticar, verificarSenhaAlterada, async (req, res) => {
            
            // Garantir que usuario sempre existe
            const usuario = req.session.usuario || {};

             // Bloquear assistentes sociais
             if (usuario.cargo === "asa") {
                return res.status(403).send("Acesso negado");
            }

            const curso = await EditModel.getCursoById(req.params.id);
            curso.statusCurso = curso.statusCurso || "sem-cor";
            const docentes = await EditModel.getAllDocentes();
            res.render("Home/edit.ejs", { curso, usuario, docentes });
        });
        
        // Salvar edições
        app.post("/edit/:id", autenticar, verificarSenhaAlterada, async (req, res) => {
            try {
                const data = req.body;
                const id = req.params.id;
                const usuario = req.session.usuario;
        
                // Transformar dias selecionados em string separada por vírgula
                const diasSelecionados = Array.isArray(data.dias_semana) ? data.dias_semana.join(', ') : '';
        
                if (usuario.cargo === "asa") {
                    await EditModel.updateMatriculas({
                        id_curso: id,
                        nome_sgset: data.nomeTurma,
                        matriculas: parseInt(data.matriculas || 0),
                        vagas: parseInt(data.vagas || 0)
                    });
                } else {
                    await EditModel.updateCurso({
                        id_curso: id,
                        nome: data.nomeCurso,
                        nivel: data.nivelCurso,
                        preco: parseFloat(data.valorInteiro || 0),
                        parcelas_max: parseInt(data.numeroParcelas || 1),
                        nome_sgset: data.nomeTurma,
                        docente: data.docente,
                        local: data.local,
                        turno: data.turno,
                        dias: diasSelecionados, // <-- salvando os dias aqui
                        horario_inicio: data.horarioInicio,
                        horario_fim: data.horarioFim,
                        inicio: data.dataInicio,
                        termino: data.dataTermino,
                        carga_horaria: parseInt(data.cargaHoraria || 0),
                        vagas: parseInt(data.vagas || 0),
                        matriculas: parseInt(data.matriculas || 0),
                        status: data.statusCurso || "sem-cor"
                    });
                }
        
                res.redirect("/home");
            } catch (err) {
                console.error(err);
                res.send("Erro ao atualizar curso");
            }
        });
        
    }
}

module.exports = EditController;
