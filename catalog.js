// ============================================================================
// ENEM 2027 — PERFORMANCE & TRACKING
// catalog.js — Catálogo Oficial de Disciplinas, Áreas, Provas INEP,
//              Tópicos de Diagnóstico, Conquistas e Mensagens Diárias Verificadas
// ============================================================================

window.ENEM_CATALOG = (() => {
  // 1. ÁREAS DO CONHECIMENTO DO ENEM E METAS PADRÃO
  const AREAS = {
    linguagens: {
      id: 'linguagens',
      nome: 'Linguagens, Códigos e suas Tecnologias',
      sigla: 'Linguagens',
      cor: '#FACC15',
      questoesMax: 45,
      metaPadrao: 40,
      diaProva: 1
    },
    humanas: {
      id: 'humanas',
      nome: 'Ciências Humanas e suas Tecnologias',
      sigla: 'Ciências Humanas',
      cor: '#FB923C',
      questoesMax: 45,
      metaPadrao: 40,
      diaProva: 1
    },
    natureza: {
      id: 'natureza',
      nome: 'Ciências da Natureza e suas Tecnologias',
      sigla: 'Ciências da Natureza',
      cor: '#22C55E',
      questoesMax: 45,
      metaPadrao: 35,
      diaProva: 2
    },
    matematica: {
      id: 'matematica',
      nome: 'Matemática e suas Tecnologias',
      sigla: 'Matemática',
      cor: '#8B5CF6',
      questoesMax: 45,
      metaPadrao: 35,
      diaProva: 2
    },
    redacao: {
      id: 'redacao',
      nome: 'Redação Dissertativo-Argumentativa',
      sigla: 'Redação',
      cor: '#FBBF77',
      notaMax: 1000,
      metaPadrao: 960,
      diaProva: 1
    }
  };

  // 2. COLOR CODE FIXO DAS DISCIPLINAS (Conforme Especificação)
  const DISCIPLINAS = [
    { id: 'matematica', nome: 'Matemática', area: 'matematica', cor: '#8B5CF6' },
    { id: 'fisica', nome: 'Física', area: 'natureza', cor: '#EC4899' },
    { id: 'quimica', nome: 'Química', area: 'natureza', cor: '#A78BFA' },
    { id: 'biologia', nome: 'Biologia', area: 'natureza', cor: '#22C55E' },
    { id: 'portugues', nome: 'Linguagens / Português', area: 'linguagens', cor: '#FACC15' },
    { id: 'estrangeira', nome: 'Inglês e Espanhol', area: 'linguagens', cor: '#FACC15' },
    { id: 'filosofia', nome: 'Filosofia', area: 'humanas', cor: '#F59E0B' },
    { id: 'sociologia', nome: 'Sociologia', area: 'humanas', cor: '#F59E0B' },
    { id: 'historia', nome: 'História', area: 'humanas', cor: '#FB923C' },
    { id: 'geografia', nome: 'Geografia', area: 'humanas', cor: '#FB923C' },
    { id: 'redacao', nome: 'Redação', area: 'redacao', cor: '#FBBF77' }
  ];

  // 3. TAXONOMIA DE CONTEÚDOS DO ENEM (Para categorização de erros, sessões e diagnóstico)
  const CONTEUDOS_POR_DISCIPLINA = {
    matematica: [
      'Razão, Proporção e Regra de Três',
      'Porcentagem e Matemática Financeira',
      'Estatística (Média, Mediana, Moda e Desvio)',
      'Probabilidade e Análise Combinatória',
      'Funções (Afim, Quadrática, Exponencial e Logarítmica)',
      'Geometria Plana (Áreas, Triângulos e Semelhança)',
      'Geometria Espacial (Prismas, Cilindros, Cones e Esferas)',
      'Trigonometria no Triângulo e Ciclo',
      'Progressões (PA e PG)',
      'Sistemas Lineares e Matrizes',
      'Geometria Analítica',
      'Interpretação de Gráficos e Tabelas'
    ],
    fisica: [
      'Cinemática (MRU, MRUV e Lançamentos)',
      'Dinâmica e Leis de Newton',
      'Trabalho, Potência e Energia Mecânica',
      'Impulso, Quantidade de Movimento e Colisões',
      'Hidrostática (Pressão, Empuxo e Densidade)',
      'Termologia e Calorimetria',
      'Termodinâmica e Máquinas Térmicas',
      'Óptica Geométrica (Reflexão, Refração e Lentes)',
      'Ondulatória e Acústica',
      'Eletrostática e Eletrodinâmica (Circuitos)',
      'Eletromagnetismo e Indução',
      'Física Moderna (Noções Básicas)'
    ],
    quimica: [
      'Estrutura Atômica e Tabela Periódica',
      'Ligações Químicas e Geometria Molecular',
      'Forças Intermoleculares e Solubilidade',
      'Funções Inorgânicas (Ácidos, Bases, Sais e Óxidos)',
      'Estequiometria e Cálculos Químicos',
      'Soluções e Concentração',
      'Termoquímica (Entalpia e Lei de Hess)',
      'Cinética Química e Equilíbrio Químico',
      'pH, pOH e Equilíbrio Iônico',
      'Eletroquímica (Pilhas e Eletrólise)',
      'Química Orgânica (Funções, Isomeria e Reações)',
      'Polímeros e Química Ambiental'
    ],
    biologia: [
      'Ecologia (Cadeias, Ciclos Biogeoquímicos e Impactos)',
      'Citologia e Metabolismo Energético',
      'Genética Mendeliana e Biotecnologia',
      'Evolução Biológica',
      'Fisiologia Humana',
      'Imunologia, Vacinas e Soros',
      'Microbiologia e Doenças (Vírus, Bactérias e Protozoários)',
      'Botânica e Fisiologia Vegetal',
      'Zoologia Comparada',
      'Embriologia e Histologia'
    ],
    portugues: [
      'Interpretação Textual e Inferência',
      'Gêneros Textuais e Tipologia',
      'Funções da Linguagem',
      'Variação Linguística e Norma Culta',
      'Figuras de Linguagem e Estilística',
      'Coesão, Coerência e Semântica',
      'Intertextualidade e Argumentação',
      'Modernismo Brasileiro',
      'Literatura Contemporânea e Vanguardas',
      'Artes Visuais, Corpo e Cultura Digital'
    ],
    estrangeira: [
      'Compreensão de Textos Jornalísticos (Inglês/Espanhol)',
      'Interpretação de Charges, Tirinhas e Cartuns',
      'Vocabulário Contextual e Cognatos',
      'Poemas e Canções em Língua Estrangeira',
      'Referência Pronominal e Conectivos'
    ],
    filosofia: [
      'Filosofia Antiga (Pré-socráticos, Sócrates, Platão e Aristóteles)',
      'Filosofia Medieval (Patrística e Escolástica)',
      'Filosofia Moderna (Racionalismo e Empirismo)',
      'Contratualismo (Hobbes, Locke e Rousseau)',
      'Iluminismo e Kant (Ética e Razão)',
      'Filosofia Contemporânea e Escola de Frankfurt',
      'Ética, Bioética e Filosofia Política',
      'Epistemologia e Filosofia da Ciência'
    ],
    sociologia: [
      'Clássicos da Sociologia (Durkheim, Weber e Marx)',
      'Cultura, Identidade e Indústria Cultural',
      'Estratificação e Desigualdade Social',
      'Cidadania, Democracia e Direitos Humanos',
      'Movimentos Sociais e Participação Política',
      'Mundo do Trabalho e Globalização',
      'Sociologia Brasileira (Gilberto Freyre, Sérgio Buarque, Darcy Ribeiro)',
      'Violência, Segurança Pública e Instituições'
    ],
    historia: [
      'Brasil Colônia (Economia, Sociedade e Escravidão)',
      'Brasil Império (Primeiro e Segundo Reinado)',
      'Primeira República e Era Vargas',
      'República Populista e Regime Militar (1964–1985)',
      'Redemocratização e Nova República',
      'Antiguidade Clássica (Grécia e Roma)',
      'Idade Média e Feudalismo',
      'Idade Moderna (Expansão Marítima, Absolutismo e Revoluções)',
      'Século XX (Guerras Mundiais, Guerra Fria e Descolonização)',
      'História da África e Cultura Afro-Brasileira'
    ],
    geografia: [
      'Geografia Física (Climatologia, Geomorfologia e Hidrografia)',
      'Biomas Brasileiros e Questões Ambientais',
      'Geografia Agrária e Estrutura Fundiária',
      'Urbanização e Problemas Socioespaciais',
      'Demografia e Dinâmica Populacional',
      'Industrialização e Fontes de Energia',
      'Globalização, Blocos Econômicos e Geopolítica',
      'Cartografia e Geotecnologias'
    ],
    redacao: [
      'Competência 1 — Domínio da Norma Padrão',
      'Competência 2 — Compreensão do Tema e Repertório',
      'Competência 3 — Seleção e Organização de Argumentos',
      'Competência 4 — Coesão Textual e Conectivos',
      'Competência 5 — Proposta de Intervenção Completa (5 elementos)'
    ]
  };

  // 4. TIPOS DE ATIVIDADE E MOTIVOS DE ERRO
  const TIPOS_ATIVIDADE = [
    { id: 'questoes', label: 'Resolução de questões', categoria: 'pratica' },
    { id: 'aula', label: 'Aula do cursinho', categoria: 'teoria' },
    { id: 'revisao', label: 'Revisão', categoria: 'pratica' },
    { id: 'redacao', label: 'Redação', categoria: 'pratica' },
    { id: 'simulado', label: 'Simulado', categoria: 'pratica' },
    { id: 'correcao', label: 'Correção de questões', categoria: 'pratica' },
    { id: 'complementar', label: 'Estudo complementar', categoria: 'teoria' }
  ];

  const MOTIVOS_ERRO = [
    'Falta de conhecimento',
    'Interpretação equivocada',
    'Desatenção',
    'Dificuldade de cálculo',
    'Falta de tempo',
    'Desconhecimento de estratégia'
  ];

  const EIXOS_REDACAO_PADRAO = [
    'Saúde',
    'Educação',
    'Tecnologia',
    'Meio ambiente',
    'Política e cidadania',
    'Cultura',
    'Desigualdade social',
    'Direitos humanos',
    'Trabalho',
    'Segurança',
    'Outros'
  ];

  // 5. BANCO DE PROVAS OFICIAIS DO ENEM (A partir de 2022, separadas por aplicação e dia)
  const INEP_URL = 'https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos';

  const PROVAS_OFICIAIS = [
    // 2022
    { id: 'enem-2022-reg-d1', ano: 2022, aplicacao: 'Aplicação Regular', dia: 1, nome: 'ENEM 2022 — Aplicação Regular (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2022-reg-d2', ano: 2022, aplicacao: 'Aplicação Regular', dia: 2, nome: 'ENEM 2022 — Aplicação Regular (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2022-2ap-d1', ano: 2022, aplicacao: 'Segunda Aplicação', dia: 1, nome: 'ENEM 2022 — Segunda Aplicação (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2022-2ap-d2', ano: 2022, aplicacao: 'Segunda Aplicação', dia: 2, nome: 'ENEM 2022 — Segunda Aplicação (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2022-ppl-d1', ano: 2022, aplicacao: 'ENEM PPL', dia: 1, nome: 'ENEM 2022 — PPL (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2022-ppl-d2', ano: 2022, aplicacao: 'ENEM PPL', dia: 2, nome: 'ENEM 2022 — PPL (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    // 2023
    { id: 'enem-2023-reg-d1', ano: 2023, aplicacao: 'Aplicação Regular', dia: 1, nome: 'ENEM 2023 — Aplicação Regular (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2023-reg-d2', ano: 2023, aplicacao: 'Aplicação Regular', dia: 2, nome: 'ENEM 2023 — Aplicação Regular (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2023-2ap-d1', ano: 2023, aplicacao: 'Segunda Aplicação', dia: 1, nome: 'ENEM 2023 — Segunda Aplicação (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2023-2ap-d2', ano: 2023, aplicacao: 'Segunda Aplicação', dia: 2, nome: 'ENEM 2023 — Segunda Aplicação (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2023-ppl-d1', ano: 2023, aplicacao: 'ENEM PPL', dia: 1, nome: 'ENEM 2023 — PPL (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2023-ppl-d2', ano: 2023, aplicacao: 'ENEM PPL', dia: 2, nome: 'ENEM 2023 — PPL (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    // 2024
    { id: 'enem-2024-reg-d1', ano: 2024, aplicacao: 'Aplicação Regular', dia: 1, nome: 'ENEM 2024 — Aplicação Regular (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2024-reg-d2', ano: 2024, aplicacao: 'Aplicação Regular', dia: 2, nome: 'ENEM 2024 — Aplicação Regular (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2024-2ap-d1', ano: 2024, aplicacao: 'Segunda Aplicação', dia: 1, nome: 'ENEM 2024 — Segunda Aplicação (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2024-2ap-d2', ano: 2024, aplicacao: 'Segunda Aplicação', dia: 2, nome: 'ENEM 2024 — Segunda Aplicação (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2024-ppl-d1', ano: 2024, aplicacao: 'ENEM PPL', dia: 1, nome: 'ENEM 2024 — PPL (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2024-ppl-d2', ano: 2024, aplicacao: 'ENEM PPL', dia: 2, nome: 'ENEM 2024 — PPL (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    // 2025
    { id: 'enem-2025-reg-d1', ano: 2025, aplicacao: 'Aplicação Regular', dia: 1, nome: 'ENEM 2025 — Aplicação Regular (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2025-reg-d2', ano: 2025, aplicacao: 'Aplicação Regular', dia: 2, nome: 'ENEM 2025 — Aplicação Regular (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2025-2ap-d1', ano: 2025, aplicacao: 'Segunda Aplicação', dia: 1, nome: 'ENEM 2025 — Segunda Aplicação (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2025-2ap-d2', ano: 2025, aplicacao: 'Segunda Aplicação', dia: 2, nome: 'ENEM 2025 — Segunda Aplicação (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2025-ppl-d1', ano: 2025, aplicacao: 'ENEM PPL', dia: 1, nome: 'ENEM 2025 — PPL (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2025-ppl-d2', ano: 2025, aplicacao: 'ENEM PPL', dia: 2, nome: 'ENEM 2025 — PPL (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    // 2026
    { id: 'enem-2026-reg-d1', ano: 2026, aplicacao: 'Aplicação Regular', dia: 1, nome: 'ENEM 2026 — Aplicação Regular (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2026-reg-d2', ano: 2026, aplicacao: 'Aplicação Regular', dia: 2, nome: 'ENEM 2026 — Aplicação Regular (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2026-2ap-d1', ano: 2026, aplicacao: 'Segunda Aplicação', dia: 1, nome: 'ENEM 2026 — Segunda Aplicação (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2026-2ap-d2', ano: 2026, aplicacao: 'Segunda Aplicação', dia: 2, nome: 'ENEM 2026 — Segunda Aplicação (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2026-ppl-d1', ano: 2026, aplicacao: 'ENEM PPL', dia: 1, nome: 'ENEM 2026 — PPL (Dia 1)', areas: ['linguagens', 'humanas', 'redacao'], questoes: 90, inepUrl: INEP_URL },
    { id: 'enem-2026-ppl-d2', ano: 2026, aplicacao: 'ENEM PPL', dia: 2, nome: 'ENEM 2026 — PPL (Dia 2)', areas: ['natureza', 'matematica'], questoes: 90, inepUrl: INEP_URL }
  ];

  // 6. FRASES DINÂMICAS DO CABEÇALHO
  const FRASES_CABECALHO = [
    'Sua evolução está sendo construída um dia de cada vez.',
    'Constância supera intensidade: cada questão resolvida revela um padrão.',
    'O cursinho entrega a base; a prática deliberada constrói a aprovação.',
    'Analisar os próprios erros é o caminho mais curto para subir de patamar.',
    'Disciplina silenciosa hoje, segurança absoluta no dia da prova.',
    'Foco nos 70% de prática: aprender fazendo, corrigindo e revisando.',
    'Cada simulado é um diagnóstico estratégico, não um julgamento final.'
  ];

  // 7. BANCO VERIFICADO DE MENSAGENS DO DIA
  // Regra: Versículos com referência bíblica exata; Citações intelectuais com autoria verificável,
  //        contextualização e conexão com repertório sociocultural para redação.
  const MENSAGENS_DIARIAS = [
    // --- VERSÍCULOS BÍBLICOS ---
    {
      id: 'v-01',
      categoria: 'versiculo',
      texto: 'Consagre ao Senhor tudo o que você faz, e os seus planos serão bem-sucedidos.',
      autor: 'Provérbios 16:3',
      contexto: 'Sabedoria bíblica sobre planejamento, propósito e dedicação diária antes dos resultados.',
      repertorio: 'Pode dialogar com reflexões éticas sobre senso de propósito, responsabilidade individual e projeto de vida na formação cidadã.'
    },
    {
      id: 'v-02',
      categoria: 'versiculo',
      texto: 'Seja forte e corajoso! Não se apavore nem desanime, pois o Senhor, o seu Deus, estará com você por onde você andar.',
      autor: 'Josué 1:9',
      contexto: 'Exortação à perseverança diante de grandes desafios e transições de etapa.',
      repertorio: 'Útil para refletir sobre resiliência psicológica e superação de adversidades em contextos de pressão social e acadêmica.'
    },
    {
      id: 'v-03',
      categoria: 'versiculo',
      texto: 'Porque o Senhor dá a sabedoria, e da sua boca vem o conhecimento e o entendimento.',
      autor: 'Provérbios 2:6',
      contexto: 'Distinção entre acumular informações e desenvolver discernimento verdadeiro.',
      repertorio: 'Conecta-se a debates sobre o valor do conhecimento crítico em oposição à mera memorização mecânica.'
    },
    {
      id: 'v-04',
      categoria: 'versiculo',
      texto: 'Mas aqueles que esperam no Senhor renovam as suas forças. Voam alto como águias; correm e não ficam exaustos, andam e não se fatiguam.',
      autor: 'Isaías 40:31',
      contexto: 'Mensagem sobre resistência de longo prazo e equilíbrio emocional durante jornadas extensas.',
      repertorio: 'Relaciona-se à importância da saúde mental, do descanso e do ritmo sustentável na rotina contemporânea.'
    },
    {
      id: 'v-05',
      categoria: 'versiculo',
      texto: 'Se algum de vocês tem falta de sabedoria, peça-a a Deus, que a todos dá livremente, de boa vontade; e lhe será concedida.',
      autor: 'Tiago 1:5',
      contexto: 'Reconhecimento humilde de que aprender exige busca ativa e abertura intelectual.',
      repertorio: 'Dialoga com a postura investigativa necessária à ciência, à educação e à resolução de problemas complexos.'
    },
    {
      id: 'v-06',
      categoria: 'versiculo',
      texto: 'Tudo o que você tiver de fazer, faça-o com toda a sua força.',
      autor: 'Eclesiastes 9:10',
      contexto: 'Chamado à excelência e atenção plena no momento presente.',
      repertorio: 'Pertinente a discussões sobre ética do trabalho, comprometimento e protagonismo juvenil.'
    },
    {
      id: 'v-07',
      categoria: 'versiculo',
      texto: 'Ensina-nos a contar os nossos dias para que o nosso coração alcance sabedoria.',
      autor: 'Salmos 90:12',
      contexto: 'Reflexão sobre a gestão consciente do tempo como recurso finito e precioso.',
      repertorio: 'Conecta-se a debates sociológicos sobre a aceleração do tempo na modernidade e a organização da vida produtiva.'
    },
    {
      id: 'v-08',
      categoria: 'versiculo',
      texto: 'Vocês não sabem que dentre todos os que correm no estádio, apenas um ganha o prêmio? Corram de tal modo que alcancem o prêmio.',
      autor: '1 Coríntios 9:24',
      contexto: 'Metáfora atlética sobre foco, preparo disciplinado e clareza de objetivo.',
      repertorio: 'Ilustra o papel da autodisciplina e do treinamento sistemático no desenvolvimento humano.'
    },

    // --- PENSAMENTOS DE FILÓSOFOS, INTELECTUAIS, EDUCADORES E ESCRITORES ---
    {
      id: 'i-01',
      categoria: 'intelectual',
      texto: 'Educação não transforma o mundo. Educação muda as pessoas. Pessoas transformam o mundo.',
      autor: 'Paulo Freire (Educador e Filósofo brasileiro)',
      contexto: 'Síntese da pedagogia crítica freireana, que entende o ato educativo como formação de consciência crítica e autonomia.',
      repertorio: 'Repertório de alta versatilidade para temas de Educação, Cidadania, Desigualdade Social e Democratização do Acesso.'
    },
    {
      id: 'i-02',
      categoria: 'intelectual',
      texto: 'A educação é o ponto em que decidimos se amamos o mundo o bastante para assumirmos a responsabilidade por ele.',
      autor: 'Hannah Arendt (Filósofa política, em "Entre o Passado e o Futuro")',
      contexto: 'Arendt analisa o papel da escola e da tradição como ponte entre as gerações e fundamento da responsabilidade pública.',
      repertorio: 'Excelente para redações sobre formação juvenil, crise educacional, memória histórica e responsabilidade coletiva.'
    },
    {
      id: 'i-03',
      categoria: 'intelectual',
      texto: 'O ser humano é aquilo que a educação faz dele.',
      autor: 'Immanuel Kant (Filósofo iluminista, em "Sobre a Pedagogia")',
      contexto: 'Para Kant, a disciplina e a instrução racional permitem que o indivíduo alcance a maioridade intelectual e a autonomia moral.',
      repertorio: 'Aplicável a eixos de Educação, Ética, Direitos Humanos e formação cidadã.'
    },
    {
      id: 'i-04',
      categoria: 'intelectual',
      texto: 'Nós somos aquilo que fazemos repetidamente. Excelência, então, não é um modo de agir, mas um hábito.',
      autor: 'Aristóteles (Filósofo grego, síntese da Ética a Nicômaco)',
      contexto: 'Na ética aristotélica das virtudes, o caráter e a competência resultam da prática deliberada e constante.',
      repertorio: 'Útil para discutir hábitos sociais, ética pública, saúde preventiva e construção de virtudes cívicas.'
    },
    {
      id: 'i-05',
      categoria: 'intelectual',
      texto: 'Não há saber mais ou saber menos: há saberes diferentes.',
      autor: 'Paulo Freire (em "Pedagogia do Oprimido")',
      contexto: 'Crítica à hierarquização excludente de culturas e valorização do diálogo entre conhecimento científico e popular.',
      repertorio: 'Forte repertório para temas de Cultura, Povos Tradicionais, Variação Linguística e Inclusão Social.'
    },
    {
      id: 'i-06',
      categoria: 'intelectual',
      texto: 'O espaço não é apenas um reflexo da sociedade, mas um condicionante dela.',
      autor: 'Milton Santos (Geógrafo e intelectual brasileiro)',
      contexto: 'Conceito de "espaço geográfico" como instância social ativa onde se materializam desigualdades e cidadania.',
      repertorio: 'Indispensável para redações sobre Urbanização, Meio Ambiente, Mobilidade Urbana e Desigualdade Regional.'
    },
    {
      id: 'i-07',
      categoria: 'intelectual',
      texto: 'Vivemos tempos líquidos. Nada foi feito para durar.',
      autor: 'Zygmunt Bauman (Sociólogo polonês, conceito de Modernidade Líquida)',
      contexto: 'Bauman descreve a fragilidade dos laços sociais, instituições e compromissos na sociedade contemporânea.',
      repertorio: 'Coringa produtivo para Tecnologia, Redes Sociais, Saúde Mental, Consumo e Relações de Trabalho.'
    },
    {
      id: 'i-08',
      categoria: 'intelectual',
      texto: 'A leitura do mundo precede a leitura da palavra.',
      autor: 'Paulo Freire (em "A Importância do Ato de Ler")',
      contexto: 'Destaca que compreender criticamente a realidade social dá sentido real ao domínio da linguagem escrita.',
      repertorio: 'Excelente para temas ligados ao incentivo à leitura, alfabetização midiática e combate à desinformação.'
    },
    {
      id: 'i-09',
      categoria: 'intelectual',
      texto: 'O futuro não é um lugar para onde estamos indo, mas um lugar que estamos criando.',
      autor: 'John Schaar (Cientista político, citado em estudos sobre futuro e cidadania)',
      contexto: 'Enfatiza a agência humana e a responsabilidade das escolhas presentes sobre os rumos coletivos.',
      repertorio: 'Aplicável a Meio Ambiente, Sustentabilidade, Ciência e Políticas Públicas de longo prazo.'
    },
    {
      id: 'i-10',
      categoria: 'intelectual',
      texto: 'Ninguém nasce mulher: torna-se mulher.',
      autor: 'Simone de Beauvoir (Filósofa existencialista, em "O Segundo Sexo")',
      contexto: 'Análise filosófica e sociológica de como papéis sociais de gênero são historicamente construídos.',
      repertorio: 'Repertório clássico para Direitos Humanos, Igualdade de Gênero, Trabalho e Violência contra a Mulher.'
    },
    {
      id: 'i-11',
      categoria: 'intelectual',
      texto: 'A educação é a arma mais poderosa que você pode usar para mudar o mundo.',
      autor: 'Nelson Mandela (Líder sul-africano e Prêmio Nobel da Paz)',
      contexto: 'Proferida no contexto da reconstrução democrática da África do Sul pós-apartheid.',
      repertorio: 'Conexão direta com Educação, Direitos Humanos, Superação do Racismo e Mobilidade Social.'
    },
    {
      id: 'i-12',
      categoria: 'intelectual',
      texto: 'A crise da educação no Brasil não é uma crise; é um projeto.',
      autor: 'Darcy Ribeiro (Antropólogo, educador e sociólogo brasileiro)',
      contexto: 'Crítica histórica de Darcy Ribeiro à negligência estrutural com a escola pública brasileira.',
      repertorio: 'Repertório incisivo para redações sobre Educação Básica, Desigualdade Social e Políticas Públicas.'
    },

    // --- REFLEXÕES MOTIVACIONAIS ORIGINAIS ---
    {
      id: 'm-01',
      categoria: 'motivacional',
      texto: 'Não confunda cansaço pontual com incapacidade. O cérebro consolida conexões difíceis exatamente nos temas em que você hoje sente mais atrito.',
      autor: 'Reflexão de Preparação ENEM 2027',
      contexto: 'Neurociência da aprendizagem aplicada ao estudo de Matemática e Ciências da Natureza.',
      repertorio: 'Lembrete prático: revisar uma questão errada vale mais do que acertar dez questões fáceis no piloto automático.'
    },
    {
      id: 'm-02',
      categoria: 'motivacional',
      texto: 'Os 70% de resolução de questões são o seu laboratório real: é ali que a teoria do cursinho se transforma em reflexo de prova.',
      autor: 'Reflexão de Preparação ENEM 2027',
      contexto: 'Alinhamento direto com a estratégia de prática ativa e análise de desempenho.',
      repertorio: 'Ao registrar cada sessão e motivo de erro, você transforma dados brutos em decisões inteligentes.'
    },
    {
      id: 'm-03',
      categoria: 'motivacional',
      texto: 'A meta de 35+ acertos em Matemática e Natureza e 40+ em Linguagens e Humanas não nasce em um único dia, mas da soma silenciosa de semanas consistentes.',
      autor: 'Reflexão de Preparação ENEM 2027',
      contexto: 'Visão de longo prazo para o terceiro ano do Ensino Médio.',
      repertorio: 'Compare o seu eu de hoje apenas com o seu registro do mês passado.'
    },
    {
      id: 'm-04',
      categoria: 'motivacional',
      texto: 'Uma redação nota 960+ é resultado de estrutura clara, repertório pertinente e correção rigorosa de cada competência.',
      autor: 'Reflexão de Preparação ENEM 2027',
      contexto: 'Foco analítico nas cinco competências avaliadas pela banca do ENEM.',
      repertorio: 'Use os apontamentos do corretor do cursinho como checklist obrigatório antes da próxima produção.'
    }
  ];

  // 8. CATÁLOGO DE CONQUISTAS AUTOMÁTICAS
  const CONQUISTAS = [
    { id: 'horas_10', titulo: 'Primeiras 10 Horas', descricao: 'Acumular 10 horas reais de estudo registradas.', categoria: 'Tempo', criterio: (s) => s.totalHoras >= 10, progresso: (s) => Math.min(100, (s.totalHoras / 10) * 100), metaTexto: '10h' },
    { id: 'horas_50', titulo: 'Ritmo Consolidado (50h)', descricao: 'Acumular 50 horas reais de estudo.', categoria: 'Tempo', criterio: (s) => s.totalHoras >= 50, progresso: (s) => Math.min(100, (s.totalHoras / 50) * 100), metaTexto: '50h' },
    { id: 'horas_100', titulo: 'Centenário de Foco (100h)', descricao: 'Alcançar 100 horas acumuladas de preparação.', categoria: 'Tempo', criterio: (s) => s.totalHoras >= 100, progresso: (s) => Math.min(100, (s.totalHoras / 100) * 100), metaTexto: '100h' },
    { id: 'horas_300', titulo: 'Maratonista ENEM (300h)', descricao: 'Alcançar 300 horas acumuladas de estudo.', categoria: 'Tempo', criterio: (s) => s.totalHoras >= 300, progresso: (s) => Math.min(100, (s.totalHoras / 300) * 100), metaTexto: '300h' },
    { id: 'questoes_100', titulo: '100 Questões Resolvidas', descricao: 'Resolver e registrar 100 questões.', categoria: 'Questões', criterio: (s) => s.totalQuestoes >= 100, progresso: (s) => Math.min(100, (s.totalQuestoes / 100) * 100), metaTexto: '100 questões' },
    { id: 'questoes_500', titulo: '500 Questões Resolvidas', descricao: 'Resolver e registrar 500 questões.', categoria: 'Questões', criterio: (s) => s.totalQuestoes >= 500, progresso: (s) => Math.min(100, (s.totalQuestoes / 500) * 100), metaTexto: '500 questões' },
    { id: 'questoes_1500', titulo: '1.500 Questões Resolvidas', descricao: 'Resolver e registrar 1.500 questões.', categoria: 'Questões', criterio: (s) => s.totalQuestoes >= 1500, progresso: (s) => Math.min(100, (s.totalQuestoes / 1500) * 100), metaTexto: '1.500 questões' },
    { id: 'simulado_1', titulo: 'Primeiro Simulado Completo', descricao: 'Concluir e registrar o primeiro simulado completo.', categoria: 'Simulados', criterio: (s) => s.simuladosCompletos >= 1, progresso: (s) => Math.min(100, (s.simuladosCompletos / 1) * 100), metaTexto: '1 simulado' },
    { id: 'simulado_5', titulo: 'Cinco Simulados Realizados', descricao: 'Realizar 5 simulados (completos ou por área).', categoria: 'Simulados', criterio: (s) => s.totalSimulados >= 5, progresso: (s) => Math.min(100, (s.totalSimulados / 5) * 100), metaTexto: '5 simulados' },
    { id: 'redacao_900', titulo: 'Primeira Redação 900+', descricao: 'Atingir 900 pontos ou mais em uma redação.', categoria: 'Redação', criterio: (s) => s.maiorRedacao >= 900, progresso: (s) => Math.min(100, (s.maiorRedacao / 900) * 100), metaTexto: '900 pts' },
    { id: 'redacao_960', titulo: 'Meta de Redação (960+)', descricao: 'Atingir ou superar 960 pontos na redação.', categoria: 'Redação', criterio: (s) => s.maiorRedacao >= 960, progresso: (s) => Math.min(100, (s.maiorRedacao / 960) * 100), metaTexto: '960 pts' },
    { id: 'revisao_10', titulo: 'Mestre da Revisão (10)', descricao: 'Concluir 10 revisões agendadas a partir do caderno de erros.', categoria: 'Revisões', criterio: (s) => s.revisoesConcluidas >= 10, progresso: (s) => Math.min(100, (s.revisoesConcluidas / 10) * 100), metaTexto: '10 revisões' },
    { id: 'semanas_4', titulo: '4 Semanas Consecutivas', descricao: 'Manter registros de estudo por 4 semanas seguidas.', categoria: 'Constância', criterio: (s) => s.semanasConsecutivas >= 4, progresso: (s) => Math.min(100, (s.semanasConsecutivas / 4) * 100), metaTexto: '4 semanas' }
  ];

  return {
    AREAS,
    DISCIPLINAS,
    CONTEUDOS_POR_DISCIPLINA,
    TIPOS_ATIVIDADE,
    MOTIVOS_ERRO,
    EIXOS_REDACAO_PADRAO,
    PROVAS_OFICIAIS,
    FRASES_CABECALHO,
    MENSAGENS_DIARIAS,
    CONQUISTAS
  };
})();
