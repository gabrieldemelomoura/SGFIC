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
            (id_curso, nome_sgset, docente, local, turno, dias, horario_inicio, horario_fim, inicio, termino, carga_horaria, vagas, matriculas, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id_curso, nome_sgset, docente, local, turno, dias, horario_inicio,
                horario_fim, inicio, termino, carga_horaria, vagas, matriculas, status
            ]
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
        const [turmas] = await connection.query("SELECT * FROM turmas WHERE id_curso = ?", [id_curso]);
        return turmas;
    }

    // Buscar parcelas por curso
    static async getParcelasByCurso(id_curso) {
        const [parcelas] = await connection.query("SELECT * FROM parcelas WHERE id_curso = ?", [id_curso]);
        return parcelas;
    }
}

module.exports = CreateModel;
