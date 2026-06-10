import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, Upload, ImagePlus, Trash2 } from "lucide-react";

export function Modal({ open, onClose, title, children, wide }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className={[
          "bg-card border border-border rounded-xl shadow-2xl flex flex-col max-h-[90vh]",
          wide ? "w-full max-w-4xl" : "w-full max-w-xl",
        ].join(" ")}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-primary rounded-t-xl">
          <h2 className="text-base font-semibold text-primary-foreground">{title}</h2>
          <button onClick={onClose} className="text-primary-foreground/70 hover:text-primary-foreground p-1">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, hint, children, span = 1 }: {
  label: string; hint?: string; children: ReactNode; span?: 1 | 2 | 3;
}) {
  const cls = span === 3 ? "col-span-3" : span === 2 ? "col-span-2" : "col-span-1";
  return (
    <label className={`flex flex-col gap-1.5 ${cls}`}>
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="text-[11px] text-muted-foreground/80 italic">{hint}</span>}
    </label>
  );
}

const inputCls =
  "bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent placeholder:text-muted-foreground/50";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

export function NumberInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="number" {...props} className={`${inputCls} tabular-nums ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={`${inputCls} resize-y min-h-[80px] ${props.className ?? ""}`} />;
}

export function SelectInput<T extends string>({ value, onChange, options }: {
  value: T; onChange: (v: T) => void; options: readonly T[];
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} className={inputCls}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function Toggle({ checked, onChange, label }: {
  checked: boolean; onChange: (v: boolean) => void; label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={[
        "flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors",
        checked ? "bg-accent/10 border-accent text-foreground" : "bg-background border-border text-muted-foreground hover:border-accent/40",
      ].join(" ")}
    >
      <span>{label}</span>
      <span className={[
        "h-5 w-9 rounded-full p-0.5 transition-colors",
        checked ? "bg-accent" : "bg-muted",
      ].join(" ")}>
        <span className={[
          "block h-4 w-4 rounded-full bg-card transition-transform",
          checked ? "translate-x-4" : "translate-x-0",
        ].join(" ")} />
      </span>
    </button>
  );
}

export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-accent text-accent-foreground text-sm font-semibold px-4 py-2.5 hover:opacity-90 disabled:opacity-50 ${props.className ?? ""}`}
    />
  );
}

export function GhostButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card text-foreground text-sm font-medium px-4 py-2.5 hover:border-accent/50 ${props.className ?? ""}`}
    />
  );
}

export function DangerButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 text-destructive text-sm font-medium px-4 py-2.5 hover:bg-destructive/20 ${props.className ?? ""}`}
    />
  );
}

// Image list editor: comma/newline separated URLs
export function ImageListInput({ value, onChange }: {
  value: string[]; onChange: (v: string[]) => void;
}) {
  const [text, setText] = useState(value.join("\n"));
  useEffect(() => setText(value.join("\n")), [value]);
  return (
    <textarea
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split(/\n+/).map((s) => s.trim()).filter(Boolean));
      }}
      rows={3}
      placeholder="Uma URL por linha"
      className={`${inputCls} resize-y min-h-[80px]`}
    />
  );
}

// ---- Device image pickers ----

const MAX_DIM = 1280;
const JPEG_QUALITY = 0.82;

async function fileToCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida"));
      img.onload = () => {
        const ratio = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas indisponível"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ImagePicker({ value, onChange, shape = "square", label = "Selecionar do dispositivo" }: {
  value: string;
  onChange: (v: string) => void;
  shape?: "square" | "circle" | "wide";
  label?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const aspect = shape === "wide" ? "aspect-[16/9]" : "aspect-square";
  const rounded = shape === "circle" ? "rounded-full" : "rounded-lg";

  const pick = async (file?: File | null) => {
    if (!file) return;
    setBusy(true);
    try { onChange(await fileToCompressedDataUrl(file)); }
    catch { /* ignore */ }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  };

  return (
    <div className="flex items-center gap-3">
      <div className={`${aspect} ${rounded} w-24 bg-background border border-border overflow-hidden grid place-items-center text-muted-foreground shrink-0`}>
        {value
          ? <img src={value} alt="" className="h-full w-full object-cover" />
          : <ImagePlus className="h-6 w-6 opacity-60" />}
      </div>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm hover:border-accent/50 disabled:opacity-50"
        >
          <Upload className="h-4 w-4" /> {busy ? "Processando…" : label}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-2 text-xs text-destructive hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remover imagem
          </button>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0])}
      />
    </div>
  );
}

export function MultiImagePicker({ value, onChange }: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const add = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const next = [...value];
      for (const f of Array.from(files)) {
        try { next.push(await fileToCompressedDataUrl(f)); } catch { /* skip */ }
      }
      onChange(next);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };

  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {value.map((src, i) => (
          <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border bg-background">
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 hover:bg-destructive"
              aria-label="Remover"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={busy}
          className="aspect-square rounded-lg border border-dashed border-border hover:border-accent/60 grid place-items-center text-muted-foreground"
        >
          <div className="flex flex-col items-center gap-1 text-xs">
            <ImagePlus className="h-5 w-5" />
            {busy ? "…" : "Adicionar"}
          </div>
        </button>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple
        capture="environment"
        className="hidden"
        onChange={(e) => add(e.target.files)}
      />
    </div>
  );
}
