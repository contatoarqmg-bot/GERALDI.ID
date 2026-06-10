import { useState } from "react";
import { z } from "zod";
import {
  Modal, Field, TextInput, NumberInput, TextArea, SelectInput, Toggle,
  PrimaryButton, GhostButton, DangerButton, MultiImagePicker,
} from "./form-ui";
import { store, useStore } from "@/lib/store";
import type {
  Dossie, RiscoNivel, ParecerTecnico, PerfilInvestidor, ObjetivoPrincipal, TipoImovel,
} from "@/lib/geraldi-data";

const TIPOS: TipoImovel[] = ["Casa", "Apartamento", "Terreno", "Comercial"];
const PERFIS: PerfilInvestidor[] = ["Conservador", "Moderado", "Agressivo"];
const OBJETIVOS: ObjetivoPrincipal[] = ["Revenda", "Locação", "Airbnb", "Incorporação"];
const RISCOS: RiscoNivel[] = ["Baixo", "Médio", "Alto"];
const PARECERES: ParecerTecnico[] = ["Prosseguir", "Com Ressalvas", "Não Recomendado"];

function emptyDossie(clienteId: string): Omit<Dossie, "id_imovel"> {
  return {
    cliente_proprietario: clienteId,
    nome_imovel: "",
    data_avaliacao: new Date().toISOString().slice(0, 10),
    endereco_imovel: "",
    estado: "",
    cidade: "",
    bairro_regiao: "",
    tipo_imovel: "Casa",
    zoneamento: "",
    taxa_ocupacao: "",
    galeria_fotos: [],
    perfil_investidor: "Moderado",
    objetivo_principal: "Revenda",
    valor_aquisicao: 0, investimento_reforma: 0, custos_aprovacao: 0, outros_custos: 0,
    valor_estimado_venda: 0,
    risco_estrutural: "Baixo", risco_documental: "Baixo",
    risco_urbanistico: "Baixo", risco_patrimonial: "Baixo",
    idx_localizacao: 5, idx_valorizacao: 5, idx_aprovacao: 5,
    idx_estado_construtivo: 5, idx_liquidez: 5,
    parecer_tecnico: "Prosseguir",
    matricula_atualizada: false, iptu_certidoes: false, planta_existente: false, contrato_compra: false,
    observacoes_gerais: "",
  };
}

const schema = z.object({
  nome_imovel: z.string().trim().min(1, "Nome obrigatório").max(120),
  endereco_imovel: z.string().trim().min(1, "Endereço obrigatório").max(300),
  estado: z.string().trim().min(1, "Estado obrigatório").max(40),
  cidade: z.string().trim().min(1, "Cidade obrigatória").max(80),
  bairro_regiao: z.string().trim().min(1).max(80),
  cliente_proprietario: z.string().min(1, "Selecione o proprietário"),
  valor_aquisicao: z.number().min(0),
  valor_estimado_venda: z.number().min(0),
});

export function DossieFormModal({ open, onClose, dossie, defaultClienteId }: {
  open: boolean;
  onClose: () => void;
  dossie?: Dossie;
  defaultClienteId?: string;
}) {
  const clientes = useStore((s) => s.clientes);
  const fallbackCliente = defaultClienteId ?? clientes[0]?.id_cliente ?? "";
  const [form, setForm] = useState<Omit<Dossie, "id_imovel">>(() =>
    dossie ? { ...dossie } : emptyDossie(fallbackCliente),
  );
  const [error, setError] = useState<string | null>(null);

  const update = <K extends keyof Omit<Dossie, "id_imovel">>(key: K, value: Omit<Dossie, "id_imovel">[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Dados inválidos"); return; }
    store.upsertDossie({ ...form, id_imovel: dossie?.id_imovel });
    onClose();
  };

  const onDelete = () => {
    if (!dossie) return;
    if (confirm(`Excluir o dossiê "${dossie.nome_imovel}"? Projetos vinculados também serão removidos.`)) {
      store.deleteDossie(dossie.id_imovel);
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={dossie ? "Editar dossiê" : "Novo dossiê de campo"} wide>
      <div className="space-y-6">
        {/* Identificação */}
        <section>
          <SectionLabel>Identificação</SectionLabel>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Nome do imóvel" span={2}>
              <TextInput value={form.nome_imovel} onChange={(e) => update("nome_imovel", e.target.value)} maxLength={120} />
            </Field>
            <Field label="Data de avaliação">
              <TextInput type="date" value={form.data_avaliacao.slice(0, 10)} onChange={(e) => update("data_avaliacao", e.target.value)} />
            </Field>
            <Field label="Cliente proprietário" span={2}>
              <select
                value={form.cliente_proprietario}
                onChange={(e) => update("cliente_proprietario", e.target.value)}
                className="bg-background border border-border rounded-lg px-3 py-2 text-sm"
              >
                {clientes.map((c) => <option key={c.id_cliente} value={c.id_cliente}>{c.nome_cliente}</option>)}
              </select>
            </Field>
            <Field label="Tipo de imóvel">
              <SelectInput value={form.tipo_imovel} onChange={(v) => update("tipo_imovel", v)} options={TIPOS} />
            </Field>
            <Field label="Endereço completo" span={3}>
              <TextInput value={form.endereco_imovel} onChange={(e) => update("endereco_imovel", e.target.value)} maxLength={300} />
            </Field>
            <Field label="Estado">
              <TextInput value={form.estado} onChange={(e) => update("estado", e.target.value)} maxLength={40} />
            </Field>
            <Field label="Cidade">
              <TextInput value={form.cidade} onChange={(e) => update("cidade", e.target.value)} maxLength={80} />
            </Field>
            <Field label="Bairro / Região">
              <TextInput value={form.bairro_regiao} onChange={(e) => update("bairro_regiao", e.target.value)} maxLength={80} />
            </Field>
            <Field label="Zoneamento">
              <TextInput value={form.zoneamento} onChange={(e) => update("zoneamento", e.target.value)} maxLength={40} />
            </Field>
            <Field label="Taxa de ocupação">
              <TextInput value={form.taxa_ocupacao} onChange={(e) => update("taxa_ocupacao", e.target.value)} placeholder="70%" maxLength={20} />
            </Field>
            <Field label="Galeria de fotos" span={3} hint="Imagens do dispositivo são redimensionadas automaticamente">
              <MultiImagePicker value={form.galeria_fotos} onChange={(v) => update("galeria_fotos", v)} />
            </Field>
          </div>
        </section>

        {/* Estratégia */}
        <section>
          <SectionLabel>Estratégia</SectionLabel>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Perfil do investidor">
              <SelectInput value={form.perfil_investidor} onChange={(v) => update("perfil_investidor", v)} options={PERFIS} />
            </Field>
            <Field label="Objetivo principal">
              <SelectInput value={form.objetivo_principal} onChange={(v) => update("objetivo_principal", v)} options={OBJETIVOS} />
            </Field>
          </div>
        </section>

        {/* Financeiro */}
        <section>
          <SectionLabel>Análise financeira (R$)</SectionLabel>
          <div className="grid grid-cols-3 gap-4">
            <MoneyField label="Valor de aquisição" value={form.valor_aquisicao} onChange={(v) => update("valor_aquisicao", v)} />
            <MoneyField label="Investimento em reforma" value={form.investimento_reforma} onChange={(v) => update("investimento_reforma", v)} />
            <MoneyField label="Custos de aprovação" value={form.custos_aprovacao} onChange={(v) => update("custos_aprovacao", v)} />
            <MoneyField label="Outros custos" value={form.outros_custos} onChange={(v) => update("outros_custos", v)} />
            <MoneyField label="Valor estimado de venda" value={form.valor_estimado_venda} onChange={(v) => update("valor_estimado_venda", v)} />
          </div>
        </section>

        {/* Riscos */}
        <section>
          <SectionLabel>Categorias de risco</SectionLabel>
          <div className="grid grid-cols-4 gap-4">
            <Field label="Estrutural"><SelectInput value={form.risco_estrutural} onChange={(v) => update("risco_estrutural", v)} options={RISCOS} /></Field>
            <Field label="Documental"><SelectInput value={form.risco_documental} onChange={(v) => update("risco_documental", v)} options={RISCOS} /></Field>
            <Field label="Urbanístico"><SelectInput value={form.risco_urbanistico} onChange={(v) => update("risco_urbanistico", v)} options={RISCOS} /></Field>
            <Field label="Patrimonial"><SelectInput value={form.risco_patrimonial} onChange={(v) => update("risco_patrimonial", v)} options={RISCOS} /></Field>
          </div>
        </section>

        {/* Índices */}
        <section>
          <SectionLabel>Índices (0 a 10)</SectionLabel>
          <div className="grid grid-cols-5 gap-4">
            <IndexField label="Localização" value={form.idx_localizacao} onChange={(v) => update("idx_localizacao", v)} />
            <IndexField label="Valorização" value={form.idx_valorizacao} onChange={(v) => update("idx_valorizacao", v)} />
            <IndexField label="Aprovação" value={form.idx_aprovacao} onChange={(v) => update("idx_aprovacao", v)} />
            <IndexField label="Est. construtivo" value={form.idx_estado_construtivo} onChange={(v) => update("idx_estado_construtivo", v)} />
            <IndexField label="Liquidez" value={form.idx_liquidez} onChange={(v) => update("idx_liquidez", v)} />
          </div>
        </section>

        {/* Documentação + parecer */}
        <section>
          <SectionLabel>Documentação & parecer</SectionLabel>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Toggle label="Matrícula atualizada" checked={form.matricula_atualizada} onChange={(v) => update("matricula_atualizada", v)} />
            <Toggle label="IPTU e certidões" checked={form.iptu_certidoes} onChange={(v) => update("iptu_certidoes", v)} />
            <Toggle label="Planta existente" checked={form.planta_existente} onChange={(v) => update("planta_existente", v)} />
            <Toggle label="Contrato de compra" checked={form.contrato_compra} onChange={(v) => update("contrato_compra", v)} />
          </div>
          <Field label="Parecer técnico">
            <SelectInput value={form.parecer_tecnico} onChange={(v) => update("parecer_tecnico", v)} options={PARECERES} />
          </Field>
          <div className="mt-4">
            <Field label="Observações gerais">
              <TextArea value={form.observacoes_gerais} onChange={(e) => update("observacoes_gerais", e.target.value)} maxLength={2000} />
            </Field>
          </div>
        </section>
      </div>

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
      <div className="mt-6 flex items-center justify-between gap-2 pt-4 border-t border-border">
        <div>{dossie && <DangerButton onClick={onDelete}>Excluir</DangerButton>}</div>
        <div className="flex gap-2">
          <GhostButton onClick={onClose}>Cancelar</GhostButton>
          <PrimaryButton onClick={submit}>{dossie ? "Salvar alterações" : "Criar dossiê"}</PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-[11px] uppercase tracking-[0.14em] font-semibold text-accent mb-3">{children}</div>;
}

function MoneyField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <Field label={label}>
      <NumberInput min={0} step={1000} value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} />
    </Field>
  );
}

function IndexField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <Field label={label}>
      <NumberInput min={0} max={10} step={1} value={value} onChange={(e) => {
        const n = Math.max(0, Math.min(10, Math.round(Number(e.target.value) || 0)));
        onChange(n);
      }} />
    </Field>
  );
}
