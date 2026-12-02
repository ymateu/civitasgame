export type StatKey = "aprovacao" | "reputacao" | "economia" | "saude" | "educacao" | "seguranca" | "impostos" | "congresso";
export type Stats = Record<StatKey, number>;
export type Effects = Partial<Stats>;

export const STAT_INFO: { key: StatKey; label: string; color: string }[] = [
  { key: "aprovacao", label: "Aprovação", color: "var(--stat-1)" },
  { key: "reputacao", label: "Reputação", color: "var(--stat-2)" },
  { key: "economia", label: "Economia", color: "var(--stat-3)" },
  { key: "saude", label: "Saúde", color: "var(--stat-4)" },
  { key: "educacao", label: "Educação", color: "var(--stat-5)" },
  { key: "seguranca", label: "Segurança", color: "var(--stat-6)" },
  { key: "impostos", label: "Impostos", color: "var(--stat-7)" },
  { key: "congresso", label: "Apoio no Congresso", color: "var(--stat-8)" },
];

export const INITIAL_STATS: Stats = {
  aprovacao: 55, reputacao: 55, economia: 50, saude: 50, educacao: 50, seguranca: 50, impostos: 50, congresso: 50,
};

export const TERM_MONTHS = 48;

export type FollowUp = { event: string; delay: [number, number] };
export type Choice = { text: string; effects: Effects; deathChance?: number; result?: string; headline?: string; followUp?: FollowUp };
export type GameEvent = {
  id: string;
  title: string;
  description: string;
  weight: (s: Stats) => number;
  choices: Choice[];
  /** Only happens as a consequence of an earlier choice. */
  chained?: boolean;
};
export type Pending = { id: string; due: number };
export type News = { month: number; headline: string; tone: "good" | "bad" | "neutral" };

const always = () => 1;

export const EVENTS: GameEvent[] = [
  { id: "protesto", title: "Protestos nas ruas", description: "Milhares de pessoas ocupam a capital pedindo sua renúncia.", weight: (s) => (s.aprovacao < 40 ? 6 : 0),
    choices: [
      { text: "Dialogar com os líderes", effects: { aprovacao: 8, congresso: -3 } },
      { text: "Mandar a polícia dispersar", effects: { aprovacao: -10, seguranca: 5, reputacao: -8 } },
      { text: "Ignorar", effects: { aprovacao: -5 } },
    ] },
  { id: "crise_impostos", title: "Crise fiscal", description: "Os impostos altos estão sufocando empresas. Fábricas ameaçam fechar.", weight: (s) => (s.impostos > 65 ? 6 : 0),
    choices: [
      { text: "Cortar impostos", effects: { impostos: -12, economia: 6, saude: -4 } },
      { text: "Manter e subsidiar indústrias", effects: { economia: 3, impostos: 3, reputacao: -3 } },
      { text: "Culpar o governo anterior", effects: { aprovacao: -4, reputacao: -5 } },
    ] },
  { id: "greve_professores", title: "Greve de professores", description: "Professores cruzam os braços por melhores salários.", weight: (s) => (s.educacao < 45 ? 4 : 1),
    choices: [
      { text: "Conceder reajuste", effects: { educacao: 10, economia: -5, aprovacao: 4 } },
      { text: "Negociar parcialmente", effects: { educacao: 4, economia: -2 } },
      { text: "Cortar o ponto dos grevistas", effects: { educacao: -8, aprovacao: -6 } },
    ] },
  { id: "epidemia", title: "Surto de doença", description: "Uma nova doença se espalha pelas grandes cidades.", weight: (s) => (s.saude < 40 ? 5 : 1),
    choices: [
      { text: "Decretar lockdown", effects: { saude: 10, economia: -10, aprovacao: -3 } },
      { text: "Campanha de vacinação", effects: { saude: 8, economia: -4, reputacao: 4 } },
      { text: "Minimizar o problema", effects: { saude: -12, reputacao: -10 } },
    ] },
  { id: "escandalo", title: "Escândalo de corrupção", description: "Um ministro é flagrado recebendo propina.", weight: (s) => (s.reputacao < 50 ? 4 : 1),
    choices: [
      { text: "Demitir e entregar à justiça", effects: { reputacao: 10, congresso: -6 } },
      { text: "Defender o ministro", effects: { reputacao: -12, congresso: 4, aprovacao: -6 } },
      { text: "Abafar o caso", effects: { reputacao: -6, aprovacao: -3 } },
    ] },
  { id: "violencia", title: "Onda de violência", description: "Os índices de criminalidade dispararam.", weight: (s) => (s.seguranca < 40 ? 6 : 1),
    choices: [
      { text: "Contratar mais policiais", effects: { seguranca: 10, economia: -5 } },
      { text: "Investir em programas sociais", effects: { seguranca: 4, educacao: 4, economia: -4 } },
      { text: "Convocar o exército", effects: { seguranca: 8, reputacao: -8, aprovacao: -2 } },
    ] },
  { id: "recessao", title: "Recessão", description: "O PIB caiu pelo segundo trimestre seguido.", weight: (s) => (s.economia < 35 ? 6 : 0),
    choices: [
      { text: "Pacote de estímulo", effects: { economia: 10, impostos: 6 } },
      { text: "Austeridade", effects: { economia: 4, saude: -6, educacao: -6, aprovacao: -5 } },
      { text: "Pedir empréstimo internacional", effects: { economia: 7, reputacao: -4 } },
    ] },
  { id: "boom", title: "Boom das exportações", description: "O preço das commodities disparou e o país está lucrando.", weight: (s) => (s.economia > 60 ? 3 : 1),
    choices: [
      { text: "Investir em saúde", effects: { saude: 8, economia: 3 } },
      { text: "Investir em educação", effects: { educacao: 8, economia: 3 } },
      { text: "Reduzir impostos", effects: { impostos: -8, aprovacao: 5 } },
    ] },
  { id: "atentado", title: "Ameaça de atentado", description: "A inteligência detectou um plano contra sua vida durante um comício.", weight: (s) => (s.seguranca < 35 || s.aprovacao < 25 ? 4 : 0.5),
    choices: [
      { text: "Cancelar o comício", effects: { aprovacao: -4 } },
      { text: "Ir com segurança reforçada", effects: { aprovacao: 4, economia: -2 }, deathChance: 0.08 },
      { text: "Ir sem medo, no meio do povo", effects: { aprovacao: 10 }, deathChance: 0.3 },
    ] },
  { id: "enchente", title: "Enchentes devastadoras", description: "Chuvas fortes destruíram cidades inteiras.", weight: always,
    choices: [
      { text: "Visitar as áreas atingidas", effects: { aprovacao: 6, economia: -4 } },
      { text: "Liberar verba emergencial", effects: { saude: 4, economia: -6, reputacao: 4 } },
      { text: "Enviar só uma nota oficial", effects: { aprovacao: -8, reputacao: -4 } },
    ] },
  { id: "congresso_chantagem", title: "Centrão pede cargos", description: "Partidos aliados exigem ministérios em troca de apoio.", weight: (s) => (s.congresso < 45 ? 5 : 1),
    choices: [
      { text: "Ceder os cargos", effects: { congresso: 12, reputacao: -8 } },
      { text: "Recusar", effects: { congresso: -10, reputacao: 6 } },
      { text: "Oferecer emendas", effects: { congresso: 6, economia: -4 } },
    ] },
  { id: "cpi", title: "CPI contra o governo", description: "O Congresso abriu uma CPI para investigar seu governo.", weight: (s) => (s.congresso < 35 ? 6 : 0),
    choices: [
      { text: "Colaborar com a investigação", effects: { reputacao: 6, congresso: 4 } },
      { text: "Atacar a CPI na TV", effects: { aprovacao: 3, congresso: -10 } },
      { text: "Negociar nos bastidores", effects: { congresso: 8, reputacao: -8 } },
    ] },
  { id: "olimpiadas", title: "Sediar as Olimpíadas", description: "O comitê olímpico oferece ao país a chance de sediar os jogos.", weight: (s) => (s.economia > 50 ? 1.5 : 0.5),
    choices: [
      { text: "Aceitar", effects: { reputacao: 8, economia: -8, aprovacao: 5 } },
      { text: "Recusar", effects: { economia: 2 } },
    ] },
  { id: "fake_news", title: "Fake news viral", description: "Um vídeo falso seu está circulando nas redes.", weight: always,
    choices: [
      { text: "Desmentir publicamente", effects: { reputacao: 4 } },
      { text: "Processar os autores", effects: { reputacao: 2, aprovacao: -2 } },
      { text: "Criar uma fake news contra a oposição", effects: { aprovacao: 4, reputacao: -10 } },
    ] },
  { id: "hospital", title: "Hospitais lotados", description: "Pacientes esperam no chão dos corredores.", weight: (s) => (s.saude < 45 ? 5 : 0.5),
    choices: [
      { text: "Construir novos hospitais", effects: { saude: 12, economia: -8 } },
      { text: "Contratar médicos estrangeiros", effects: { saude: 7, congresso: -3 } },
      { text: "Prometer melhorias futuras", effects: { aprovacao: -5 } },
    ] },
  { id: "universidade", title: "Ranking das universidades", description: "Nenhuma universidade nacional está entre as 500 melhores.", weight: (s) => (s.educacao < 50 ? 3 : 0.5),
    choices: [
      { text: "Investir em pesquisa", effects: { educacao: 10, economia: -5 } },
      { text: "Criar bolsas no exterior", effects: { educacao: 5, economia: -3, reputacao: 3 } },
      { text: "Não fazer nada", effects: { educacao: -3 } },
    ] },
  { id: "debate", title: "Entrevista ao vivo", description: "Você foi convidado para uma entrevista no horário nobre.", weight: always,
    choices: [
      { text: "Responder com sinceridade", effects: { reputacao: 6, aprovacao: 2 } },
      { text: "Fazer promessas grandiosas", effects: { aprovacao: 6, reputacao: -4 } },
      { text: "Recusar o convite", effects: { aprovacao: -3 } },
    ] },
  { id: "privatizacao", title: "Proposta de privatização", description: "Investidores querem comprar a estatal de energia.", weight: always,
    choices: [
      { text: "Privatizar", effects: { economia: 10, aprovacao: -6, impostos: -4 } },
      { text: "Manter estatal", effects: { aprovacao: 3, economia: -3 } },
    ] },
  { id: "aumento_imposto", title: "Rombo nas contas", description: "O orçamento fechou no vermelho.", weight: (s) => (s.economia < 50 ? 3 : 1),
    choices: [
      { text: "Aumentar impostos", effects: { impostos: 12, economia: 5, aprovacao: -6 } },
      { text: "Cortar gastos públicos", effects: { saude: -5, educacao: -5, economia: 5 } },
      { text: "Imprimir dinheiro", effects: { economia: -8, aprovacao: 3 } },
    ] },
  { id: "diplomacia", title: "Cúpula internacional", description: "Líderes mundiais se reúnem e você foi convidado.", weight: always,
    choices: [
      { text: "Fechar acordos comerciais", effects: { economia: 7, reputacao: 4 } },
      { text: "Fazer um discurso polêmico", effects: { aprovacao: 4, reputacao: -6 } },
      { text: "Não comparecer", effects: { reputacao: -4 } },
    ] },
  { id: "presos", title: "Rebelião em presídio", description: "Detentos tomaram um presídio e fizeram reféns.", weight: (s) => (s.seguranca < 45 ? 4 : 0.5),
    choices: [
      { text: "Negociar", effects: { seguranca: -3, reputacao: 3 } },
      { text: "Invadir", effects: { seguranca: 6, reputacao: -5 } },
      { text: "Construir novos presídios", effects: { seguranca: 5, economia: -6 } },
    ] },
  { id: "saude_presidente", title: "Mal súbito", description: "Você sentiu fortes dores no peito durante uma reunião.", weight: () => 0.6,
    choices: [
      { text: "Ir ao hospital imediatamente", effects: { aprovacao: 2, congresso: -2 }, deathChance: 0.03 },
      { text: "Esconder e continuar trabalhando", effects: { reputacao: 2 }, deathChance: 0.25 },
    ] },
  { id: "estudantes", title: "Ocupação estudantil", description: "Estudantes ocupam escolas contra cortes no ensino.", weight: (s) => (s.educacao < 40 ? 5 : 0),
    choices: [
      { text: "Reverter os cortes", effects: { educacao: 8, economia: -4, aprovacao: 4 } },
      { text: "Mandar desocupar", effects: { aprovacao: -8, reputacao: -4 } },
    ] },
  { id: "aliado_trai", title: "Aliado rompe", description: "Seu vice anuncia que vai para a oposição.", weight: (s) => (s.aprovacao < 45 ? 3 : 0.5),
    choices: [
      { text: "Buscar novos aliados", effects: { congresso: 4, reputacao: -2 } },
      { text: "Atacar o vice publicamente", effects: { congresso: -6, aprovacao: 2 } },
    ] },
  { id: "estrada", title: "Infraestrutura precária", description: "Uma ponte importante desabou.", weight: always,
    choices: [
      { text: "Plano nacional de obras", effects: { economia: 5, impostos: 5, aprovacao: 4 } },
      { text: "Reparar só o essencial", effects: { economia: -2 } },
    ] },
  { id: "popularidade_alta", title: "Popularidade em alta", description: "Pesquisas mostram você como o líder mais querido em décadas.", weight: (s) => (s.aprovacao > 70 ? 4 : 0),
    choices: [
      { text: "Usar o capital político para reformas", effects: { congresso: 8, economia: 5, aprovacao: -4 } },
      { text: "Aproveitar e relaxar", effects: { aprovacao: 2, reputacao: -3 } },
    ] },
  { id: "imprensa", title: "Ataque da imprensa", description: "O maior jornal do país publica um editorial contra você.", weight: (s) => (s.reputacao < 45 ? 4 : 1),
    choices: [
      { text: "Responder com dados", effects: { reputacao: 5 } },
      { text: "Cortar verbas de publicidade do jornal", effects: { reputacao: -6, aprovacao: 2 } },
    ] },
  { id: "desemprego", title: "Desemprego recorde", description: "Uma em cada sete pessoas está sem trabalho.", weight: (s) => (s.economia < 40 ? 5 : 0),
    choices: [
      { text: "Frentes de trabalho", effects: { economia: 6, impostos: 4, aprovacao: 5 } },
      { text: "Auxílio emergencial", effects: { aprovacao: 8, economia: -4 } },
      { text: "Esperar o mercado reagir", effects: { aprovacao: -6 } },
    ] },
  { id: "sonegacao", title: "Grandes sonegadores", description: "Uma lista revela bilionários que não pagam impostos.", weight: (s) => (s.impostos < 40 ? 3 : 1),
    choices: [
      { text: "Cobrar todos", effects: { economia: 6, aprovacao: 6, congresso: -5 } },
      { text: "Oferecer anistia", effects: { economia: 3, reputacao: -6 } },
    ] },
  { id: "meio_ambiente", title: "Queimadas na floresta", description: "Imagens de satélite mostram queimadas recordes.", weight: always,
    choices: [
      { text: "Reforçar fiscalização", effects: { reputacao: 8, economia: -3 } },
      { text: "Liberar o agronegócio", effects: { economia: 6, reputacao: -10 } },
    ] },
  { id: "golpe", title: "Rumores de golpe", description: "Generais insatisfeitos se reúnem em segredo.", weight: (s) => (s.aprovacao < 25 && s.seguranca < 40 ? 5 : 0),
    choices: [
      { text: "Trocar o comando militar", effects: { seguranca: 4, congresso: -4 }, deathChance: 0.1 },
      { text: "Pedir apoio popular", effects: { aprovacao: 6 } },
    ] },
  { id: "tecnologia", title: "Startup bilionária", description: "Uma startup nacional virou unicórnio e quer apoio do governo.", weight: (s) => (s.educacao > 55 ? 2 : 0.6),
    choices: [
      { text: "Criar polo tecnológico", effects: { economia: 7, educacao: 3, impostos: 2 } },
      { text: "Dar isenção fiscal", effects: { economia: 5, impostos: -3, reputacao: -2 } },
    ] },
  { id: "carnaval", title: "Festa nacional", description: "A maior festa do país está chegando.", weight: always,
    choices: [
      { text: "Patrocinar a festa", effects: { aprovacao: 6, economia: -3 } },
      { text: "Cortar verbas da festa", effects: { aprovacao: -4, economia: 2 } },
    ] },
  // ---- Consequências encadeadas: o primeiro evento agenda o segundo ----
  { id: "propina_oferta", title: "Mala de dinheiro", description: "Um empresário oferece uma 'doação' generosa em troca de um contrato público.", weight: always,
    choices: [
      { text: "Aceitar discretamente", effects: { economia: 3, congresso: 4 }, headline: "Governo fecha contrato milionário com empreiteira", followUp: { event: "propina_escandalo", delay: [3, 7] } },
      { text: "Recusar e denunciar", effects: { reputacao: 10, congresso: -4 }, headline: "Presidente denuncia tentativa de suborno" },
    ] },
  { id: "propina_escandalo", chained: true, title: "A mala apareceu", description: "Um jornal publicou fotos daquela 'doação' que você aceitou meses atrás.", weight: always,
    choices: [
      { text: "Negar tudo", effects: { reputacao: -15, aprovacao: -10 }, headline: "Presidente nega propina, mas fotos circulam" },
      { text: "Pedir desculpas e devolver", effects: { reputacao: -6, aprovacao: -5, economia: -3 }, headline: "Presidente admite erro e devolve dinheiro" },
      { text: "Culpar um assessor", effects: { reputacao: -10, congresso: -5 }, headline: "Assessor é demitido em escândalo de propina" },
    ] },
  { id: "ponte_licitacao", title: "Licitação da grande ponte", description: "Duas empresas disputam a obra: uma barata e suspeita, outra cara e confiável.", weight: always,
    choices: [
      { text: "Escolher a barata", effects: { economia: 5 }, headline: "Obra da ponte começa com economia recorde", followUp: { event: "ponte_desaba", delay: [4, 9] } },
      { text: "Escolher a confiável", effects: { economia: -4, reputacao: 3 }, headline: "Ponte será construída por empresa renomada", followUp: { event: "ponte_inaugura", delay: [5, 10] } },
    ] },
  { id: "ponte_desaba", chained: true, title: "A ponte desabou!", description: "A ponte construída pela empresa barata caiu. Há feridos.", weight: always,
    choices: [
      { text: "Prender os responsáveis", effects: { reputacao: 3, aprovacao: -6, seguranca: 2 }, headline: "Donos da construtora são presos após tragédia" },
      { text: "Reconstruir com urgência", effects: { economia: -8, aprovacao: -3 }, headline: "Governo gasta bilhões para refazer ponte" },
    ] },
  { id: "ponte_inaugura", chained: true, title: "Inauguração da ponte", description: "A nova ponte ficou pronta e é um sucesso.", weight: always,
    choices: [
      { text: "Fazer uma grande festa", effects: { aprovacao: 8, economia: -2 }, headline: "Multidão celebra inauguração da nova ponte" },
      { text: "Inaugurar sem alarde", effects: { reputacao: 5, economia: 3 }, headline: "Ponte é entregue no prazo e sem festa" },
    ] },
  { id: "vacina_compra", title: "Vacinas antecipadas", description: "Um laboratório oferece vacinas contra um vírus que ainda está longe do país.", weight: always,
    choices: [
      { text: "Comprar agora", effects: { economia: -5, saude: 3 }, headline: "Governo compra milhões de vacinas preventivamente", followUp: { event: "vacina_sucesso", delay: [3, 6] } },
      { text: "Esperar para ver", effects: { economia: 2 }, headline: "Governo adia compra de vacinas", followUp: { event: "surto", delay: [3, 6] } },
    ] },
  { id: "vacina_sucesso", chained: true, title: "O vírus chegou — e você estava pronto", description: "Graças às vacinas compradas antes, o país controla o surto rapidamente.", weight: always,
    choices: [
      { text: "Vacinar todo mundo", effects: { saude: 12, aprovacao: 8, reputacao: 5 }, headline: "País vira exemplo mundial no combate ao vírus" },
    ] },
  { id: "surto", chained: true, title: "Surto descontrolado", description: "O vírus chegou e o país não tem vacinas. Hospitais lotam.", weight: always,
    choices: [
      { text: "Comprar vacinas a preço de ouro", effects: { economia: -12, saude: 4, aprovacao: -4 }, headline: "Vacinas chegam tarde e caríssimas" },
      { text: "Decretar lockdown", effects: { saude: 6, economia: -8, aprovacao: -8 }, headline: "País fecha tudo para conter surto" },
    ] },
  { id: "aliado_suspeito", title: "Ministro investigado", description: "Seu ministro mais leal está sendo investigado pela Polícia Federal.", weight: always,
    choices: [
      { text: "Protegê-lo", effects: { congresso: 5, reputacao: -4 }, headline: "Presidente mantém ministro investigado", followUp: { event: "aliado_delacao", delay: [3, 8] } },
      { text: "Demiti-lo", effects: { reputacao: 6, congresso: -5 }, headline: "Ministro investigado deixa o governo" },
    ] },
  { id: "aliado_delacao", chained: true, title: "Delação premiada", description: "O ministro que você protegeu fez delação e citou seu nome.", weight: always,
    choices: [
      { text: "Atacar a delação na TV", effects: { reputacao: -10, aprovacao: -6 }, headline: "Presidente chama delator de mentiroso" },
      { text: "Colaborar com a Justiça", effects: { reputacao: -3, congresso: -8 }, headline: "Presidente se coloca à disposição da Justiça" },
    ] },
  { id: "acordo_comercial", title: "Acordo comercial", description: "Uma potência estrangeira propõe um grande acordo de comércio.", weight: always,
    choices: [
      { text: "Assinar", effects: { economia: 3, congresso: -2 }, headline: "País assina acordo histórico de comércio", followUp: { event: "acordo_frutos", delay: [4, 8] } },
      { text: "Recusar", effects: { aprovacao: 2 }, headline: "Governo rejeita acordo comercial" },
    ] },
  { id: "acordo_frutos", chained: true, title: "Frutos do acordo", description: "As exportações cresceram graças ao acordo, mas a indústria local reclama.", weight: always,
    choices: [
      { text: "Ajudar a indústria local", effects: { economia: 6, impostos: 3 }, headline: "Exportações batem recorde e indústria recebe ajuda" },
      { text: "Deixar o mercado agir", effects: { economia: 10, aprovacao: -4 }, headline: "Economia cresce, mas fábricas fecham" },
    ] },
];

export type Law = { id: string; title: string; description: string; effects: Effects };

export const LAWS: Law[] = [
  { id: "sus", title: "Saúde Para Todos", description: "Amplia o atendimento público gratuito.", effects: { saude: 12, impostos: 5 } },
  { id: "escola", title: "Escola Integral", description: "Ensino em tempo integral em todas as escolas públicas.", effects: { educacao: 12, impostos: 4 } },
  { id: "reforma_trib", title: "Reforma Tributária", description: "Simplifica e reduz impostos.", effects: { impostos: -12, economia: 6 } },
  { id: "policia", title: "Polícia Comunitária", description: "Mais policiais nos bairros.", effects: { seguranca: 12, economia: -3 } },
  { id: "transparencia", title: "Lei da Transparência", description: "Todos os gastos públicos ficam abertos.", effects: { reputacao: 12, congresso: -4 } },
  { id: "emprego", title: "Primeiro Emprego", description: "Incentivo para contratar jovens.", effects: { economia: 8, aprovacao: 5 } },
  { id: "renda", title: "Renda Básica", description: "Pagamento mensal para famílias pobres.", effects: { aprovacao: 12, economia: -4, impostos: 4 } },
  { id: "salario", title: "Aumento do Salário Mínimo", description: "Valoriza o trabalhador.", effects: { aprovacao: 10, economia: -3 } },
  { id: "ficha", title: "Ficha Limpa 2.0", description: "Endurece regras contra políticos corruptos.", effects: { reputacao: 10, congresso: -6, aprovacao: 4 } },
  { id: "infra", title: "Plano de Infraestrutura", description: "Investimento em estradas, portos e ferrovias.", effects: { economia: 10, impostos: 3 } },
];

export function clamp(n: number) { return Math.max(0, Math.min(100, n)); }

export function applyEffects(s: Stats, e: Effects): Stats {
  const next = { ...s };
  for (const k of Object.keys(e) as StatKey[]) next[k] = clamp(next[k] + (e[k] ?? 0));
  return next;
}

/** What really moved between two snapshots (clamping can shrink a nominal effect). */
export function diffStats(before: Stats, after: Stats): Effects {
  const out: Effects = {};
  for (const k of Object.keys(after) as StatKey[]) {
    const d = after[k] - before[k];
    if (d !== 0) out[k] = d;
  }
  return out;
}

/** A consequence that is due wins; otherwise a weighted random event. Returns the remaining queue. */
export function nextEvent(s: Stats, recent: string[], pending: Pending[], month: number): { event: GameEvent; pending: Pending[] } {
  const due = pending.find((p) => p.due <= month);
  const ev = due && EVENTS.find((e) => e.id === due.id);
  if (due && ev) return { event: ev, pending: pending.filter((p) => p !== due) };
  return { event: pickEvent(s, recent), pending };
}

export function scheduleFollowUp(pending: Pending[], f: FollowUp | undefined, month: number, rand = Math.random()): Pending[] {
  if (!f) return pending;
  const [a, b] = f.delay;
  return [...pending, { id: f.event, due: month + a + Math.floor(rand * (b - a + 1)) }];
}

export function headlineFor(ev: GameEvent, c: Choice): string {
  return c.headline ?? `${ev.title}: governo decide "${c.text.toLowerCase()}"`;
}

export function toneOf(effects: Effects): News["tone"] {
  let sum = 0;
  for (const [k, v] of Object.entries(effects)) sum += k === "impostos" ? -(v ?? 0) : (v ?? 0);
  return sum > 2 ? "good" : sum < -2 ? "bad" : "neutral";
}

export function pickEvent(s: Stats, recent: string[]): GameEvent {
  const pool = EVENTS.map((ev) => ({ ev, w: ev.chained || recent.includes(ev.id) ? 0 : ev.weight(s) })).filter((p) => p.w > 0);
  const total = pool.reduce((a, p) => a + p.w, 0);
  let r = Math.random() * total;
  for (const p of pool) { r -= p.w; if (r <= 0) return p.ev; }
  return pool[0]?.ev ?? EVENTS[0]!;
}

/** Chance (0-1) a law passes: driven by congress support and approval. */
export function lawPassChance(s: Stats) {
  return Math.max(0.1, Math.min(0.95, (s.congresso * 0.6 + s.aprovacao * 0.4) / 100 + 0.1));
}

export type EndingId = "impeachment" | "morte" | "lenda" | "reeleito" | "cumprido";
export const ENDINGS: Record<EndingId, { title: string; description: string; good: boolean }> = {
  impeachment: { title: "Impeachment!", description: "O Congresso votou pelo seu afastamento. Seu mandato terminou em desgraça.", good: false },
  morte: { title: "Fim trágico", description: "Você não sobreviveu. O país está de luto e o vice assume o governo.", good: false },
  lenda: { title: "Lenda nacional", description: "Você terminou o mandato aclamado pelo povo. Seu nome vai para os livros de história.", good: true },
  reeleito: { title: "Reeleito!", description: "O povo confiou em você mais uma vez. Mais 4 anos de governo pela frente.", good: true },
  cumprido: { title: "Derrotado nas urnas", description: "Você completou os 4 anos, mas perdeu a reeleição e entregou a faixa ao adversário.", good: false },
};

export function checkEnding(s: Stats, _month: number): EndingId | null {
  if (s.aprovacao <= 5 || s.congresso <= 5 || (s.aprovacao < 15 && s.reputacao < 15)) return "impeachment";
  return null;
}

export type Campaign = { id: string; title: string; description: string; bonus: number; risk?: number };
export const CAMPAIGNS: Campaign[] = [
  { id: "limpa", title: "Campanha limpa", description: "Foque nas suas realizações. Vale mais se sua reputação for alta.", bonus: 0 },
  { id: "populista", title: "Promessas populistas", description: "Prometa tudo a todos. +5 pontos nas urnas.", bonus: 5 },
  { id: "suja", title: "Atacar o adversário", description: "+10 pontos, mas 35% de chance do tiro sair pela culatra (-15).", bonus: 10, risk: 0.35 },
];

/** Vote share (0-100) in the reelection; `rand` adds ±8 points of luck. */
export function electionVotes(s: Stats, c: Campaign, rand = Math.random(), riskRoll = Math.random()): number {
  let v = s.aprovacao * 0.55 + s.reputacao * 0.2 + s.economia * 0.25;
  if (c.id === "limpa") v += (s.reputacao - 50) * 0.2;
  v += c.risk !== undefined && riskRoll < c.risk ? -15 : c.bonus;
  v += (rand - 0.5) * 16;
  return Math.round(clamp(v));
}

export function electionEnding(s: Stats, votes: number): EndingId {
  if (votes < 50) return "cumprido";
  const avg = (s.aprovacao + s.reputacao + s.economia + s.saude + s.educacao + s.seguranca + (100 - s.impostos)) / 7;
  return avg >= 60 ? "lenda" : "reeleito";
}
