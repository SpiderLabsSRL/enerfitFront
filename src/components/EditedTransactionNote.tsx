import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EditInfo {
  editadoPorNombre?: string | null;
  editadoEn?: string | null;
  montoOriginal?: number | null;
  descripcionOriginal?: string | null;
}

interface Props {
  edit: EditInfo;
  montoActual: number;
  descripcionActual: string;
  className?: string;
}

const formatBs = (n: number) => `Bs. ${n.toFixed(2)}`;

/** Aviso de que un movimiento de caja fue modificado (y por quién). */
export function EditedTransactionNote({
  edit,
  montoActual,
  descripcionActual,
  className,
}: Props) {
  if (!edit.editadoPorNombre && !edit.editadoEn) return null;

  const cambioMonto =
    edit.montoOriginal != null &&
    Math.abs(edit.montoOriginal - montoActual) >= 0.005;
  const cambioDescripcion =
    edit.descripcionOriginal != null &&
    edit.descripcionOriginal !== descripcionActual;

  return (
    <div
      className={cn(
        "mt-1 rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
        className
      )}
    >
      <p className="flex items-center gap-1 font-medium">
        <Pencil className="h-3 w-3 flex-shrink-0" />
        Modificado por {edit.editadoPorNombre || "un administrador"}
        {edit.editadoEn ? ` · ${edit.editadoEn}` : ""}
      </p>
      {cambioMonto && (
        <p>Monto original: {formatBs(edit.montoOriginal as number)}</p>
      )}
      {cambioDescripcion && (
        <p className="break-words">
          Descripción original: “{edit.descripcionOriginal}”
        </p>
      )}
    </div>
  );
}
