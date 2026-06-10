import { useMemo, useState } from "react";
import { z } from "zod";
import { Modal, Field, TextInput, SelectInput, PrimaryButton, GhostButton, DangerButton, ImagePicker } from "./form-ui";
import { store, useStore } from "@/lib/store";
import { FASES_PROJETO, type FaseProjeto, type Projeto, type StatusExecucao } from "@/lib/geraldi-data";

const STATUS: StatusExecucao[] = ["Planejamento", "Em Andamento", "Parado", "Concluído"];

const schema = z.object({
  nome_projeto: z.string().trim().min(1, "Nome obrigatório").max(120),
  cliente_vinculado: z.string().min(1, "Selecione o cliente"),
  imovel_vinculado: z.string().min(1, "Selecione o imóvel"),
});

export function ProjetoFormModal({ open, onClose, projeto }: {
  open: boolean; onClose: () => void; projeto?: Projeto;
}) {
  const clientes = useStore((s) => s.clientes);
  const dossies = useStore((s) => s.dossies);

  const [form, setForm] = useState<Omit<Projeto, "id_projeto">>(() => ({
    cliente_vinculado: projeto?.cliente_vinculado ?? clientes[0]?.id_cliente ?? "",
    imovel_vinculado: projeto?.imovel_vinculado ?? dossies[0]?.id_imovel ?? "",
    nome_projeto: projeto?.nome_projeto ?? "",
    fase_projeto: projeto?.fase_projeto ?? "Briefing",
    status_execucao: projeto?.status_execucao ?? "Planejamento",
    capa_projeto: projeto?.capa_projeto ?? "",
    data_inicio: projeto?.data_inicio ?? new Date().toISOString().slice(0, 10),
    previsao_entrega: projeto?.previsao_entrega ?? new Date().toISOString().slice(0, 10),
  }));
  const [error, setError] = useState<string | null>(null);

  // Filtrar imóveis pelo cliente selecionado
  const imoveisDoCliente = useMemo(
    () => dossies.filter((d) => d.cliente_proprietario === form.cliente_vinculado),
    [dossies, form.cliente_vinculado],
  );

  const update = <K extends keyof Omit<Projeto, "id_projeto">>(k: K, v: Omit<Projeto, "id_projeto">[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Dados inválidos"); return; }
    const capa = form.capa_projeto || dossies.find((d) => d.id_imovel === form.imovel_vinculado)?.galeria_fotos[0] || "";
    store.upsertProjeto({ ...form, capa_projeto: capa, id_projeto: projeto?.id_projeto });
    onClose();
  };

  const onDelete = () => {
    if (!projeto) return;
    if (confirm(`Excluir o projeto "${projeto.nome_projeto}"?`)) {
      store.deleteProjeto(projeto.id_projeto);
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={projeto ? "Editar projeto" : "Novo projeto"}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Nome do projeto" span={2}>
          <TextInput value={form.nome_projeto} onChange={(e) => update("nome_projeto", e.target.value)} maxLength={120} />
        </Field>
        <Field label="Cliente vinculado">
          <select
            value={form.cliente_vinculado}
            onChange={(e) => {
              const cid = e.target.value;
              const first = dossies.find((d) => d.cliente_proprietario === cid);
              setForm((f) => ({ ...f, cliente_vinculado: cid, imovel_vinculado: first?.id_imovel ?? "" }));
            }}
            className="bg-background border border-border rounded-lg px-3 py-2 text-sm"
          >
            {clientes.map((c) => <option key={c.id_cliente} value={c.id_cliente}>{c.nome_cliente}</option>)}
          </select>
        </Field>
        <Field label="Imóvel vinculado">
          <select
            value={form.imovel_vinculado}
            onChange={(e) => update("imovel_vinculado", e.target.value)}
            className="bg-background border border-border rounded-lg px-3 py-2 text-sm"
            disabled={imoveisDoCliente.length === 0}
          >
            {imoveisDoCliente.length === 0
              ? <option value="">— sem dossiês deste cliente —</option>
              : imoveisDoCliente.map((d) => <option key={d.id_imovel} value={d.id_imovel}>{d.nome_imovel}</option>)}
          </select>
        </Field>
        <Field label="Fase do projeto">
          <SelectInput value={form.fase_projeto} onChange={(v: FaseProjeto) => update("fase_projeto", v)} options={FASES_PROJETO} />
        </Field>
        <Field label="Status de execução">
          <SelectInput value={form.status_execucao} onChange={(v: StatusExecucao) => update("status_execucao", v)} options={STATUS} />
        </Field>
        <Field label="Data de início">
          <TextInput type="date" value={form.data_inicio.slice(0, 10)} onChange={(e) => update("data_inicio", e.target.value)} />
        </Field>
        <Field label="Previsão de entrega">
          <TextInput type="date" value={form.previsao_entrega.slice(0, 10)} onChange={(e) => update("previsao_entrega", e.target.value)} />
        </Field>
        <Field label="Capa do projeto" span={2} hint="Se vazio, usa a primeira foto do imóvel vinculado">
          <ImagePicker shape="wide" value={form.capa_projeto} onChange={(v) => update("capa_projeto", v)} label="Enviar capa do dispositivo" />
        </Field>
      </div>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      <div className="mt-6 flex items-center justify-between gap-2">
        <div>{projeto && <DangerButton onClick={onDelete}>Excluir</DangerButton>}</div>
        <div className="flex gap-2">
          <GhostButton onClick={onClose}>Cancelar</GhostButton>
          <PrimaryButton onClick={submit}>{projeto ? "Salvar alterações" : "Criar projeto"}</PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}
