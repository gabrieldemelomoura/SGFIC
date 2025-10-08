const connection = require("../model/BancoModel");

class DocenteModel {
    // Retorna todos os docentes com suas turmas
    static async getAll() {
        try {
            const [rows] = await connection.query(`
                SELECT 
                    d.id_docente, 
                    d.nome, 
                    d.nif, 
                    d.status,
                    GROUP_CONCAT(t.nome_sgset SEPARATOR ', ') AS turmas
                FROM docente d
                LEFT JOIN docentes_turmas dt ON d.id_docente = dt.id_docente
                LEFT JOIN turmas t ON dt.id_turma = t.id_turma
                GROUP BY d.id_docente, d.nome, d.nif, d.status
                ORDER BY d.nome ASC
            `);

            // Garante que status nunca seja undefined
            return rows.map(d => ({ ...d, status: d.status || 'ativo' }));
        } catch (err) {
            console.error("Erro no DocenteModel.getAll:", err);
            throw err;
        }
    }


    // Retorna um docente pelo ID
    static async getById(id) {
        try {
            const [rows] = await connection.query(
                "SELECT * FROM docente WHERE id_docente = ?",
                [id]
            );
            if (rows.length === 0) return null;
            const docente = rows[0];
            docente.status = docente.status || 'ativo';
            return docente;
        } catch (err) {
            console.error("Erro no DocenteModel.getById:", err);
            throw err;
        }
    }

    // Cria um novo docente
    static async create(data) {
        try {
            const { nome, nif, id_turma, status } = data;
            const [result] = await connection.query(
                "INSERT INTO docente (nome, nif, id_turma, status) VALUES (?, ?, ?, ?)",
                [nome, nif, id_turma || null, status || 'ativo']
            );
            return result.insertId;
        } catch (err) {
            console.error("Erro no DocenteModel.create:", err);
            throw err;
        }
    }

// Cria um novo docente
static async create(data) {
    try {
        const { nome, nif, status, turmas } = data; // turmas é um array de id_turma
        const [result] = await connection.query(
            "INSERT INTO docente (nome, nif, status) VALUES (?, ?, ?)",
            [nome, nif, status || 'ativo']
        );
        const id_docente = result.insertId;

        // Se houver turmas, inserir na tabela relacional
        if (Array.isArray(turmas) && turmas.length > 0) {
            const values = turmas.map(id_turma => [id_docente, id_turma]);
            await connection.query(
                "INSERT INTO docentes_turmas (id_docente, id_turma) VALUES ?",
                [values]
            );
        }

        return id_docente;
    } catch (err) {
        console.error("Erro no DocenteModel.create:", err);
        throw err;
    }
}

    // Atualiza um docente existente
    static async update(id, data) {
        try {
            const { nome, nif, status, turmas } = data;

            // Atualiza os dados do docente
            await connection.query(
                "UPDATE docente SET nome = ?, nif = ?, status = ? WHERE id_docente = ?",
                [nome, nif, status || 'ativo', id]
            );

            // Atualiza turmas
            if (Array.isArray(turmas)) {
                // Remove turmas antigas
                await connection.query(
                    "DELETE FROM docentes_turmas WHERE id_docente = ?",
                    [id]
                );

                // Insere novas turmas
                if (turmas.length > 0) {
                    const values = turmas.map(id_turma => [id, id_turma]);
                    await connection.query(
                        "INSERT INTO docentes_turmas (id_docente, id_turma) VALUES ?",
                        [values]
                    );
                }
            }
        } catch (err) {
            console.error("Erro no DocenteModel.update:", err);
            throw err;
        }
    }

}

module.exports = DocenteModel;
