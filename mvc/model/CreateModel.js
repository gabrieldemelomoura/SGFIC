const connection = require("./BancoModel");

class CreateModel {
    // Curso
    static async createCurso({ nome, nivel, preco, parcelas_max }) {
        const [result] = await connection.query(
            "INSERT INTO cursos (nome, nivel, preco, parcelas_max) VALUES (?, ?, ?, ?)",
            [nome, nivel, preco, parcelas_max]
        );
        return result.insertId;
    }

    // Turma
    static async createTurma({
        id_curso,
        nome_sgset,
        docente,
        local,
        turno,
        dias,
        horario_inicio,
        horario_fim,
        inicio,
        termino,
        carga_horaria,
        vagas,
        matriculas,
        status
    }) {
        const [result] = await connection.query(
            `INSERT INTO turmas 
            (id_curso, nome_sgset, local, turno, dias, horario_inicio, horario_fim, inicio, termino, carga_horaria, vagas, matriculas, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id_curso, nome_sgset, local, turno, dias, horario_inicio,
                horario_fim, inicio, termino, carga_horaria, vagas, matriculas, status
            ]
        );
        const id_turma = result.insertId;

        // Inserir vínculo com docente, se houver
        if (docente) {
            await connection.query(
                "INSERT INTO docentes_turmas (id_docente, id_turma) VALUES (?, ?)",
                [parseInt(docente), id_turma]
            );
        }
    
        return id_turma;
    }

    static async addDocenteTurma({ id_turma, id_docente }) {
        const [result] = await connection.query(
            "INSERT INTO docentes_turmas (id_turma, id_docente) VALUES (?, ?)",
            [id_turma, id_docente]
        );
        return result.insertId;
    }

    // Parcelas
    static async createParcelas({ id_curso, qtd_parcelas, valor_parcela }) {
        const [result] = await connection.query(
            "INSERT INTO parcelas (id_curso, qtd_parcelas, valor_parcela) VALUES (?, ?, ?)",
            [id_curso, qtd_parcelas, valor_parcela]
        );
        return result.insertId;
    }

    // Buscar cursos
    static async getAllCursos() {
        const [cursos] = await connection.query("SELECT * FROM cursos");
        return cursos;
    }

    // Buscar turmas por curso
    static async getTurmasByCurso(id_curso) {
        const [turmas] = await connection.query(
            `SELECT t.*, d.nome AS nome_docente
             FROM turmas t
             LEFT JOIN docentes_turmas dt ON t.id_turma = dt.id_turma
             LEFT JOIN docente d ON dt.id_docente = d.id_docente
             WHERE t.id_curso = ?`,
            [id_curso]
        );
        return turmas;
    }

    // Buscar parcelas por curso
    static async getParcelasByCurso(id_curso) {
        const [parcelas] = await connection.query("SELECT * FROM parcelas WHERE id_curso = ?", [id_curso]);
        return parcelas;
    }
    static async getAllDocentes() {
        const [docentes] = await connection.query(
            "SELECT id_docente, nome FROM docente WHERE status = 'ativo'"
        );
        return docentes;
    }
}

module.exports = CreateModel;
