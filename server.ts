// Mock domain data for Geraldiarq. Mirrors the Firestore collections specified.
// IDs use Document-Reference style strings so the relational lookups feel native.

export type Cliente = {
  id_cliente: string;
  nome_cliente: string;
  email: string;
  telefone: string;
  cpf: string;
  foto_perfil: string;
  observacoes_tecnicas: string;
};

export type RiscoNivel = "Baixo" | "Médio" | "Alto";
export type ParecerTecnico = "Prosseguir" | "Com Ressalvas" | "Não Recomendado";
export type PerfilInvestidor = "Conservador" | "Moderado" | "Agressivo";
export type ObjetivoPrincipal = "Revenda" | "Locação" | "Airbnb" | "Incorporação";
export type TipoImovel = "Casa" | "Apartamento" | "Terreno" | "Comercial";

export type Dossie = {
  id_imovel: string;
  cliente_proprietario: string; // -> Cliente.id_cliente
  nome_imovel: string;
  data_avaliacao: string;
  endereco_imovel: string;
  estado: string;
  cidade: string;
  bairro_regiao: string;
  tipo_imovel: TipoImovel;
  zoneamento: string;
  taxa_ocupacao: string;
  galeria_fotos: string[];
  perfil_investidor: PerfilInvestidor;
  objetivo_principal: ObjetivoPrincipal;
  valor_aquisicao: number;
  investimento_reforma: number;
  custos_aprovacao: number;
  outros_custos: number;
  valor_estimado_venda: number;
  risco_estrutural: RiscoNivel;
  risco_documental: RiscoNivel;
  risco_urbanistico: RiscoNivel;
  risco_patrimonial: RiscoNivel;
  idx_localizacao: number;
  idx_valorizacao: number;
  idx_aprovacao: number;
  idx_estado_construtivo: number;
  idx_liquidez: number;
  parecer_tecnico: ParecerTecnico;
  matricula_atualizada: boolean;
  iptu_certidoes: boolean;
  planta_existente: boolean;
  contrato_compra: boolean;
  observacoes_gerais: string;
};

export type FaseProjeto =
  | "Briefing"
  | "Estudo Preliminar"
  | "Anteprojeto"
  | "Executivo"
  | "Detalhamento"
  | "Entrega";

export type StatusExecucao = "Planejamento" | "Em Andamento" | "Parado" | "Concluído";

export type Projeto = {
  id_projeto: string;
  cliente_vinculado: string; // -> Cliente.id_cliente
  imovel_vinculado: string;  // -> Dossie.id_imovel
  nome_projeto: string;
  fase_projeto: FaseProjeto;
  status_execucao: StatusExecucao;
  capa_projeto: string;
  data_inicio: string;
  previsao_entrega: string;
};

export const FASES_PROJETO: FaseProjeto[] = [
  "Briefing",
  "Estudo Preliminar",
  "Anteprojeto",
  "Executivo",
  "Detalhamento",
  "Entrega",
];

// ---------- Custom Functions (Dart -> TS) ----------

export function calcularInvestimentoTotal(
  aquisicao: number,
  reforma: number,
  aprovacao: number,
  outros: number,
): number {
  return aquisicao + reforma + aprovacao + outros;
}

export function calcularLucroEstimado(venda: number, investimentoTotal: number): number {
  return venda - investimentoTotal;
}

export function calcularROI(lucro: number, investimentoTotal: number): number {
  if (investimentoTotal <= 0) return 0.0;
  return (lucro / investimentoTotal) * 100;
}

export function calcularPontuacaoFinal(
  i1: number, i2: number, i3: number, i4: number, i5: number,
): number {
  return i1 + i2 + i3 + i4 + i5;
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

// ---------- Seed data ----------

export const clientes: Cliente[] = [
  {
    id_cliente: "cli_001",
    nome_cliente: "Mariana Albuquerque",
    email: "mariana.alb@invest.com",
    telefone: "+55 11 98123-4451",
    cpf: "312.554.901-22",
    foto_perfil: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&h=240&fit=crop&crop=faces",
    observacoes_tecnicas: "Foco em ativos de alta liquidez na zona oeste. Aceita retrofit estrutural até 25%.",
  },
  {
    id_cliente: "cli_002",
    nome_cliente: "Rafael Drummond",
    email: "rafael@drummond.holdings",
    telefone: "+55 11 99645-1120",
    cpf: "098.221.554-31",
    foto_perfil: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=faces",
    observacoes_tecnicas: "Perfil incorporação. Prioriza terrenos com ZEU e potencial de outorga onerosa.",
  },
  {
    id_cliente: "cli_003",
    nome_cliente: "Helena Vasconcellos",
    email: "h.vasconcellos@famoffice.br",
    telefone: "+55 11 97712-0098",
    cpf: "551.330.770-08",
    foto_perfil: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=240&h=240&fit=crop&crop=faces",
    observacoes_tecnicas: "Family office. Carteira balanceada: locação corporativa + Airbnb premium.",
  },
  {
    id_cliente: "cli_004",
    nome_cliente: "Túlio Bernardes",
    email: "tulio.b@bernardes.eng",
    telefone: "+55 11 96011-3387",
    cpf: "227.881.450-09",
    foto_perfil: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=240&h=240&fit=crop&crop=faces",
    observacoes_tecnicas: "Engenheiro civil. Tolera risco estrutural médio se houver parecer técnico favorável.",
  },
];

const PHOTO = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=900&h=600&fit=crop`;

export const dossies: Dossie[] = [
  {
    id_imovel: "dos_001",
    cliente_proprietario: "cli_001",
    nome_imovel: "Sobrado Vila Madalena",
    data_avaliacao: "2025-09-12",
    endereco_imovel: "R. Harmonia, 412 - Vila Madalena, São Paulo - SP",
    estado: "SP",
    cidade: "São Paulo",
    bairro_regiao: "Vila Madalena",
    tipo_imovel: "Casa",
    zoneamento: "ZM-1",
    taxa_ocupacao: "70%",
    galeria_fotos: [
      PHOTO("1564013799919-ab600027ffc6"),
      PHOTO("1572120360610-d971b9d7767c"),
      PHOTO("1600585154340-be6161a56a0c"),
      PHOTO("1600596542815-ffad4c1539a9"),
    ],
    perfil_investidor: "Moderado",
    objetivo_principal: "Revenda",
    valor_aquisicao: 1_450_000,
    investimento_reforma: 320_000,
    custos_aprovacao: 45_000,
    outros_custos: 22_000,
    valor_estimado_venda: 2_350_000,
    risco_estrutural: "Baixo",
    risco_documental: "Baixo",
    risco_urbanistico: "Médio",
    risco_patrimonial: "Baixo",
    idx_localizacao: 9, idx_valorizacao: 8, idx_aprovacao: 7, idx_estado_construtivo: 6, idx_liquidez: 9,
    parecer_tecnico: "Prosseguir",
    matricula_atualizada: true, iptu_certidoes: true, planta_existente: true, contrato_compra: false,
    observacoes_gerais: "Imóvel com bom estado geral. Recomenda-se reforço estrutural na laje superior.",
  },
  {
    id_imovel: "dos_002",
    cliente_proprietario: "cli_002",
    nome_imovel: "Terreno Pinheiros ZEU",
    data_avaliacao: "2025-08-04",
    endereco_imovel: "R. Cardeal Arcoverde, 1880 - Pinheiros, São Paulo - SP",
    estado: "SP",
    cidade: "São Paulo",
    bairro_regiao: "Pinheiros",
    tipo_imovel: "Terreno",
    zoneamento: "ZEU",
    taxa_ocupacao: "85%",
    galeria_fotos: [PHOTO("1486325212027-8081e485255e"), PHOTO("1518883025472-c70a45e3a86c")],
    perfil_investidor: "Agressivo",
    objetivo_principal: "Incorporação",
    valor_aquisicao: 4_200_000,
    investimento_reforma: 0,
    custos_aprovacao: 380_000,
    outros_custos: 120_000,
    valor_estimado_venda: 7_900_000,
    risco_estrutural: "Baixo",
    risco_documental: "Médio",
    risco_urbanistico: "Médio",
    risco_patrimonial: "Alto",
    idx_localizacao: 10, idx_valorizacao: 9, idx_aprovacao: 6, idx_estado_construtivo: 8, idx_liquidez: 7,
    parecer_tecnico: "Com Ressalvas",
    matricula_atualizada: true, iptu_certidoes: false, planta_existente: false, contrato_compra: true,
    observacoes_gerais: "ZEU permite torre comercial. Pendência de regularização de área de servidão.",
  },
  {
    id_imovel: "dos_003",
    cliente_proprietario: "cli_003",
    nome_imovel: "Cobertura Itaim Bibi",
    data_avaliacao: "2025-10-22",
    endereco_imovel: "R. Joaquim Floriano, 533 - Itaim Bibi, São Paulo - SP",
    estado: "SP",
    cidade: "São Paulo",
    bairro_regiao: "Itaim Bibi",
    tipo_imovel: "Apartamento",
    zoneamento: "ZM-3",
    taxa_ocupacao: "65%",
    galeria_fotos: [PHOTO("1493809842364-78817add7ffb"), PHOTO("1502672260266-1c1ef2d93688"), PHOTO("1505873242700-f289a29e1e0f")],
    perfil_investidor: "Conservador",
    objetivo_principal: "Airbnb",
    valor_aquisicao: 3_800_000,
    investimento_reforma: 480_000,
    custos_aprovacao: 32_000,
    outros_custos: 65_000,
    valor_estimado_venda: 5_600_000,
    risco_estrutural: "Baixo",
    risco_documental: "Baixo",
    risco_urbanistico: "Baixo",
    risco_patrimonial: "Médio",
    idx_localizacao: 10, idx_valorizacao: 7, idx_aprovacao: 9, idx_estado_construtivo: 9, idx_liquidez: 8,
    parecer_tecnico: "Prosseguir",
    matricula_atualizada: true, iptu_certidoes: true, planta_existente: true, contrato_compra: true,
    observacoes_gerais: "Ocupação Airbnb projetada em 78% com diária média R$ 1.250.",
  },
  {
    id_imovel: "dos_004",
    cliente_proprietario: "cli_001",
    nome_imovel: "Sala Comercial Faria Lima",
    data_avaliacao: "2025-07-30",
    endereco_imovel: "Av. Brigadeiro Faria Lima, 3144 - Itaim Bibi, São Paulo - SP",
    estado: "SP",
    cidade: "São Paulo",
    bairro_regiao: "Itaim Bibi",
    tipo_imovel: "Comercial",
    zoneamento: "ZC",
    taxa_ocupacao: "90%",
    galeria_fotos: [PHOTO("1497366216548-37526070297c"), PHOTO("1504384308090-c894fdcc538d")],
    perfil_investidor: "Moderado",
    objetivo_principal: "Locação",
    valor_aquisicao: 2_100_000,
    investimento_reforma: 95_000,
    custos_aprovacao: 12_000,
    outros_custos: 8_000,
    valor_estimado_venda: 2_650_000,
    risco_estrutural: "Baixo",
    risco_documental: "Baixo",
    risco_urbanistico: "Baixo",
    risco_patrimonial: "Baixo",
    idx_localizacao: 10, idx_valorizacao: 6, idx_aprovacao: 10, idx_estado_construtivo: 9, idx_liquidez: 9,
    parecer_tecnico: "Prosseguir",
    matricula_atualizada: true, iptu_certidoes: true, planta_existente: true, contrato_compra: true,
    observacoes_gerais: "Conjunto AAA com locatário corporativo até 2027.",
  },
  {
    id_imovel: "dos_005",
    cliente_proprietario: "cli_004",
    nome_imovel: "Casa Alto de Pinheiros",
    data_avaliacao: "2025-11-02",
    endereco_imovel: "R. Pedroso Alvarenga, 75 - Alto de Pinheiros, São Paulo - SP",
    estado: "SP",
    cidade: "São Paulo",
    bairro_regiao: "Alto de Pinheiros",
    tipo_imovel: "Casa",
    zoneamento: "ZM-2",
    taxa_ocupacao: "60%",
    galeria_fotos: [PHOTO("1568605114967-8130f3a36994"), PHOTO("1570129477492-45c003edd2be")],
    perfil_investidor: "Agressivo",
    objetivo_principal: "Revenda",
    valor_aquisicao: 1_950_000,
    investimento_reforma: 720_000,
    custos_aprovacao: 60_000,
    outros_custos: 40_000,
    valor_estimado_venda: 2_900_000,
    risco_estrutural: "Alto",
    risco_documental: "Médio",
    risco_urbanistico: "Baixo",
    risco_patrimonial: "Médio",
    idx_localizacao: 8, idx_valorizacao: 7, idx_aprovacao: 6, idx_estado_construtivo: 4, idx_liquidez: 6,
    parecer_tecnico: "Não Recomendado",
    matricula_atualizada: false, iptu_certidoes: true, planta_existente: false, contrato_compra: false,
    observacoes_gerais: "Risco estrutural relevante na fundação. Necessária sondagem complementar.",
  },
];

export const projetos: Projeto[] = [
  {
    id_projeto: "prj_001",
    cliente_vinculado: "cli_001",
    imovel_vinculado: "dos_001",
    nome_projeto: "Retrofit Vila Madalena",
    fase_projeto: "Executivo",
    status_execucao: "Em Andamento",
    capa_projeto: PHOTO("1600585154340-be6161a56a0c"),
    data_inicio: "2025-09-20",
    previsao_entrega: "2026-04-10",
  },
  {
    id_projeto: "prj_002",
    cliente_vinculado: "cli_002",
    imovel_vinculado: "dos_002",
    nome_projeto: "Torre Comercial Pinheiros",
    fase_projeto: "Anteprojeto",
    status_execucao: "Em Andamento",
    capa_projeto: PHOTO("1486325212027-8081e485255e"),
    data_inicio: "2025-08-15",
    previsao_entrega: "2027-12-01",
  },
  {
    id_projeto: "prj_003",
    cliente_vinculado: "cli_003",
    imovel_vinculado: "dos_003",
    nome_projeto: "Adequação Airbnb Itaim",
    fase_projeto: "Detalhamento",
    status_execucao: "Em Andamento",
    capa_projeto: PHOTO("1505873242700-f289a29e1e0f"),
    data_inicio: "2025-10-25",
    previsao_entrega: "2026-02-28",
  },
  {
    id_projeto: "prj_004",
    cliente_vinculado: "cli_001",
    imovel_vinculado: "dos_004",
    nome_projeto: "Reforma Sala Faria Lima",
    fase_projeto: "Briefing",
    status_execucao: "Planejamento",
    capa_projeto: PHOTO("1497366216548-37526070297c"),
    data_inicio: "2025-11-15",
    previsao_entrega: "2026-03-30",
  },
  {
    id_projeto: "prj_005",
    cliente_vinculado: "cli_003",
    imovel_vinculado: "dos_003",
    nome_projeto: "Hospitality Lounge Itaim",
    fase_projeto: "Entrega",
    status_execucao: "Concluído",
    capa_projeto: PHOTO("1502672260266-1c1ef2d93688"),
    data_inicio: "2025-02-01",
    previsao_entrega: "2025-09-30",
  },
];

// ---------- Lookups ----------

export const getClienteById = (id: string) => clientes.find((c) => c.id_cliente === id);
export const getDossieById = (id: string) => dossies.find((d) => d.id_imovel === id);
export const getDossiesByCliente = (id: string) => dossies.filter((d) => d.cliente_proprietario === id);
export const getProjetosByCliente = (id: string) => projetos.filter((p) => p.cliente_vinculado === id);

export function dossieMetrics(d: Dossie) {
  const investimento = calcularInvestimentoTotal(
    d.valor_aquisicao, d.investimento_reforma, d.custos_aprovacao, d.outros_custos,
  );
  const lucro = calcularLucroEstimado(d.valor_estimado_venda, investimento);
  const roi = calcularROI(lucro, investimento);
  const pontuacao = calcularPontuacaoFinal(
    d.idx_localizacao, d.idx_valorizacao, d.idx_aprovacao, d.idx_estado_construtivo, d.idx_liquidez,
  );
  return { investimento, lucro, roi, pontuacao };
}
