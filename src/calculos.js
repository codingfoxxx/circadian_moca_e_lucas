/**
 * Módulo de cálculos do Circadia
 * Contém toda a lógica de score, regularidade, duração e análise de sono.
 */

/**
 * Converte string "HH:MM" para minutos desde 00:00
 */
export function paraMinutos(horario) {
  if (!horario) return null
  const [h, m] = horario.split(':').map(Number)
  return h * 60 + m
}

/**
 * Normaliza horário de dormir: se < 720 (12:00), soma 1440 (trata como madrugada/continuação da noite)
 */
export function normalizarHorarioDormir(min) {
  if (min < 720) return min + 1440
  return min
}

/**
 * Calcula duração do sono em minutos, tratando virada de meia-noite
 */
export function calcularDuracao(dormirStr, acordarStr) {
  const dormir = paraMinutos(dormirStr)
  const acordar = paraMinutos(acordarStr)
  if (dormir === null || acordar === null) return null

  let acordarAjustado = acordar
  if (acordarAjustado <= dormir) {
    acordarAjustado += 1440
  }
  return acordarAjustado - dormir
}

/**
 * Formata minutos para string "Xh YYmin" (ex: 408 -> "6h48")
 */
export function formatarDuracao(minutos) {
  const h = Math.floor(minutos / 60)
  const m = Math.round(minutos % 60)
  return `${h}h${m.toString().padStart(2, '0')}`
}

/**
 * Formata minutos (possivelmente > 1440) para "HH:MM" legível
 */
export function formatarHorario(minutos) {
  let min = minutos % 1440
  if (min < 0) min += 1440
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

/**
 * Filtra dias válidos (que tenham horário de dormir E acordar preenchidos)
 */
export function diasValidos(dias) {
  return dias.filter(d => d.horarioDormir && d.horarioAcordar)
}

/**
 * Calcula a regularidade semanal do sono
 * Retorna: { pontuacao, classificacao, feedback, variacaoMedia }
 */
export function calcularRegularidade(dias) {
  const validos = diasValidos(dias)
  if (validos.length < 2) {
    return { pontuacao: 100, classificacao: 'muito regular', feedback: 'Seu sono teve boa regularidade esta semana.', variacaoMedia: 0 }
  }

  // Normalizar horários de dormir
  const dormirNorm = validos.map(d => normalizarHorarioDormir(paraMinutos(d.horarioDormir)))
  // Normalizar horários de acordar (se < 720 e o dormir normalizado é > 720, soma 1440)
  const acordarNorm = validos.map((d, i) => {
    const acordar = paraMinutos(d.horarioAcordar)
    // Se acordar é menor que dormir normalizado, ajustar
    if (acordar <= dormirNorm[i] - 1440) return acordar + 1440
    if (acordar <= dormirNorm[i]) return acordar + 1440
    return acordar
  })

  // Média dos horários
  const mediaDormir = dormirNorm.reduce((a, b) => a + b, 0) / dormirNorm.length
  const mediaAcordar = acordarNorm.reduce((a, b) => a + b, 0) / acordarNorm.length

  // Desvio absoluto médio
  const desviosDormir = dormirNorm.map(d => Math.abs(d - mediaDormir))
  const desviosAcordar = acordarNorm.map(a => Math.abs(a - mediaAcordar))

  const mediaDesvioDormir = desviosDormir.reduce((a, b) => a + b, 0) / desviosDormir.length
  const mediaDesvioAcordar = desviosAcordar.reduce((a, b) => a + b, 0) / desviosAcordar.length

  const variacaoMedia = (mediaDesvioDormir + mediaDesvioAcordar) / 2

  // Pontuação
  let pontuacao
  if (variacaoMedia <= 30) pontuacao = 100
  else if (variacaoMedia <= 60) pontuacao = 80
  else if (variacaoMedia <= 90) pontuacao = 60
  else if (variacaoMedia <= 120) pontuacao = 40
  else pontuacao = 20

  // Classificação
  let classificacao
  if (pontuacao >= 90) classificacao = 'muito regular'
  else if (pontuacao >= 70) classificacao = 'regular'
  else if (pontuacao >= 40) classificacao = 'irregular'
  else classificacao = 'muito irregular'

  // Feedback
  const feedback = pontuacao >= 70
    ? 'Seu sono teve boa regularidade esta semana.'
    : 'Seu horário de sono variou bastante durante a semana, o que pode dificultar a manutenção de um ritmo circadiano estável.'

  return { pontuacao, classificacao, feedback, variacaoMedia }
}

/**
 * Calcula o score diário (0-100) de um dia, dado o resultado de regularidade semanal
 * Retorna: { score, classificacao, componentes: { A, B, C, D, E } }
 */
export function calcularScoreDiario(dia, regularidadeSemanal) {
  const duracao = calcularDuracao(dia.horarioDormir, dia.horarioAcordar)
  if (duracao === null) return null

  const duracaoHoras = duracao / 60

  // A) Duração — até 30 pontos
  let A
  if (duracaoHoras >= 7 && duracaoHoras <= 9.5) A = 30
  else if (duracaoHoras >= 6 && duracaoHoras < 7) A = 20
  else if (duracaoHoras >= 5 && duracaoHoras < 6) A = 10
  else if (duracaoHoras < 5) A = 5
  else A = 20 // acima de 9h30

  // B) Qualidade subjetiva — até 25 pontos
  const B = (dia.qualidade || 0) * 5

  // C) Despertares — até 20 pontos
  let C
  if (!dia.acordouNoite) {
    C = 20
  } else {
    const desp = dia.despertares || 0
    if (desp === 0) C = 20
    else if (desp === 1) C = 15
    else if (desp === 2) C = 10
    else C = 5
  }

  // D) Regularidade — até 15 pontos (usa classificação semanal)
  let D
  switch (regularidadeSemanal.classificacao) {
    case 'muito regular': D = 15; break
    case 'regular': D = 12; break
    case 'irregular': D = 7; break
    case 'muito irregular': D = 3; break
    default: D = 7
  }

  // E) Cafeína e plantão — até 10 pontos
  let E
  const cafeinaMin = dia.usouCafeina ? paraMinutos(dia.horarioCafeina) : null
  const cafeinaTardia = cafeinaMin !== null && cafeinaMin >= 960 // >= 16:00
  const plantao = dia.plantao || false

  if (cafeinaTardia && plantao) E = 2
  else if (plantao && !cafeinaTardia) E = 5
  else if (cafeinaTardia && !plantao) E = 5
  else if (dia.usouCafeina && !cafeinaTardia) E = 8
  else E = 10

  const score = A + B + C + D + E

  let classificacao
  if (score >= 85) classificacao = 'excelente'
  else if (score >= 70) classificacao = 'boa'
  else if (score >= 50) classificacao = 'moderada'
  else classificacao = 'ruim'

  return { score, classificacao, componentes: { A, B, C, D, E } }
}

/**
 * Calcula o score semanal (média dos scores diários)
 */
export function calcularScoreSemanal(dias, regularidade) {
  const validos = diasValidos(dias)
  if (validos.length === 0) return null

  const scores = validos
    .map(d => calcularScoreDiario(d, regularidade))
    .filter(s => s !== null)

  if (scores.length === 0) return null

  const media = scores.reduce((a, b) => a + b.score, 0) / scores.length

  let classificacao
  if (media >= 85) classificacao = 'excelente'
  else if (media >= 70) classificacao = 'boa'
  else if (media >= 50) classificacao = 'moderada'
  else classificacao = 'ruim'

  return { media: Math.round(media), classificacao, scoresDiarios: scores }
}

/**
 * Identifica o principal fator negativo da semana
 * Calcula a "perda de pontos" por categoria e aponta a maior
 */
export function identificarFatorNegativo(dias, regularidade) {
  const validos = diasValidos(dias)
  if (validos.length === 0) return null

  const scores = validos.map(d => calcularScoreDiario(d, regularidade)).filter(s => s !== null)

  // Perda por categoria = máximo possível - obtido, somado na semana
  const perdaA = scores.reduce((acc, s) => acc + (30 - s.componentes.A), 0)
  const perdaB = scores.reduce((acc, s) => acc + (25 - s.componentes.B), 0)
  const perdaC = scores.reduce((acc, s) => acc + (20 - s.componentes.C), 0)
  const perdaD = scores.reduce((acc, s) => acc + (15 - s.componentes.D), 0)
  const perdaE = scores.reduce((acc, s) => acc + (10 - s.componentes.E), 0)

  const fatores = [
    { nome: 'poucas horas de sono', perda: perdaA },
    { nome: 'baixa qualidade subjetiva', perda: perdaB },
    { nome: 'muitos despertares noturnos', perda: perdaC },
    { nome: 'irregularidade nos horários', perda: perdaD },
    { nome: 'cafeína tardia ou plantões', perda: perdaE },
  ]

  fatores.sort((a, b) => b.perda - a.perda)
  return fatores[0].perda > 0 ? fatores[0].nome : null
}

/**
 * Calcula a duração média de sono em minutos
 */
export function calcularMediaDuracao(dias) {
  const validos = diasValidos(dias)
  if (validos.length === 0) return 0
  const duracoes = validos.map(d => calcularDuracao(d.horarioDormir, d.horarioAcordar)).filter(d => d !== null)
  return duracoes.reduce((a, b) => a + b, 0) / duracoes.length
}

/**
 * Gera recomendações condicionais baseadas nos resultados
 */
export function gerarRecomendacoes(dias, regularidade) {
  const recomendacoes = []
  const validos = diasValidos(dias)

  // Duração média baixa
  const mediaDuracao = calcularMediaDuracao(dias)
  if (mediaDuracao < 420) { // < 7h
    recomendacoes.push('Tente aumentar gradualmente o tempo total de sono, buscando uma rotina mais próxima de 7 a 9 horas por noite.')
  }

  // Regularidade ruim
  if (regularidade.classificacao === 'irregular' || regularidade.classificacao === 'muito irregular') {
    recomendacoes.push('Tente dormir e acordar em horários mais parecidos todos os dias, inclusive nos finais de semana.')
  }

  // Cafeína após 16h
  const houveCafeinaTardia = validos.some(d => {
    if (!d.usouCafeina || !d.horarioCafeina) return false
    return paraMinutos(d.horarioCafeina) >= 960
  })
  if (houveCafeinaTardia) {
    recomendacoes.push('Evite cafeína no fim da tarde ou à noite, pois isso pode dificultar o início do sono.')
  }

  // Muitos despertares
  const houveDespertares = validos.some(d => d.acordouNoite && (d.despertares || 0) >= 2)
  if (houveDespertares) {
    recomendacoes.push('Observe fatores como luz, ruído, temperatura do quarto, ansiedade, alimentação e uso de telas antes de dormir.')
  }

  // Plantão
  const houvePlantao = validos.some(d => d.plantao)
  if (houvePlantao) {
    recomendacoes.push('Em semanas com plantão, tente proteger períodos de recuperação e manter alguma consistência nos horários quando possível.')
  }

  return recomendacoes
}

/**
 * Gera o resumo textual automático
 */
export function gerarResumo(dias, regularidade, scoreSemanal, fatorNegativo) {
  const mediaDuracao = calcularMediaDuracao(dias)
  const duracaoFormatada = formatarDuracao(mediaDuracao)

  let texto = `Esta semana, você dormiu em média ${duracaoFormatada} por noite.`
  texto += ` Seu score médio foi de ${scoreSemanal.media}/100, classificado como ${scoreSemanal.classificacao} qualidade de sono.`

  if (regularidade.classificacao === 'irregular' || regularidade.classificacao === 'muito irregular') {
    texto += ' Seus horários variaram bastante, o que pode afetar seu ritmo circadiano.'
  } else {
    texto += ' Seus horários se mantiveram consistentes, favorecendo um bom ritmo circadiano.'
  }

  if (fatorNegativo) {
    texto += ` O principal ponto de atenção foi: ${fatorNegativo}.`
  }

  return texto
}

/**
 * Prepara dados para o gráfico de linha de horários (normalizado)
 */
export function prepararDadosHorarios(dias) {
  const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
  return dias.map((d, i) => {
    if (!d.horarioDormir || !d.horarioAcordar) return { dia: DIAS_SEMANA[i], dormir: null, acordar: null }
    const dormirMin = normalizarHorarioDormir(paraMinutos(d.horarioDormir))
    let acordarMin = paraMinutos(d.horarioAcordar)
    if (acordarMin < dormirMin - 1440) acordarMin += 1440
    if (acordarMin < dormirMin) acordarMin += 1440
    return { dia: DIAS_SEMANA[i], dormir: dormirMin, acordar: acordarMin }
  })
}

/**
 * Gera dados estimados de uma semana anterior com base na semana atual + modificador.
 * Modificadores: 'muito_melhor' | 'melhor' | 'igual' | 'pior' | 'muito_pior'
 */
export function gerarSemanaEstimada(diasBase, modificador) {
  const validos = diasValidos(diasBase)
  if (validos.length === 0) return diasBase

  // Fatores de ajuste por modificador
  const ajustes = {
    muito_melhor: { duracaoMin: 40, qualidade: 2, despertares: -2, cafeinaChance: -0.4 },
    melhor: { duracaoMin: 20, qualidade: 1, despertares: -1, cafeinaChance: -0.2 },
    igual: { duracaoMin: 0, qualidade: 0, despertares: 0, cafeinaChance: 0 },
    pior: { duracaoMin: -25, qualidade: -1, despertares: 1, cafeinaChance: 0.2 },
    muito_pior: { duracaoMin: -50, qualidade: -2, despertares: 2, cafeinaChance: 0.4 },
  }

  const aj = ajustes[modificador] || ajustes.igual

  return diasBase.map(d => {
    if (!d.horarioDormir || !d.horarioAcordar) return { ...d }

    // Ajustar horário de dormir (mais cedo = melhor, mais tarde = pior)
    let dormirMin = paraMinutos(d.horarioDormir)
    dormirMin -= Math.round(aj.duracaoMin / 2) // metade do ajuste vai pro dormir
    if (dormirMin < 0) dormirMin += 1440
    if (dormirMin >= 1440) dormirMin -= 1440
    const hD = Math.floor(dormirMin / 60)
    const mD = dormirMin % 60

    // Ajustar horário de acordar (mais tarde = mais sono se duracao positiva)
    let acordarMin = paraMinutos(d.horarioAcordar)
    acordarMin += Math.round(aj.duracaoMin / 2) // outra metade no acordar
    if (acordarMin < 0) acordarMin += 1440
    if (acordarMin >= 1440) acordarMin -= 1440
    const hA = Math.floor(acordarMin / 60)
    const mA = acordarMin % 60

    // Ajustar qualidade
    let qualidade = (d.qualidade || 3) + aj.qualidade
    qualidade = Math.max(1, Math.min(5, qualidade))

    // Ajustar despertares
    let despertares = (d.despertares || 0) + aj.despertares
    despertares = Math.max(0, Math.min(5, despertares))
    const acordouNoite = despertares > 0

    // Ajustar cafeína
    let usouCafeina = d.usouCafeina
    if (aj.cafeinaChance > 0 && !d.usouCafeina && Math.random() < aj.cafeinaChance) usouCafeina = true
    if (aj.cafeinaChance < 0 && d.usouCafeina && Math.random() < Math.abs(aj.cafeinaChance)) usouCafeina = false

    return {
      ...d,
      horarioDormir: `${hD.toString().padStart(2, '0')}:${mD.toString().padStart(2, '0')}`,
      horarioAcordar: `${hA.toString().padStart(2, '0')}:${mA.toString().padStart(2, '0')}`,
      qualidade,
      acordouNoite,
      despertares,
      usouCafeina,
      horarioCafeina: usouCafeina ? (d.horarioCafeina || '16:00') : '',
    }
  })
}
