// Catálogo Oficial ENEM 2027 — Baseado integralmente no Checklist Plataforma Assaad
// Classificação de prioridade qualitativa baseada em incidência histórica ENEM (2009-2025) e Matriz INEP.

const ENEM_CATALOG = [
  {
    "id": "mat-01",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Fundamentos da Matemática",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Sistema de Numeração Decimal",
      "Múltiplos e Divisores",
      "Operações Fundamentais",
      "MMC e MDC",
      "Números Decimais e Operações",
      "Frações",
      "Conjuntos Numéricos",
      "Potenciação",
      "Números Negativos e Operações com Inteiros",
      "Radiciação",
      "Critérios de Divisibilidade"
    ]
  },
  {
    "id": "mat-02",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Razão, Proporção e Regra de Três",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Razão",
      "Regra de Três Simples",
      "Proporção",
      "Regra de Três Composta",
      "Grandezas Diretamente e Inversamente Proporcionais",
      "Divisão Proporcional"
    ]
  },
  {
    "id": "mat-03",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Porcentagem",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Cálculo de Porcentagem",
      "Conceito de Porcentagem",
      "Porcentagem Reversa",
      "Aumentos e Reduções Sucessivas"
    ]
  },
  {
    "id": "mat-04",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Grandezas e Medidas",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Unidades de Medida e Conversões",
      "Notação Científica",
      "Escalas",
      "Vazão"
    ]
  },
  {
    "id": "mat-05",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Matemática Financeira Básica",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Lucro, Custo e Faturamento",
      "Descontos",
      "Juros Simples"
    ]
  },
  {
    "id": "mat-06",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Estatística e Análise de Dados",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Moda e Mediana",
      "Desvio Padrão e Variância",
      "Leitura e Interpretação de Tabelas",
      "Leitura e Interpretação de Gráficos",
      "Média Aritmética e Média Ponderada"
    ]
  },
  {
    "id": "mat-07",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Conjuntos",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Conjunto e Pertinência",
      "Operações com Conjuntos",
      "Diagrama de Venn",
      "Problemas com Conjuntos"
    ]
  },
  {
    "id": "mat-08",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Fundamentos da Álgebra e Equações",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Expressões Algébricas",
      "Operações com Monômios e Polinômios",
      "Produtos Notáveis",
      "Fatoração",
      "Equação do Primeiro Grau",
      "Equação do Segundo Grau",
      "Inequações do Primeiro Grau",
      "Inequações do Segundo Grau"
    ]
  },
  {
    "id": "mat-09",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Sistemas de Equações",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Sistema de Equações",
      "Métodos de Resolução de Sistemas",
      "Problemas com Sistemas"
    ]
  },
  {
    "id": "mat-10",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Função do Primeiro Grau",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Plano Cartesiano",
      "Conceito de Função",
      "Lei de Formação",
      "Gráfico da Função do Primeiro Grau",
      "Raiz ou Zero da Função",
      "Estudo do Sinal",
      "Coeficiente Angular e Coeficiente Linear"
    ]
  },
  {
    "id": "mat-11",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Sequências e Progressões",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Sequências Numéricas",
      "Sequência de Fibonacci",
      "Progressão Aritmética",
      "Progressão Geométrica",
      "Sequências Lógicas"
    ]
  },
  {
    "id": "mat-12",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Função do Segundo Grau",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Lei de Formação",
      "Gráfico da Função do Segundo Grau",
      "Coeficientes e suas Interpretações",
      "Estudo do Sinal",
      "Discriminante e Raízes",
      "Soma e Produto das Raízes",
      "Problemas de Máximos e Mínimos",
      "Vértice da Parábola",
      "Interação entre Função do Primeiro e do Segundo Grau"
    ]
  },
  {
    "id": "mat-13",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Geometria Plana",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Triângulo Retângulo e Teorema de Pitágoras",
      "Ângulos",
      "Polígonos",
      "Quadriláteros e suas Propriedades",
      "Triângulos",
      "Teorema de Tales e Semelhança de Triângulos",
      "Circunferência e Círculo",
      "Áreas de Figuras Planas",
      "Composição e Decomposição de Figuras"
    ]
  },
  {
    "id": "mat-14",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Trigonometria",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Razões Trigonométricas no Triângulo Retângulo",
      "Ângulos Notáveis",
      "Lei dos Cossenos",
      "Lei dos Senos",
      "Ciclo Trigonométrico",
      "Relações Trigonométricas Fundamentais"
    ]
  },
  {
    "id": "mat-15",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Geometria Espacial",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Esfera",
      "Sólidos de Revolução",
      "Prismas",
      "Troncos",
      "Cubo e Paralelepípedo",
      "Cilindro",
      "Pirâmide",
      "Cone",
      "Sólidos Inscritos e Circunscritos",
      "Transferência de Volumes entre Sólidos",
      "Projeção Ortogonal e Perspectivas 3D"
    ]
  },
  {
    "id": "mat-16",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Geometria Analítica",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Plano Cartesiano",
      "Distância entre Dois Pontos",
      "Ponto Médio",
      "Equação da Reta",
      "Coeficiente Angular e Linear da Reta",
      "Paralelismo e Perpendicularidade",
      "Equação da Circunferência"
    ]
  },
  {
    "id": "mat-17",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Análise Combinatória",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Princípio Fundamental da Contagem",
      "Permutação Simples",
      "Combinação",
      "Permutação com Repetição",
      "Arranjo",
      "Permutação Circular",
      "Problemas com Restrições"
    ]
  },
  {
    "id": "mat-18",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Probabilidade",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Probabilidade",
      "Probabilidade Complementar",
      "Probabilidade de Evento Simples",
      "Probabilidade Condicional",
      "Conectivos E/Ou",
      "Probabilidade com Análise Combinatória"
    ]
  },
  {
    "id": "mat-19",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Função Exponencial",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Equações e Inequações Exponenciais",
      "Crescimento e Decrescimento Exponencial",
      "Função Exponencial",
      "Aplicações"
    ]
  },
  {
    "id": "mat-20",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Função Trigonométrica",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Funções Seno, Cosseno e Tangente",
      "Gráficos das Funções Trigonométricas",
      "Equações Trigonométricas"
    ]
  },
  {
    "id": "mat-21",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Função Logarítmica",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Logaritmo",
      "Equações e Inequações Logarítmicas",
      "Propriedades Operatórias dos Logaritmos",
      "Função Logarítmica",
      "Mudança de Base"
    ]
  },
  {
    "id": "mat-22",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Matemática Financeira Avançada",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Juros Compostos",
      "Taxas Equivalentes",
      "Logaritmos Aplicados a Juros Compostos",
      "Financiamento, Capitalização e Amortização"
    ]
  },
  {
    "id": "mat-23",
    "area": "Matemática e suas Tecnologias",
    "areaKey": "matematica",
    "disciplina": "Matemática",
    "nome": "Matrizes",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "Conceito e Classificação de Matrizes",
      "Operações com Matrizes"
    ]
  },
  {
    "id": "fis-01",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Energia e suas Transformações",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Ferramental Matemático",
      "Tipos de Energia",
      "Transformações e Conservação de Energia",
      "Fontes e Matrizes Energéticas",
      "Impactos Ambientais e Contexto Energético"
    ]
  },
  {
    "id": "fis-02",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Termologia I",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Termometria",
      "Mudanças de Fase",
      "Calorimetria",
      "Dilatação Térmica",
      "Estados da Matéria e Gráficos Calor x Temperatura"
    ]
  },
  {
    "id": "fis-03",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Cinemática I",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Queda Livre e Lançamento Vertical",
      "Movimento Uniforme",
      "Análise e Interpretação de Gráficos Cinemáticos",
      "Movimento Uniformemente Variado"
    ]
  },
  {
    "id": "fis-04",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Ondulatória I",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Classificação das Ondas",
      "Equação Fundamental da Ondulatória",
      "Espectro Sonoro e Eletromagnético",
      "Fenômenos Ondulatórios"
    ]
  },
  {
    "id": "fis-05",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Dinâmica I",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Leis de Newton",
      "Força de Atrito",
      "Noções Básicas de Vetores",
      "Força Elástica",
      "Força Peso e Força Normal",
      "Tração",
      "Polias",
      "Força em Elevadores e Peso Aparente"
    ]
  },
  {
    "id": "fis-06",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Vetores",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "Conceito de Vetor e Grandezas Vetoriais vs. Escalares",
      "Vetor Resultante",
      "Decomposição de Vetores (componentes x e y)",
      "Representação Gráfica de Vetores",
      "Soma de Vetores (regra do paralelogramo, método poligonal)"
    ]
  },
  {
    "id": "fis-07",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Eletrostática",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Carga Elétrica",
      "Campo Elétrico",
      "Processos de Eletrização",
      "Lei de Coulomb",
      "Potencial Elétrico e Diferença de Potencial",
      "Trabalho da Força Elétrica"
    ]
  },
  {
    "id": "fis-08",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Eletrodinâmica I",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Corrente Elétrica",
      "Efeitos da Corrente Elétrica",
      "Carga Total e Ampère-hora",
      "Leis de Kirchhoff",
      "Circuito Elétrico Simples",
      "Segunda Lei de Ohm",
      "Primeira Lei de Ohm",
      "Circuitos Elétricos"
    ]
  },
  {
    "id": "fis-09",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Potência e Eficiência",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Potência Mecânica",
      "Potência Térmica",
      "Consumo de Energia Elétrica",
      "Rendimento e Eficiência",
      "Potência Elétrica",
      "Eficiência Energética em Contexto"
    ]
  },
  {
    "id": "fis-10",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Cinemática II",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Cinemática Vetorial",
      "Movimento Circular Uniforme",
      "Lançamento Horizontal e Oblíquo",
      "Acoplamento de Engrenagens e Polias"
    ]
  },
  {
    "id": "fis-11",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Termologia II",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Comportamento dos Gases",
      "Transformações Gasosas",
      "Equação de Clapeyron",
      "Primeira Lei da Termodinâmica",
      "Máquinas Térmicas e a Segunda Lei da Termodinâmica"
    ]
  },
  {
    "id": "fis-12",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Dinâmica II",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Decomposição de Forças",
      "Rampas e Aplicações",
      "Plano Inclinado",
      "Dinâmica do MCU"
    ]
  },
  {
    "id": "fis-13",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Dinâmica III",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Trabalho de uma Força",
      "Energia Cinética e Teorema Trabalho-Energia",
      "Energia Potencial Gravitacional",
      "Conservação da Energia Mecânica",
      "Quantidade de Movimento",
      "Impulso e Teorema do Impulso",
      "Energia Potencial Elástica",
      "Colisões"
    ]
  },
  {
    "id": "fis-14",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Estática",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Equilíbrio de um Ponto Material",
      "Alavancas",
      "Momento de uma Força",
      "Centro de Gravidade",
      "Equilíbrio de Corpo Extenso"
    ]
  },
  {
    "id": "fis-15",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Hidrostática",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Vasos Comunicantes",
      "Princípio Fundamental da Hidrostática",
      "Princípio de Pascal",
      "Teorema de Stevin",
      "Pressão Atmosférica",
      "Princípio de Arquimedes e Empuxo",
      "Hidrodinâmica"
    ]
  },
  {
    "id": "fis-16",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Eletrodinâmica II",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Força Eletromotriz e Resistência Interna",
      "Equação do Gerador",
      "Associação de Geradores",
      "Receptores",
      "Circuitos com Gerador e Receptor",
      "Capacitores"
    ]
  },
  {
    "id": "fis-17",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Magnetismo e Eletromagnetismo",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Ímãs e Campo Magnético",
      "Campo Magnético de Correntes Elétricas",
      "Força Magnética sobre Cargas em Movimento",
      "Força Magnética sobre Condutores com Corrente",
      "Indução Eletromagnética",
      "Transformadores"
    ]
  },
  {
    "id": "fis-18",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Óptica",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Espelhos Esféricos",
      "Óptica Física",
      "Refração da Luz",
      "Óptica da Visão",
      "Lentes Esféricas",
      "Princípios da Óptica Geométrica",
      "Instrumentos Ópticos",
      "Reflexão da Luz"
    ]
  },
  {
    "id": "fis-19",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Ondulatória II",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Ondas Estacionárias",
      "Cordas Vibrantes",
      "Tubos Sonoros",
      "Acústica",
      "Ressonância e Batimento",
      "Movimento Harmônico Simples (MHS)",
      "Ondas Gravitacionais"
    ]
  },
  {
    "id": "fis-20",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Gravitação",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "Modelos de Universo",
      "Lei da Gravitação Universal",
      "Leis de Kepler",
      "Velocidade Orbital e Satélites",
      "Aceleração Gravitacional",
      "Energia no Campo Gravitacional"
    ]
  },
  {
    "id": "fis-21",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Física",
    "nome": "Física Moderna",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "Relatividade Restrita",
      "Equivalência Massa-Energia",
      "Modelo Atômico e Quantização",
      "Efeito Fotoelétrico",
      "Dualidade Onda-Partícula",
      "Radioatividade",
      "Fissão e Fusão Nuclear"
    ]
  },
  {
    "id": "qui-01",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Propriedades da Matéria",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Estados Físicos da Matéria",
      "Substâncias Puras e Misturas",
      "Propriedades Gerais da Matéria",
      "Propriedades Específicas da Matéria",
      "Transformações Físicas e Químicas"
    ]
  },
  {
    "id": "qui-02",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Processos de Separação de Misturas",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Separação de Misturas Heterogêneas",
      "Métodos Especiais",
      "Separação de Misturas Homogêneas",
      "Aplicações Cotidianas"
    ]
  },
  {
    "id": "qui-03",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Atomística",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Estrutura do Átomo",
      "Modelos Atômicos",
      "Isótopos, Isóbaros e Isótonos",
      "Distribuição Eletrônica",
      "Íons",
      "Alotropia"
    ]
  },
  {
    "id": "qui-04",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Tabela Periódica e suas Propriedades",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Organização da Tabela Periódica",
      "Classificação dos Elementos",
      "Propriedades Periódicas"
    ]
  },
  {
    "id": "qui-05",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Ligações Químicas, Propriedades dos Compostos e Polaridade",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Ligação Iônica",
      "Ligação Covalente",
      "Polaridade de Ligações e Moléculas",
      "Forças Intermoleculares",
      "Ligação Metálica",
      "Propriedades dos Compostos",
      "Geometria Molecular"
    ]
  },
  {
    "id": "qui-06",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Reações Químicas",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Leis Ponderais (Lavoisier e Proust)",
      "Tipos de Reação",
      "Balanceamento de Equações",
      "Número de Oxidação (NOX)",
      "Reações de Oxirredução",
      "Previsão de Produtos"
    ]
  },
  {
    "id": "qui-07",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Química Inorgânica",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Teoria Ácido-Base de Arrhenius",
      "Bases",
      "Óxidos",
      "Sais",
      "Ácidos",
      "Teorias de Brønsted-Lowry e Lewis"
    ]
  },
  {
    "id": "qui-08",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Estequiometria",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Mol e Número de Avogadro",
      "Massa Molar",
      "Cálculo de Fórmulas",
      "Volume Molar dos Gases",
      "Relações Estequiométricas",
      "Reagente Limitante e em Excesso",
      "Rendimento de Reações",
      "Pureza de Reagentes"
    ]
  },
  {
    "id": "qui-09",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Radioatividade",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Emissões Radioativas",
      "Leis da Radioatividade",
      "Meia-vida e Decaimento",
      "Fissão e Fusão Nuclear",
      "Aplicações"
    ]
  },
  {
    "id": "qui-10",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Soluções",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Dispersões e Coloides",
      "Conceito de Solução",
      "Concentração Comum, Molaridade e Título",
      "Diluição de Soluções",
      "Classificação das Soluções",
      "Mistura de Soluções",
      "Curvas de Solubilidade"
    ]
  },
  {
    "id": "qui-11",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Química Orgânica I",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Introdução à Química Orgânica",
      "Cadeias Carbônicas",
      "Propriedades Físicas e Químicas dos Compostos Orgânicos",
      "Outras Funções",
      "Funções Orgânicas Oxigenadas",
      "Nomenclatura IUPAC",
      "Funções Orgânicas Nitrogenadas",
      "Biomoléculas"
    ]
  },
  {
    "id": "qui-12",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Termoquímica",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Reações Exotérmicas e Endotérmicas",
      "Entalpia e Variação de Entalpia",
      "Lei de Hess",
      "Gráficos de Energia",
      "Energia de Ligação e Cálculo de ΔH",
      "Entalpia de Formação e Combustão"
    ]
  },
  {
    "id": "qui-13",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Gases",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Variáveis de Estado",
      "Transformações Gasosas",
      "Equação Geral dos Gases",
      "Equação de Clapeyron",
      "Misturas Gasosas"
    ]
  },
  {
    "id": "qui-14",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Propriedades Coligativas",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Ebulioscopia",
      "Conceito Geral",
      "Tonoscopia",
      "Osmose e Pressão Osmótica",
      "Crioscopia"
    ]
  },
  {
    "id": "qui-15",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Cinética Química",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Velocidade de Reação",
      "Gráficos de Perfil de Reação",
      "Fatores que Afetam a Velocidade",
      "Catalisadores",
      "Energia de Ativação",
      "Lei da Velocidade"
    ]
  },
  {
    "id": "qui-16",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Equilíbrio Químico",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Equilíbrio Dinâmico",
      "pH e pOH",
      "Constante de Equilíbrio",
      "Princípio de Le Chatelier",
      "Solução-Tampão",
      "Equilíbrio Iônico",
      "Hidrólise de Sais",
      "Produto de Solubilidade (Kps)"
    ]
  },
  {
    "id": "qui-17",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Eletroquímica",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Eletrólise",
      "Reações de Oxirredução",
      "Potencial de Redução e FEM da Pilha",
      "Pilhas Eletroquímicas",
      "Leis de Faraday",
      "Aplicações"
    ]
  },
  {
    "id": "qui-18",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Química Orgânica II",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Isomeria Plana",
      "Reações de Combustão",
      "Isomeria Espacial",
      "Sabão e Detergente",
      "Reações Orgânicas"
    ]
  },
  {
    "id": "qui-19",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Química Ambiental",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Chuva Ácida",
      "Poluição da Água",
      "Tratamento de Água e Esgoto",
      "Efeito Estufa e Aquecimento Global",
      "Camada de Ozônio",
      "Lixo e Reciclagem Química"
    ]
  },
  {
    "id": "qui-20",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Química",
    "nome": "Polímeros",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Polímero",
      "Polímeros de Adição",
      "Polímeros de Condensação",
      "Borrachas",
      "Plásticos, Fibras e Contexto Ambiental"
    ]
  },
  {
    "id": "bio-01",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Fundamentos da Biologia",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "O que é Vida",
      "Noções de Moléculas e Nutrientes",
      "Níveis de Organização Biológica",
      "Noções de Metabolismo e Energia",
      "Introdução à Célula",
      "Método Científico"
    ]
  },
  {
    "id": "bio-02",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Citologia e Moléculas da Vida",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Água e Sais Minerais",
      "Biomoléculas Orgânicas",
      "Membrana Plasmática e Transportes Celulares",
      "Citoplasma e Organelas",
      "Organização Celular",
      "Núcleo Celular"
    ]
  },
  {
    "id": "bio-03",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Metabolismo Energético",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Metabolismo e ATP",
      "Fotossíntese",
      "Respiração Celular",
      "Quimiossíntese",
      "Fermentação"
    ]
  },
  {
    "id": "bio-04",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Biologia Molecular",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Ácidos Nucleicos (DNA e RNA)",
      "Replicação do DNA",
      "Tradução e Código Genético",
      "Mutações",
      "Transcrição",
      "Divisão Celular (Mitose e Meiose)"
    ]
  },
  {
    "id": "bio-05",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Biotecnologia",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Técnicas de Biotecnologia",
      "Terapia Gênica e Edição Genética",
      "Transgênicos e Organismos Geneticamente Modificados",
      "Bioética e Implicações Sociais",
      "Clonagem e Células-Tronco"
    ]
  },
  {
    "id": "bio-06",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Evolução, Forma e Função dos Seres Vivos",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Origem da Vida",
      "Especiação e Isolamento Reprodutivo",
      "Teorias Evolutivas",
      "Adaptação, Forma e Função",
      "Evidências da Evolução",
      "Evolução Humana",
      "Mecanismos Evolutivos"
    ]
  },
  {
    "id": "bio-07",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Ecologia",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Relações Ecológicas",
      "Cadeia e Teia Alimentar",
      "Fluxo de Energia e Pirâmides Ecológicas",
      "Dinâmica de Populações e Comunidades",
      "Biomas Brasileiros e Mundiais",
      "Ciclos Biogeoquímicos"
    ]
  },
  {
    "id": "bio-08",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Impactos e Problemas Ambientais",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Poluição",
      "Lixo, Resíduos e Saneamento",
      "Desmatamento e Perda de Biodiversidade",
      "Sustentabilidade e Desenvolvimento Sustentável",
      "Aquecimento Global e Mudanças Climáticas",
      "Camada de Ozônio e Chuva Ácida",
      "Legislação Ambiental e Unidades de Conservação"
    ]
  },
  {
    "id": "bio-09",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Genética",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceitos Fundamentais",
      "Herança Ligada ao Sexo",
      "Primeira Lei de Mendel",
      "Interação Gênica e Pleiotropia",
      "Segunda Lei de Mendel",
      "Heredogramas",
      "Alelos Múltiplos e Codominância",
      "Genética de Populações"
    ]
  },
  {
    "id": "bio-10",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Fisiologia Humana",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Histologia",
      "Sistema Nervoso",
      "Sistema Digestório",
      "Sistema Endócrino",
      "Sistema Respiratório",
      "Sistema Imunológico",
      "Sistema Circulatório",
      "Sistema Locomotor",
      "Sistema Excretor",
      "Órgãos dos Sentidos"
    ]
  },
  {
    "id": "bio-11",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Classificação dos Seres Vivos e Taxonomia",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "Fundamentos da Taxonomia",
      "Critérios de Classificação",
      "Cladogramas e Filogenias",
      "Domínios e Reinos"
    ]
  },
  {
    "id": "bio-12",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Botânica",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Fisiologia Vegetal",
      "Evolução e Classificação das Plantas",
      "Histologia Vegetal",
      "Morfologia Vegetal",
      "Reprodução Vegetal"
    ]
  },
  {
    "id": "bio-13",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Zoologia",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "Vírus",
      "Invertebrados II",
      "Evolução e Classificação dos Animais",
      "Vertebrados",
      "Invertebrados I",
      "Fisiologia Comparada"
    ]
  },
  {
    "id": "bio-14",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Saúde e Patologias",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Microbiologia",
      "Viroses",
      "Bacterioses",
      "Protozooses",
      "Verminoses",
      "Saúde Pública",
      "Micoses e Ectoparasitoses"
    ]
  },
  {
    "id": "bio-15",
    "area": "Ciências da Natureza e suas Tecnologias",
    "areaKey": "natureza",
    "disciplina": "Biologia",
    "nome": "Reprodução e Embriologia",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Tipos de Reprodução",
      "Gametogênese",
      "Sistema Reprodutor Humano",
      "Fecundação e Desenvolvimento Embrionário",
      "Anexos Embrionários",
      "Métodos Contraceptivos e ISTS"
    ]
  },
  {
    "id": "his-01",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Antiguidade",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Mesopotâmia e Egito",
      "Roma Antiga",
      "Grécia Antiga"
    ]
  },
  {
    "id": "his-02",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Idade Média",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Feudalismo",
      "Igreja Medieval e Poder Religioso",
      "Império Bizantino",
      "Civilização Islâmica",
      "Cruzadas",
      "Crise do Feudalismo e Transição para a Modernidade"
    ]
  },
  {
    "id": "his-03",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Idade Moderna",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Renascimento Cultural e Científico",
      "Iluminismo",
      "Reforma Protestante e Contrarreforma",
      "Absolutismo",
      "Mercantilismo",
      "Independência dos EUA",
      "Revolução Francesa",
      "Revoluções Liberais e Nacionalismo no Século XIX",
      "Revolução Inglesa",
      "Revolução Industrial"
    ]
  },
  {
    "id": "his-04",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Expansão Marítima",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Contexto Europeu",
      "Navegações Espanholas",
      "Povos Pré-Colombianos",
      "Tratado de Tordesilhas e Disputas Coloniais",
      "Navegações Portuguesas",
      "Chegada ao Brasil e Primeiros Contatos"
    ]
  },
  {
    "id": "his-05",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Brasil Colônia",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Período Pré-Colonial",
      "Administração Colonial",
      "Economia Açucareira",
      "Escravidão, Tráfico Negreiro e Resistência (quilombos)",
      "Invasões (francesas e holandesas)",
      "Entradas e Bandeiras",
      "Economia Mineradora e Ciclo do Ouro",
      "Sociedade Colonial",
      "Povos Indígenas",
      "União Ibérica (1580-1640)",
      "Revoltas Coloniais",
      "Reformas Pombalinas"
    ]
  },
  {
    "id": "his-06",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Brasil Império",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Contexto: Iluminismo, Revolução Francesa e Independências Americanas",
      "Período Regencial",
      "Segundo Reinado",
      "Independências na América Latina",
      "Guerra do Paraguai",
      "Transferência da Corte Portuguesa ao Brasil",
      "Independência do Brasil",
      "Movimento Abolicionista e Abolição da Escravidão",
      "Primeiro Reinado (D. Pedro I, Constituição de 1824)",
      "Proclamação da República"
    ]
  },
  {
    "id": "his-07",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "República Velha",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Estrutura Política",
      "Positivismo e a República",
      "Economia Cafeeira e Imigração",
      "Movimentos Sociais",
      "Tenentismo",
      "Cultura e Semana de Arte Moderna (1922)",
      "Ciclo da Borracha",
      "Crise da República Velha e Revolução de 1930"
    ]
  },
  {
    "id": "his-08",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Era Vargas",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Revolução de 1930 e Governo Provisório",
      "Trabalhismo, CLT e Populismo",
      "Revolução Constitucionalista de 1932",
      "Governo Constitucional (1934-1937)",
      "Industrialização e Nacionalismo Econômico",
      "Brasil na Segunda Guerra Mundial",
      "Estado Novo (1937-1945)"
    ]
  },
  {
    "id": "his-09",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Período Democrático (1945-1964)",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Redemocratização de 1945 e Governo Dutra",
      "Jânio Quadros e João Goulart",
      "Retorno e Segundo Governo Vargas (1951-1954)",
      "Governo JK, Plano de Metas e Construção de Brasília",
      "Reformas de Base e Crise Política"
    ]
  },
  {
    "id": "his-10",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Regime Militar",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Golpe de 1964 e Contexto",
      "Cultura e Resistência Artística",
      "Atos Institucionais (AI-1 ao AI-5)",
      "Crise Econômica dos Anos 80",
      "Milagre Econômico",
      "Abertura Política",
      "Repressão, Censura e Resistência"
    ]
  },
  {
    "id": "his-11",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Redemocratização e Nova República",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Diretas Já e Eleição de Tancredo Neves",
      "Constituição de 1988",
      "Governo Collor e Impeachment",
      "Plano Real e Governo FHC",
      "Governo Lula e Políticas Sociais",
      "Governos Recentes e Brasil Contemporâneo"
    ]
  },
  {
    "id": "his-12",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Imperialismo",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Revolução Industrial",
      "Imperialismo na Ásia",
      "Neocolonialismo e Partilha da África",
      "Consequências e Tensões Pré-Guerra"
    ]
  },
  {
    "id": "his-13",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Primeira Guerra Mundial",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Causas",
      "Tratado de Versalhes e Consequências",
      "O Conflito"
    ]
  },
  {
    "id": "his-14",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Período Entre-Guerras",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Revolução Russa",
      "Nazifascismo e Regimes Totalitários",
      "Crise de 1929 e New Deal",
      "Guerra Civil Espanhola"
    ]
  },
  {
    "id": "his-15",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Segunda Guerra Mundial",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Causas e Início do Conflito",
      "Principais Acontecimentos e Frentes de Batalha",
      "Holocausto",
      "Fim da Guerra e Consequências"
    ]
  },
  {
    "id": "his-16",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Guerra Fria",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Mundo Bipolar (EUA x URSS)",
      "Revolução Chinesa",
      "Corrida Armamentista e Corrida Espacial",
      "Conflitos Indiretos e Revolução Cubana",
      "Queda do Muro de Berlim e Fim da URSS"
    ]
  },
  {
    "id": "his-17",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "Globalização e Mundo Contemporâneo",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Nova Ordem Mundial",
      "Globalização",
      "Terrorismo e Conflitos Contemporâneos",
      "Direitos Humanos e Movimentos Sociais Globais"
    ]
  },
  {
    "id": "his-18",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "História",
    "nome": "África, Ásia e Oriente Médio",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Civilizações Africanas Pré-Coloniais",
      "Cultura Africana e Influência no Brasil",
      "Descolonização Afro-Asiática",
      "Conflitos no Oriente Médio",
      "Apartheid"
    ]
  },
  {
    "id": "geo-01",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Capitalismo e Sistemas Econômicos",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Modos de Produção ao Longo da História",
      "Capitalismo Comercial (Mercantilismo)",
      "Capitalismo Industrial",
      "Capitalismo Financeiro e Informacional",
      "Socialismo e Experiências Socialistas",
      "Subdesenvolvimento e Divisão Internacional do Trabalho"
    ]
  },
  {
    "id": "geo-02",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Indústria e Industrialização",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Tipos de Indústria",
      "Revolução Industrial e suas Fases",
      "Fatores Locacionais da Indústria",
      "Industrialização nos Países Desenvolvidos",
      "Industrialização Brasileira",
      "Desconcentração Industrial e Tecnopolos",
      "Industrialização nos Países Subdesenvolvidos"
    ]
  },
  {
    "id": "geo-03",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Globalização",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceito e Fases da Globalização",
      "Organismos Internacionais",
      "Blocos Econômicos",
      "Comércio Internacional e Fluxos Financeiros",
      "Revolução Técnico-Científico-Informacional",
      "Globalização e Desigualdade"
    ]
  },
  {
    "id": "geo-04",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Urbanização",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Processo de Urbanização",
      "Urbanização Brasileira",
      "Urbanização nos Países Desenvolvidos",
      "Urbanização nos Países Subdesenvolvidos",
      "Rede Urbana e Hierarquia das Cidades",
      "Problemas Urbanos"
    ]
  },
  {
    "id": "geo-05",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Energia e Transportes",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Fontes Não Renováveis",
      "Matriz Energética Mundial",
      "Transportes e Logística",
      "Matriz Energética Brasileira",
      "Fontes Renováveis",
      "Transportes no Brasil"
    ]
  },
  {
    "id": "geo-06",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Formação Territorial do Brasil",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Expansão e Configuração do Território",
      "Regionalização do Brasil",
      "Desigualdade Regional",
      "A Questão da Amazônia"
    ]
  },
  {
    "id": "geo-07",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "População e Demografia",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Conceitos Demográficos",
      "Teorias Demográficas",
      "Transição Demográfica",
      "Migrações no Brasil",
      "Movimentos Migratórios",
      "Migrações Internacionais e Refugiados",
      "Estrutura Etária e Pirâmides Etárias"
    ]
  },
  {
    "id": "geo-08",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Geografia Agrária",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Sistemas Agrícolas",
      "Agricultura Brasileira",
      "Modernização da Agricultura",
      "Estrutura Fundiária e Questão da Terra",
      "Reforma Agrária e Movimentos Sociais no Campo",
      "Pecuária e Extrativismo"
    ]
  },
  {
    "id": "geo-09",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Desenvolvimento Humano",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Indicadores Socioeconômicos",
      "Desigualdade Regional no Brasil",
      "Desigualdade Social e Pobreza",
      "Questões Étnico-Raciais e de Gênero",
      "Educação e Saúde como Indicadores de Desenvolvimento"
    ]
  },
  {
    "id": "geo-10",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Geopolítica e Ordem Internacional",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Estado, Nação e Território",
      "Ordem Bipolar",
      "Nova Ordem Mundial",
      "Conflitos Territoriais e Étnicos Contemporâneos",
      "Terrorismo e Fundamentalismo",
      "Geopolítica do Brasil"
    ]
  },
  {
    "id": "geo-11",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Cartografia",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Movimentos da Terra",
      "Coordenadas Geográficas",
      "Fusos Horários",
      "Escalas",
      "Leitura e Interpretação de Mapas Temáticos",
      "Sensoriamento Remoto e Geoprocessamento",
      "Projeções Cartográficas"
    ]
  },
  {
    "id": "geo-12",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Geologia",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Estrutura Interna da Terra",
      "Tectônica de Placas",
      "Terremotos e Vulcanismo",
      "Tempo Geológico",
      "Estrutura Geológica do Brasil",
      "Recursos Minerais e Mineração no Brasil"
    ]
  },
  {
    "id": "geo-13",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Relevo e Solos",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Agentes Internos do Relevo",
      "Agentes Externos do Relevo",
      "Formas de Relevo",
      "Relevo Brasileiro",
      "Solos",
      "Erosão e Degradação dos Solos no Brasil"
    ]
  },
  {
    "id": "geo-14",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Clima",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Elementos do Clima",
      "Fatores Climáticos",
      "Tipos Climáticos Mundiais",
      "Clima do Brasil",
      "Fenômenos Climáticos"
    ]
  },
  {
    "id": "geo-15",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Hidrografia",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Ciclo Hidrológico",
      "Água como Recurso",
      "Bacias Hidrográficas",
      "Hidrografia Brasileira",
      "Oceanos e Mares"
    ]
  },
  {
    "id": "geo-16",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Biomas",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Biomas Mundiais",
      "Domínios Morfoclimáticos do Brasil",
      "Amazônia",
      "Cerrado",
      "Mata Atlântica",
      "Caatinga, Pantanal e Pampas"
    ]
  },
  {
    "id": "geo-17",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Geografia",
    "nome": "Meio Ambiente e Fenômenos Climáticos",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Aquecimento Global e Efeito Estufa",
      "Desmatamento e Queimadas",
      "Poluição",
      "Camada de Ozônio e Chuva Ácida",
      "Conferências Ambientais",
      "Desenvolvimento Sustentável e Legislação Ambiental Brasileira",
      "Crise Hídrica e Gestão de Recursos Naturais"
    ]
  },
  {
    "id": "fil-01",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Introdução à Filosofia",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "O que é Filosofia",
      "Mito e Religião",
      "A Passagem do Mito ao Logos"
    ]
  },
  {
    "id": "fil-02",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Pré-Socráticos",
    "prioridade": "complementar",
    "assistirAula": true,
    "subtopicos": [
      "Características Gerais",
      "Filósofos Itálicos e Eleatas",
      "Filósofos Jônicos",
      "Pluralistas e Atomistas"
    ]
  },
  {
    "id": "fil-03",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Sócrates e os Sofistas",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Os Sofistas",
      "Sócrates"
    ]
  },
  {
    "id": "fil-04",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Platão",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Teoria das Ideias (Formas)",
      "Filosofia Política de Platão",
      "Alegoria da Caverna",
      "Epistemologia Platônica",
      "Ética e Alma em Platão"
    ]
  },
  {
    "id": "fil-05",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Aristóteles",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Metafísica",
      "Filosofia Política",
      "Lógica",
      "Epistemologia, Ciência e Estética",
      "Ética"
    ]
  },
  {
    "id": "fil-06",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Filosofia Helenística",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Estoicismo",
      "Cinismo",
      "Epicurismo",
      "Ceticismo"
    ]
  },
  {
    "id": "fil-07",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Filosofia Medieval (Patrística e Escolástica)",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Contexto e Características",
      "Escolástica",
      "Patrística"
    ]
  },
  {
    "id": "fil-08",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Filosofia do Renascimento",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Contexto e Características",
      "Pensadores do Renascimento",
      "Maquiavel"
    ]
  },
  {
    "id": "fil-09",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Racionalismo e Empirismo",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Racionalismo",
      "Racionalismo × Empirismo",
      "Empirismo"
    ]
  },
  {
    "id": "fil-10",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Contratualistas (Filosofia Política Moderna)",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "O Contrato Social",
      "Jean-Jacques Rousseau",
      "Thomas Hobbes",
      "Montesquieu",
      "John Locke"
    ]
  },
  {
    "id": "fil-11",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Kant",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Contexto e Projeto Filosófico",
      "Utilitarismo (Bentham e Mill)",
      "Epistemologia Kantiana",
      "Filosofia Política de Kant",
      "Ética Kantiana"
    ]
  },
  {
    "id": "fil-12",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Hegel e Positivismo",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "Contexto e Sistema Hegeliano",
      "Dialética Hegeliana",
      "Relação Senhor-Escravo",
      "Positivismo (Auguste Comte)",
      "Filosofia da História"
    ]
  },
  {
    "id": "fil-13",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Marx",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Materialismo Histórico e Dialético",
      "Ideologia",
      "Luta de Classes",
      "Crítica ao Capitalismo e Revolução",
      "Mais-Valia e Alienação"
    ]
  },
  {
    "id": "fil-14",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Nietzsche",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Crítica à Moral Ocidental",
      "Vontade de Potência e Além-do-Homem",
      "A Morte de Deus",
      "Crítica à Racionalidade"
    ]
  },
  {
    "id": "fil-15",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Existencialismo",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Características Gerais",
      "Sartre",
      "Kierkegaard",
      "Simone de Beauvoir",
      "Heidegger",
      "Albert Camus"
    ]
  },
  {
    "id": "fil-16",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Escola de Frankfurt",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Contexto e Características",
      "Adorno e Horkheimer",
      "Walter Benjamin",
      "Habermas"
    ]
  },
  {
    "id": "fil-17",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Filosofia",
    "nome": "Filosofia Contemporânea",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Michel Foucault",
      "Hannah Arendt",
      "Zygmunt Bauman",
      "Guy Debord",
      "Filosofia e Temas Contemporâneos"
    ]
  },
  {
    "id": "soc-01",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Introdução à Sociologia",
    "prioridade": "complementar",
    "assistirAula": false,
    "subtopicos": [
      "O que é Sociologia",
      "Contexto Histórico do Surgimento da Sociologia",
      "Augusto Comte e o Positivismo",
      "Sociologia e suas Áreas"
    ]
  },
  {
    "id": "soc-02",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Émile Durkheim",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Fato Social",
      "Anomia",
      "Solidariedade Mecânica e Solidariedade Orgânica",
      "Divisão Social do Trabalho",
      "O Suicídio",
      "Consciência Coletiva"
    ]
  },
  {
    "id": "soc-03",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Max Weber",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Ação Social",
      "Tipos de Dominação",
      "Burocracia",
      "A Ética Protestante e o Espírito do Capitalismo",
      "Tipo Ideal",
      "Estratificação Social em Weber"
    ]
  },
  {
    "id": "soc-04",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Karl Marx",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Classes Sociais e Luta de Classes",
      "Alienação do Trabalho",
      "Ideologia e Superestrutura",
      "Mais-Valia e Exploração"
    ]
  },
  {
    "id": "soc-05",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Cultura e Identidade",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Conceito de Cultura",
      "Etnocentrismo e Relativismo Cultural",
      "Identidade e Alteridade",
      "Patrimônio Cultural Material e Imaterial",
      "Diversidade Cultural no Brasil",
      "Cultura Erudita, Cultura Popular e Cultura de Massa",
      "Indústria Cultural"
    ]
  },
  {
    "id": "soc-06",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Socialização e Instituições Sociais",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Conceito de Socialização",
      "Agentes de Socialização",
      "Religião como Instituição Social",
      "Família como Instituição",
      "Instituições Sociais",
      "Escola como Instituição Social"
    ]
  },
  {
    "id": "soc-07",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Estratificação e Desigualdade Social",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Formas de Estratificação",
      "Desigualdade Social",
      "Desigualdade Racial no Brasil",
      "Desigualdade de Gênero",
      "Mobilidade Social",
      "Pobreza e Exclusão Social"
    ]
  },
  {
    "id": "soc-08",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Trabalho e Sociedade",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Conceito Sociológico de Trabalho",
      "Precarização do Trabalho e Uberização",
      "Trabalho no Capitalismo",
      "Desemprego Estrutural e Tecnológico",
      "Fordismo e Toyotismo",
      "Trabalho Escravo Contemporâneo",
      "Trabalho Formal e Informal"
    ]
  },
  {
    "id": "soc-09",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Poder, Estado e Democracia",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Conceito de Poder",
      "Autoritarismo e Totalitarismo",
      "Estado Moderno e suas Funções",
      "Participação Política e Cidadania",
      "Democracia",
      "Políticas Públicas"
    ]
  },
  {
    "id": "soc-10",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Movimentos Sociais e Cidadania",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Conceito de Movimento Social",
      "Movimentos no Campo",
      "Movimento Negro",
      "Movimento Feminista",
      "Movimento LGBTQIA+",
      "Movimentos Ambientalistas",
      "Novos Movimentos Sociais e Ativismo Digital"
    ]
  },
  {
    "id": "soc-11",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Sociologia Brasileira",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Gilberto Freyre",
      "Sérgio Buarque de Holanda",
      "Caio Prado Júnior",
      "Florestan Fernandes",
      "Darcy Ribeiro"
    ]
  },
  {
    "id": "soc-12",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Sociologia Contemporânea",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Pierre Bourdieu",
      "Anthony Giddens",
      "Erving Goffman",
      "Norbert Elias",
      "Zygmunt Bauman"
    ]
  },
  {
    "id": "soc-13",
    "area": "Ciências Humanas e suas Tecnologias",
    "areaKey": "humanas",
    "disciplina": "Sociologia",
    "nome": "Temas Contemporâneos",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Violência e Segurança Pública",
      "Mídia, Comunicação e Redes Sociais",
      "Tecnologia e Sociedade",
      "Questão Racial Contemporânea",
      "Questões de Gênero e Sexualidade na Contemporaneidade",
      "Meio Ambiente e Sociedade"
    ]
  },
  {
    "id": "lin-01",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Funções da Linguagem",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Comunicação e Elementos",
      "Função Fática",
      "Função Referencial (Denotativa)",
      "Função Metalinguística",
      "Função Emotiva (Expressiva)",
      "Função Poética",
      "Função Conativa (Apelativa)"
    ]
  },
  {
    "id": "lin-02",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Variação Linguística",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Variação Linguística",
      "Variação Diafásica (Situacional/Estilística)",
      "Variação Diatópica (Regional)",
      "Variação Diacrônica (Histórica)",
      "Variação Diastrática (Social)",
      "Preconceito Linguístico"
    ]
  },
  {
    "id": "lin-03",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Linguagem Verbal e Não Verbal",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Linguagem Verbal",
      "Linguagem Mista (Verbal + Não Verbal)",
      "Linguagem Não Verbal",
      "Multimodalidade e Multissemiose"
    ]
  },
  {
    "id": "lin-04",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Tipologia Textual",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Texto Narrativo",
      "Texto Expositivo",
      "Texto Descritivo",
      "Texto Injuntivo (Instrucional)",
      "Texto Dissertativo-Argumentativo"
    ]
  },
  {
    "id": "lin-05",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Gêneros Textuais",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Gênero Textual",
      "Gêneros Digitais e Contemporâneos",
      "Gêneros Jornalísticos",
      "Gêneros do Cotidiano e Institucionais",
      "Gêneros Literários"
    ]
  },
  {
    "id": "lin-06",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Progressão Temática e Organização Textual",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Progressão Temática",
      "Paragrafação e Estrutura Textual",
      "Operadores Argumentativos"
    ]
  },
  {
    "id": "lin-07",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Mecanismos de Coesão e Coerência",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Coesão Textual",
      "Referenciação e Anáfora",
      "Coerência Textual",
      "Pressupostos e Implícitos"
    ]
  },
  {
    "id": "lin-08",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Intertextualidade",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Conceito de Intertextualidade",
      "Intertextualidade no ENEM",
      "Tipos de Intertextualidade"
    ]
  },
  {
    "id": "lin-09",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Semântica e Construção de Sentido",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Denotação e Conotação",
      "Sentido e Contexto",
      "Polissemia e Ambiguidade",
      "Relações Semânticas",
      "Efeitos de Sentido de Recursos Morfossintáticos"
    ]
  },
  {
    "id": "lin-10",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Figuras de Linguagem",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Figuras de Palavra (Tropos)",
      "Figuras de Sintaxe (Construção)",
      "Figuras de Pensamento",
      "Figuras de Som (Harmonia)"
    ]
  },
  {
    "id": "lin-11",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Texto Poético, Expressividade e Lirismo",
    "prioridade": "media",
    "assistirAula": true,
    "subtopicos": [
      "Estrutura do Texto Poético",
      "Recursos Expressivos na Poesia",
      "Eu Lírico",
      "Leitura e Interpretação de Poemas no ENEM"
    ]
  },
  {
    "id": "lin-12",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Campanhas Publicitárias, Anúncios e Influência",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Linguagem Publicitária",
      "Estratégias de Persuasão",
      "Campanhas Sociais e de Saúde Pública",
      "Propaganda vs. Publicidade"
    ]
  },
  {
    "id": "lin-13",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Crítica Social, Cultural e Artística",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Charge, Cartum e Tirinha",
      "Crônica como Crítica Social",
      "Manifestações Artísticas e Culturais",
      "Leitura Crítica de Textos Midiáticos",
      "Linguagem Corporal e Práticas Culturais do Corpo"
    ]
  },
  {
    "id": "lin-14",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Patrimônio Cultural e Memória",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Patrimônio Material e Imaterial",
      "Memória Coletiva e Identidade",
      "Políticas de Preservação"
    ]
  },
  {
    "id": "lin-15",
    "area": "Linguagens, Códigos e suas Tecnologias",
    "areaKey": "linguagens",
    "disciplina": "Linguagens",
    "nome": "Literatura",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Trovadorismo",
      "Realismo",
      "Humanismo",
      "Naturalismo",
      "Classicismo",
      "Parnasianismo",
      "Quinhentismo",
      "Simbolismo",
      "Barroco",
      "Pré-Modernismo",
      "Arcadismo",
      "Modernismo",
      "Romantismo"
    ]
  },
  {
    "id": "red-01",
    "area": "Redação",
    "areaKey": "redacao",
    "disciplina": "Redação",
    "nome": "Princípios Gerais da Redação ENEM",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Mentoria: Como Dominar a Redação ENEM",
      "Tipologia Textual: Dissertativo-Argumentativo",
      "Texto Argumentativo vs. Texto Expositivo",
      "Estrutura da Redação ENEM",
      "Estrutura dos Parágrafos",
      "Linguagem da Redação ENEM",
      "As 5 Competências da Redação ENEM",
      "Princípio da Progressão Textual Coerente e Coesa",
      "Eixos Temáticos da Redação ENEM",
      "Motivos de Nota Zero",
      "Como Usar os Textos Motivadores"
    ]
  },
  {
    "id": "red-02",
    "area": "Redação",
    "areaKey": "redacao",
    "disciplina": "Redação",
    "nome": "Procedimentos Pré-Textuais",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Compreensão Profunda da Frase Temática",
      "Montagem do Esqueleto da Redação",
      "Problematização do Tema",
      "Brainstorm e Recrutamento de Ideias",
      "Identificação do Problema e Seleção dos Argumentos",
      "Argumentos Versáteis"
    ]
  },
  {
    "id": "red-03",
    "area": "Redação",
    "areaKey": "redacao",
    "disciplina": "Redação",
    "nome": "Introdução Perfeita",
    "prioridade": "alta",
    "assistirAula": false,
    "subtopicos": [
      "Estrutura Profunda da Introdução",
      "Contextualização com Alusão Literária",
      "Estratégias de Contextualização",
      "Contextualização com Dados Estatísticos",
      "Contextualização com Repertórios Socioculturais",
      "Apresentação do Tema Problematizado",
      "Contextualização com Panorama Positivo",
      "Apresentação da Tese com Dois Argumentos",
      "Contextualização com Panorama Negativo",
      "Marcadores de Opinião",
      "Contextualização com Repertórios Históricos",
      "Encaminhamentos Argumentativos Eficientes",
      "Contextualização com Áreas do Conhecimento",
      "Conectivos Elegantes e Eficientes para a Introdução"
    ]
  },
  {
    "id": "red-04",
    "area": "Redação",
    "areaKey": "redacao",
    "disciplina": "Redação",
    "nome": "Desenvolvimento Perfeito",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Objetivo dos Parágrafos de Desenvolvimento",
      "Estrutura do Desenvolvimento: Tópico-Frasal, Fundamentação, Conexão e Encerramento",
      "A Lógica do Tópico-Frasal",
      "Estratégias para o Tópico-Frasal",
      "Estratégias de Fundamentação e de Conexão",
      "Perguntas Estratégicas de Investigação do Problema",
      "Articulação de Repertórios no Desenvolvimento",
      "Encerramento do Desenvolvimento",
      "Fundamentação e Conexão",
      "Conectivos Elegantes e Eficientes para o Desenvolvimento"
    ]
  },
  {
    "id": "red-05",
    "area": "Redação",
    "areaKey": "redacao",
    "disciplina": "Redação",
    "nome": "Conclusão Perfeita",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Princípios da Conclusão Perfeita",
      "O Tópico-Frasal Conclusivo",
      "Os 5 Elementos da Proposta de Intervenção",
      "Estratégias para a Proposta de Intervenção",
      "Estratégias de Seleção dos Agentes",
      "Conclusão Responsabilizando o Estado",
      "Elemento 1: Agente",
      "Elemento 2: Ação",
      "Elemento 3: Meio/Modo",
      "Elemento 4: Finalidade",
      "Elemento 5: Detalhamento",
      "Conclusão Responsabilizando a Mídia",
      "Conclusão Responsabilizando a Escola",
      "Conclusão Responsabilizando a Sociedade",
      "Conectivos Elegantes para a Conclusão"
    ]
  },
  {
    "id": "red-06",
    "area": "Redação",
    "areaKey": "redacao",
    "disciplina": "Redação",
    "nome": "Repertórios Socioculturais",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "O que é Repertório Sociocultural",
      "Critérios de Qualidade do Repertório",
      "Tipos de Repertório",
      "Como Construir um Banco de Repertórios",
      "Como Integrar o Repertório ao Texto"
    ]
  },
  {
    "id": "red-07",
    "area": "Redação",
    "areaKey": "redacao",
    "disciplina": "Redação",
    "nome": "Processos Pós-Textuais",
    "prioridade": "media",
    "assistirAula": false,
    "subtopicos": [
      "Revisão do Conteúdo",
      "Revisão da Forma",
      "Reescrita e Aprimoramento"
    ]
  },
  {
    "id": "red-08",
    "area": "Redação",
    "areaKey": "redacao",
    "disciplina": "Redação",
    "nome": "Domínio da Norma Culta (Competência 1)",
    "prioridade": "alta",
    "assistirAula": true,
    "subtopicos": [
      "Concordância Verbal e Nominal",
      "Ortografia e Acentuação",
      "Regência Verbal e Nominal",
      "Crase",
      "Uso Adequado de Pronomes",
      "Paralelismo Sintático e Semântico",
      "Pontuação"
    ]
  }
];

const ESSAY_PROMPTS_BANK = [
  {
    "id": "tem-01",
    "eixo": "Educação",
    "titulo": "Desafios para a democratização do acesso ao ensino superior público no Brasil",
    "contexto": "Analise barreiras socioeconômicas, evasão escolar no ensino médio e políticas de permanência estudantil."
  },
  {
    "id": "tem-02",
    "eixo": "Educação",
    "titulo": "O impacto da defasagem na alfabetização e no letramento digital na formação cidadã",
    "contexto": "Reflita sobre desigualdades regionais na infraestrutura escolar e o papel do Estado na educação básica."
  },
  {
    "id": "tem-03",
    "eixo": "Educação",
    "titulo": "A importância da educação financeira e midiática nas escolas brasileiras",
    "contexto": "Considere o endividamento juvenil, a desinformação e o preparo para a vida adulta."
  },
  {
    "id": "tem-04",
    "eixo": "Saúde",
    "titulo": "Os desafios do combate ao sedentarismo e às doenças crônicas não transmissíveis no Brasil",
    "contexto": "Aborde urbanização, hábitos alimentares, jornada de trabalho e promoção da saúde preventiva pelo SUS."
  },
  {
    "id": "tem-05",
    "eixo": "Saúde",
    "titulo": "A hesitação vacinal e os riscos do retorno de doenças erradicadas no cenário brasileiro",
    "contexto": "Discuta desinformação científica, cobertura do Programa Nacional de Imunizações e saúde coletiva."
  },
  {
    "id": "tem-06",
    "eixo": "Saúde",
    "titulo": "Impactos do uso excessivo de telas na saúde mental de crianças e adolescentes",
    "contexto": "Avalie ansiedade, distúrbios do sono, mediação familiar e responsabilidade das plataformas digitais."
  },
  {
    "id": "tem-07",
    "eixo": "Tecnologia",
    "titulo": "Os limites éticos e sociais do uso da inteligência artificial no mercado de trabalho e na educação",
    "contexto": "Examine automação, viés algorítmico, direitos autorais e necessidade de regulamentação."
  },
  {
    "id": "tem-08",
    "eixo": "Tecnologia",
    "titulo": "A persistência da exclusão digital e seus reflexos no exercício da cidadania no Brasil",
    "contexto": "Considere o acesso desigual à internet de qualidade entre áreas urbanas e rurais."
  },
  {
    "id": "tem-09",
    "eixo": "Tecnologia",
    "titulo": "Desafios no enfrentamento aos crimes cibernéticos e à violação de dados pessoais",
    "contexto": "Analise golpes virtuais, aplicação da LGPD e educação para segurança digital."
  },
  {
    "id": "tem-10",
    "eixo": "Meio ambiente",
    "titulo": "Desafios para a adaptação das cidades brasileiras aos eventos climáticos extremos",
    "contexto": "Aborde planejamento urbano, drenagem, ilhas de calor e vulnerabilidade socioambiental."
  },
  {
    "id": "tem-11",
    "eixo": "Meio ambiente",
    "titulo": "A gestão de resíduos sólidos e os entraves para a efetivação da economia circular no Brasil",
    "contexto": "Discuta lixões irregulares, coleta seletiva, logística reversa e valorização dos catadores."
  },
  {
    "id": "tem-12",
    "eixo": "Meio ambiente",
    "titulo": "Caminhos para conciliar o desenvolvimento agropecuário e a preservação dos biomas brasileiros",
    "contexto": "Avalie desmatamento, transição energética, fiscalização ambiental e bioeconomia."
  },
  {
    "id": "tem-13",
    "eixo": "Cultura",
    "titulo": "A valorização e a preservação do patrimônio cultural imaterial e das línguas indígenas no Brasil",
    "contexto": "Reflita sobre memória coletiva, diversidade cultural e políticas públicas de fomento."
  },
  {
    "id": "tem-14",
    "eixo": "Cultura",
    "titulo": "O acesso desigual aos equipamentos culturais e ao cinema nacional nas periferias e no interior",
    "contexto": "Considere concentração espacial de teatros/museus e democratização da produção artística."
  },
  {
    "id": "tem-15",
    "eixo": "Cultura",
    "titulo": "O papel da literatura e da leitura na formação crítica do jovem brasileiro contemporâneo",
    "contexto": "Discuta índices de leitura, bibliotecas comunitárias e incentivo cultural."
  },
  {
    "id": "tem-16",
    "eixo": "Cidadania",
    "titulo": "O combate à desinformação e às fake news como condição para o fortalecimento da democracia",
    "contexto": "Analise bolhas informacionais, responsabilidade das redes e pensamento crítico."
  },
  {
    "id": "tem-17",
    "eixo": "Cidadania",
    "titulo": "A importância da participação juvenil na política e nas decisões comunitárias",
    "contexto": "Reflita sobre engajamento cívico, grêmios estudantis e transparência pública."
  },
  {
    "id": "tem-18",
    "eixo": "Cidadania",
    "titulo": "Desafios da mobilidade urbana sustentável e do direito à cidade no Brasil",
    "contexto": "Considere transporte público coletivo, acessibilidade e segregação socioespacial."
  },
  {
    "id": "tem-19",
    "eixo": "Desigualdade social",
    "titulo": "A insegurança alimentar e o desperdício de alimentos como paradoxo social no Brasil",
    "contexto": "Examine cadeias de distribuição, políticas de combate à fome e agricultura familiar."
  },
  {
    "id": "tem-20",
    "eixo": "Desigualdade social",
    "titulo": "O déficit habitacional e a precarização das moradias nas grandes metrópoles brasileiras",
    "contexto": "Discuta direito constitucional à moradia, especulação imobiliária e urbanização de favelas."
  },
  {
    "id": "tem-21",
    "eixo": "Desigualdade social",
    "titulo": "A invisibilidade da pobreza menstrual e seus impactos na evasão escolar e na dignidade",
    "contexto": "Aborde acesso a itens básicos de higiene, saneamento e políticas públicas de saúde."
  },
  {
    "id": "tem-22",
    "eixo": "Direitos humanos",
    "titulo": "Desafios para a inclusão plena de pessoas com deficiência no ambiente escolar e laboral",
    "contexto": "Considere capacitismo, acessibilidade arquitetônica e comunicacional e Lei Brasileira de Inclusão."
  },
  {
    "id": "tem-23",
    "eixo": "Direitos humanos",
    "titulo": "O enfrentamento ao trabalho análogo à escravidão no Brasil contemporâneo",
    "contexto": "Analise fiscalização laboral, vulnerabilidade socioeconômica e responsabilização das cadeias produtivas."
  },
  {
    "id": "tem-24",
    "eixo": "Direitos humanos",
    "titulo": "A proteção integral de crianças e adolescentes contra a exploração e a violência doméstica",
    "contexto": "Discuta a efetivação do ECA, redes de proteção e papel da escola e da família."
  },
  {
    "id": "tem-25",
    "eixo": "Trabalho",
    "titulo": "Os impactos da precarização e da uberização nas relações de trabalho no Brasil",
    "contexto": "Avalie economia de plataformas, direitos previdenciários e proteção social do trabalhador."
  },
  {
    "id": "tem-26",
    "eixo": "Trabalho",
    "titulo": "Desafios para a inserção profissional de jovens e o combate ao etarismo no mercado de trabalho",
    "contexto": "Reflita sobre primeiro emprego, qualificação técnica e valorização intergeracional."
  },
  {
    "id": "tem-27",
    "eixo": "Trabalho",
    "titulo": "A desigualdade salarial e a sobrecarga do trabalho de cuidado não remunerado entre mulheres",
    "contexto": "Aborde divisão sexual do trabalho, creches públicas e equidade de oportunidades."
  },
  {
    "id": "tem-28",
    "eixo": "Segurança",
    "titulo": "Desafios da segurança viária e da redução de sinistros de trânsito nas rodovias e cidades",
    "contexto": "Considere educação no trânsito, fiscalização, infraestrutura e impactos no sistema de saúde."
  },
  {
    "id": "tem-29",
    "eixo": "Segurança",
    "titulo": "A violência nas escolas e a necessidade de estratégias preventivas e de cultura de paz",
    "contexto": "Analise acompanhamento psicossocial, mediação de conflitos e ambiente escolar acolhedor."
  },
  {
    "id": "tem-30",
    "eixo": "Segurança",
    "titulo": "O sistema prisional brasileiro e os entraves para a ressocialização de egressos",
    "contexto": "Discuta superlotação, educação e trabalho no cárcere e reinserção social."
  },
  {
    "id": "tem-31",
    "eixo": "Sociedade",
    "titulo": "O envelhecimento populacional e os desafios para o acolhimento e a autonomia da pessoa idosa",
    "contexto": "Aborde transição demográfica, previdência, saúde geriátrica e combate à violência contra idosos."
  },
  {
    "id": "tem-32",
    "eixo": "Sociedade",
    "titulo": "O consumismo exacerbado e seus impactos psicológicos, financeiros e ambientais",
    "contexto": "Reflita sobre cultura do descarte, publicidade digital e consumo consciente."
  },
  {
    "id": "tem-33",
    "eixo": "Sociedade",
    "titulo": "A importância do esporte como ferramenta de inclusão social e desenvolvimento humano",
    "contexto": "Discuta políticas públicas esportivas, infraestrutura comunitária e formação cidadã."
  },
  {
    "id": "tem-34",
    "eixo": "Outros temas relevantes",
    "titulo": "Os desafios da doação de órgãos e tecidos para salvar vidas no sistema de saúde brasileiro",
    "contexto": "Analise conscientização familiar, logística hospitalar e campanhas informativas."
  },
  {
    "id": "tem-35",
    "eixo": "Outros temas relevantes",
    "titulo": "O papel da ciência e da pesquisa nacional para a soberania e o desenvolvimento do Brasil",
    "contexto": "Aborde financiamento científico, fuga de cérebros e divulgação científica."
  },
  {
    "id": "tem-36",
    "eixo": "Outros temas relevantes",
    "titulo": "Desafios para a garantia da segurança hídrica e do saneamento básico universal no Brasil",
    "contexto": "Examine desigualdades regionais no acesso à água tratada e impactos na saúde pública."
  }
];
