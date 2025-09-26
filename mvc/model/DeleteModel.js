const connection = require("./BancoModel");

const DeleteModel = {
    deleteTurmasByCurso: async (id_curso) => {
        const sql = 'DELETE FROM turmas WHERE id_curso = ?';
        return connection.query(sql, [id_curso]);
    },
    deleteParcelasByCurso: async (id_curso) => {
        const sql = 'DELETE FROM parcelas WHERE id_curso = ?';
        return connection.query(sql, [id_curso]);
    },
    deleteCursoById: async (id_curso) => {
        const sql = 'DELETE FROM cursos WHERE id_curso = ?';
        return connection.query(sql, [id_curso]);
    },
    deleteCursoCompleto: async (id_curso) => {
        await DeleteModel.deleteTurmasByCurso(id_curso);
        await DeleteModel.deleteParcelasByCurso(id_curso);
        await DeleteModel.deleteCursoById(id_curso);
    }
};

module.exports = DeleteModel;
