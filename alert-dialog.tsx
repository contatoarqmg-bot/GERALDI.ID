import { useState } from "react";
import { z } from "zod";
import { Modal, Field, TextInput, TextArea, PrimaryButton, GhostButton, DangerButton, ImagePicker } from "./form-ui";
import { store } from "@/lib/store";
import type { Cliente } from "@/lib/geraldi-data";

const schema = z.object({
  nome_cliente: z.string().trim().min(1, "Nome obrigatório").max(120),
  email: z.string().trim().email("Email inválido").max(255),
  telefone: z.string().trim().min(1).max(40),
  cpf: z.string().trim().min(1).max(20),
  foto_perfil: z.string().max(2_000_000),
  observacoes_tecnicas: z.string().trim().max(1000),
});

const DEFAULT_AVATAR = "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=240&h=240&fit=crop&crop=faces";

export function ClienteFormModal({ open, onClose, cliente }: {
  open: boolean; onClose: () => void; cliente?: Cliente;
}) {
  const [form, setForm] = useState<Omit<Cliente, "id_cliente">>(() => ({
    nome_cliente: cliente?.nome_cliente ?? "",
    email: cliente?.email ?? "",
    telefone: cliente?.telefone ?? "",
    cpf: cliente?.cpf ?? "",
    foto_perfil: cliente?.foto_perfil ?? "",
    observacoes_tecnicas: cliente?.observacoes_tecnicas ?? "",
  }));
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }
    store.upsertCliente({
      ...parsed.data,
      foto_perfil: parsed.data.foto_perfil || DEFAULT_AVATAR,
      id_cliente: cliente?.id_cliente,
    });
    onClose();
  };

  const onDelete = () => {
    if (!cliente) return;
    if (confirm(`Excluir ${cliente.nome_cliente}? Isso removerá os dossiês e projetos vinculados.`)) {
      store.deleteCliente(cliente.id_cliente);
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={cliente ? "Editar cliente" : "Novo cliente"}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Nome completo" span={2}>
          <TextInput value={form.nome_cliente} onChange={(e) => setForm({ ...form, nome_cliente: e.target.value })} maxLength={120} />
        </Field>
        <Field label="Email">
          <TextInput type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} />
        </Field>
        <Field label="Telefone">
          <TextInput value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} maxLength={40} />
        </Field>
        <Field label="CPF">
          <TextInput value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} maxLength={20} />
        </Field>
        <Field label="Foto de perfil" span={2}>
          <ImagePicker shape="circle" value={form.foto_perfil} onChange={(v) => setForm({ ...form, foto_perfil: v })} label="Enviar foto do dispositivo" />
        </Field>
        <Field label="Observações técnicas" span={2}>
          <TextArea value={form.observacoes_tecnicas} onChange={(e) => setForm({ ...form, observacoes_tecnicas: e.target.value })} maxLength={1000} />
        </Field>
      </div>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      <div className="mt-6 flex items-center justify-between gap-2">
        <div>{cliente && <DangerButton onClick={onDelete}>Excluir</DangerButton>}</div>
        <div className="flex gap-2">
          <GhostButton onClick={onClose}>Cancelar</GhostButton>
          <PrimaryButton onClick={submit}>{cliente ? "Salvar alterações" : "Criar cliente"}</PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}
