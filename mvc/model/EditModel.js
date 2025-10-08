const connection = require("../model/BancoModel");

class EditModel {
    // Buscar curso por ID
    static async getCursoById(id) {
        const [rows] = await connection.query(
            `SELECT 
                c.id_curso, c.nome, c.nivel, c.preco, c.parcelas_max,
                p.qtd_parcelas, p.valor_parcela,
                t.id_turma, t.nome_sgset, t.local, t.turno, t.dias,
                t.horario_inicio, t.horario_fim, t.inicio, t.termino,
                t.carga_horaria, t.vagas, t.matriculas, t.status AS statusCurso,
                d.id_docente, d.nome AS docente_nome
                FROM cursos c
                JOIN turmas t ON c.id_curso = t.id_curso
                LEFT JOIN parcelas p ON c.id_curso = p.id_curso
                LEFT JOIN docentes_turmas dt ON t.id_turma = dt.id_turma
                LEFT JOIN docente d ON dt.id_docente = d.id_docente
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
            SET nome_sgset = ?, local = ?, turno = ?, dias = ?, 
                horario_inicio = ?, horario_fim = ?, inicio = ?, termino = ?, 
                carga_horaria = ?, vagas = ?, matriculas = ?, status = ?
            WHERE id_curso = ?`,
            [
                data.nome_sgset, data.local, data.turno, data.dias,
                data.horario_inicio, data.horario_fim, data.inicio, data.termino,
                data.carga_horaria, data.vagas, data.matriculas, data.status,
                data.id_curso
            ]
        );

        // Atualiza relação docente ↔ turma (apenas 1 docente)
        if (data.docente) {
            // Pega o id_turma correspondente
            const [turmasRows] = await connection.query(
                "SELECT id_turma FROM turmas WHERE id_curso = ?",
                [data.id_curso]
            );

            if (turmasRows.length > 0) {
                const id_turma = turmasRows[0].id_turma;

                // Remove o docente antigo
                await connection.query(
                    "DELETE FROM docentes_turmas WHERE id_turma = ?",
                    [id_turma]
                );

                // Insere o novo docente
                await connection.query(
                    "INSERT INTO docentes_turmas (id_docente, id_turma) VALUES (?, ?)",
                    [data.docente, id_turma]
                );
            }
        }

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
    static async getAllDocentes() {
        const [docentes] = await connection.query("SELECT * FROM docente WHERE status = 'ativo'");
        return docentes;
    }
}

module.exports = EditModel;
