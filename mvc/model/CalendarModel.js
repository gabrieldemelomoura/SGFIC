const moment = require('moment');
const connection = require("./BancoModel");


// Função para gerar o calendário
async function Scheadule(dataInicio = new Date(), cargaHoraria, diasSemana = [], horarioInicio, horarioTermino) {
    const horaAulaDia = horarioTermino - horarioInicio;
    const diasDeAula = cargaHoraria / horaAulaDia;

    let calendario = {}; // agora chave será o dia da semana
    let dataAtual = moment(dataInicio);
    let aulasAlocadas = 0;

    const feriados = await buscaFeriado(dataInicio); // retorna ['2025-09-30', '2025-09-26']

    while (aulasAlocadas < diasDeAula) {
        const diaSemanaAtual = dataAtual.day();

        // Se é um dia permitido e não é feriado
        if (diasSemana.includes(diaSemanaAtual) && !feriados.includes(dataAtual.format('YYYY-MM-DD'))) {
            const dataISO = dataAtual.clone().set({ hour: horarioInicio, minute: 0 }).toISOString();
            
            // Agrupa pelo dia da semana
            calendario[diaSemanaAtual] = calendario[diaSemanaAtual] || [];
            calendario[diaSemanaAtual].push({ data: dataISO });

            aulasAlocadas++;
        }

        // Próximo dia
        dataAtual.add(1, 'days');
    }

    return calendario;
}


// Função para buscar feriados
async function buscaFeriado(data_inicio) {
    const sql = "SELECT data_feriado FROM feriados WHERE data_feriado >= ?";
    const [result] = await connection.execute(sql, [data_inicio]);
    // Retorna apenas as datas em formato YYYY-MM-DD
    return result.map(r => moment(r.data_feriado).format('YYYY-MM-DD'));
}

function ultimoDiaAula(calendario) {
    let todasDatas = [];

    Object.values(calendario).forEach(aulas => {
        aulas.forEach(aula => {
            // Agora moment entende ISO sem problemas
            todasDatas.push(moment(aula.data));
        });
    });

    todasDatas.sort((a, b) => a - b);

    return todasDatas.length > 0 ? todasDatas[todasDatas.length - 1].format('DD/MM/YYYY HH:mm') : null;
}

module.exports = {
    ultimoDiaAula,
    Scheadule
}