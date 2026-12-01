import { useState } from "react";
import { FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/UserContext";
import { useToast } from "@/hooks/use-toast";
import { downloadExcel, type ExcelExport } from "@/lib/exportExcel";

interface ExportExcelButtonProps {
  /** Reúne los datos con los filtros vigentes al momento del clic */
  getData: () => ExcelExport | Promise<ExcelExport>;
  disabled?: boolean;
  className?: string;
}

export function ExportExcelButton({
  getData,
  disabled,
  className,
}: ExportExcelButtonProps) {
  const [exporting, setExporting] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await getData();
      if (data.rows.length === 0) {
        toast({
          title: "Sin datos",
          description: "No hay registros para exportar con los filtros elegidos",
        });
        return;
      }
      await downloadExcel(data);
      toast({
        title: "Excel generado",
        description: `${data.rows.length} registro(s) exportado(s)`,
      });
    } catch (error: any) {
      console.error("Error exportando a Excel:", error);
      toast({
        title: "Error",
        description: error?.message || "No se pudo generar el Excel",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  // La exportación es exclusiva del administrador
  if (user?.rol !== "admin") return null;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={disabled || exporting}
      className={className}
      title="Exportar a Excel según los filtros elegidos"
    >
      {exporting ? (
        <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin flex-shrink-0" />
      ) : (
        <FileSpreadsheet className="h-3.5 w-3.5 mr-1 flex-shrink-0" />
      )}
      <span className="truncate">Excel</span>
    </Button>
  );
}
