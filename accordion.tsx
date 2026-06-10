import { useState } from "react";
import { Modal, Field, TextInput, PrimaryButton, GhostButton, ImagePicker } from "./form-ui";
import { store, useStore } from "@/lib/store";

export function BrandingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const branding = useStore((s) => s.branding);
  const [form, setForm] = useState(branding);

  const save = () => {
    store.setBranding(form);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Personalizar identidade">
      <div className="space-y-5">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">Logo do Geraldiarq</div>
          <ImagePicker
            shape="square"
            value={form.logoUrl}
            onChange={(v) => setForm({ ...form, logoUrl: v })}
            label="Enviar logo"
          />
        </div>

        <div className="border-t border-border pt-5">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">Consultor responsável</div>
          <ImagePicker
            shape="circle"
            value={form.geraldiAvatar}
            onChange={(v) => setForm({ ...form, geraldiAvatar: v })}
            label="Enviar foto do consultor"
          />
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Field label="Nome">
              <TextInput value={form.geraldiName} onChange={(e) => setForm({ ...form, geraldiName: e.target.value })} maxLength={60} />
            </Field>
            <Field label="Cargo">
              <TextInput value={form.geraldiRole} onChange={(e) => setForm({ ...form, geraldiRole: e.target.value })} maxLength={60} />
            </Field>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-border">
        <GhostButton onClick={onClose}>Cancelar</GhostButton>
        <PrimaryButton onClick={save}>Salvar identidade</PrimaryButton>
      </div>
    </Modal>
  );
}
