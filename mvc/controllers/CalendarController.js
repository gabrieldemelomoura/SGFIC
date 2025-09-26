const { body, validationResult } = require("express-validator");
const CalendarModel = require("../model/CalendarModel");

class CalendarController {
    constructor(app) {
        app.post(
            "/calendar", // troquei para POST, pois você está lendo do body
            [
                // Validações com express-validator
                body("data_inicio")
                    .exists().withMessage("Data de início é obrigatória")
                    .isISO8601().withMessage("Data de início deve estar no formato ISO (YYYY-MM-DD)"),
                body("carga_horaria")
                    .exists().withMessage("Carga horária é obrigatória")
                    .isInt({ min: 1 }).withMessage("Carga horária deve ser um número inteiro positivo"),
                body("dias_semana")
                    .exists().withMessage("Dias da semana são obrigatórios")
                    .isArray({ min: 1 }).withMessage("Dias da semana deve ser um array com pelo menos um valor")
                    .custom((arr) => arr.every(d => Number.isInteger(d) && d >= 0 && d <= 6))
                    .withMessage("Cada dia da semana deve ser um número entre 0 (domingo) e 6 (sábado)"),
                body("horario_inicio")
                    .exists().withMessage("Horário de início é obrigatório")
                    .isInt({ min: 0, max: 23 }).withMessage("Horário de início deve ser um número entre 0 e 23"),
                body("horario_termino")
                    .exists().withMessage("Horário de término é obrigatório")
                    .isInt({ min: 0, max: 23 }).withMessage("Horário de término deve ser um número entre 0 e 23")
                    .custom((value, { req }) => value > req.body.horario_inicio)
                    .withMessage("Horário de término deve ser maior que o horário de início")
            ],
            async (req, res) => {
                // Verifica erros de validação
                const errors = validationResult(req);
                if (!errors.isEmpty()) {
                    return res.status(400).json({ erros: errors.array() });
                }

                const { data_inicio, carga_horaria, dias_semana, horario_inicio, horario_termino } = req.body;

                // Chama a função Scheadule do model
                const calendar = await CalendarModel.Scheadule(
                    new Date(data_inicio),
                    carga_horaria,
                    dias_semana,
                    horario_inicio,
                    horario_termino
                );

                const ultimoDiaAula = CalendarModel.ultimoDiaAula(calendar)

                res.json({
                    invalido: "",
                    calendar, // envia o calendário gerado para a view
                    ultimoDiaAula
                });
            }
        );
    }
}

module.exports = CalendarController;
