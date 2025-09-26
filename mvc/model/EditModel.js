const connection = require("../model/BancoModel");

class EditModel {
    // Buscar curso por ID
    static async getCursoById(id) {
        const [rows] = await connection.query(
            `SELECT c.id_curso, c.nome, c.nivel, c.preco, c.parcelas_max,
                    p.qtd_parcelas, p.valor_parcela,
                    t.nome_sgset, t.docente, t.local, t.turno, t.dias,
                    t.horario_inicio, t.horario_fim, t.inicio, t.termino,
                    t.carga_horaria, t.vagas, t.matriculas, t.status AS statusCurso
             FROM cursos c
             JOIN turmas t ON c.id_curso = t.id_curso
             LEFT JOIN parcelas p ON c.id_curso = p.id_curso
             WHERE c.id_curso = ?`,
            [id]
        );
        return rows[0];
    }

    // Atualizar curso
    static async updateCurso(data) {
        // Atualiza tabela cursos
        await connection.query(
            `UPDATE cursos 
             SET nome = ?, nivel = ?, preco = ?, parcelas_max = ?
             WHERE id_curso = ?`,
            [data.nome, data.nivel, data.preco, data.parcelas_max, data.id_curso]
        );

        // Atualiza tabela turmas
        await connection.query(
            `UPDATE turmas
             SET nome_sgset = ?, docente = ?, local = ?, turno = ?, dias = ?, 
                 horario_inicio = ?, horario_fim = ?, inicio = ?, termino = ?, 
                 carga_horaria = ?, vagas = ?, matriculas = ?, status = ?
             WHERE id_curso = ?`,
            [
                data.nome_sgset, data.docente, data.local, data.turno, data.dias,
                data.horario_inicio, data.horario_fim, data.inicio, data.termino,
                data.carga_horaria, data.vagas, data.matriculas, data.status,
                data.id_curso
            ]
        );   

        // Atualiza ou insere na tabela parcelas
        if (data.preco > 0 && data.parcelas_max > 0) {
            const valorParcela = data.preco / data.parcelas_max;

            await connection.query(
                `REPLACE INTO parcelas (id_curso, qtd_parcelas, valor_parcela)
                 VALUES (?, ?, ?)`,
                [data.id_curso, data.parcelas_max, valorParcela]
            );
        } else {
            // Se não houver parcelas válidas, remove registro da tabela
            await connection.query(
                `DELETE FROM parcelas WHERE id_curso = ?`,
                [data.id_curso]
            );
        }
    }
    
    // Atualizar apenas matrículas (usado pelo assistente social)
    static async updateMatriculas({ id_curso, nome_sgset, matriculas, vagas }) {
        await connection.query(
            `UPDATE turmas
             SET nome_sgset = ?, matriculas = ?, vagas = ?
             WHERE id_curso = ?`,
            [nome_sgset, matriculas, vagas, id_curso]
        );
    }
}

module.exports = EditModel;
