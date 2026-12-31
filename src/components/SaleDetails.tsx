// Piezas de venta compartidas por Control de Ventas y Caja
import { Badge } from "@/components/ui/badge";
import type { SaleRecord } from "@/api/SalesControlapi";

export function PaymentMethodBadge({ sale }: { sale: SaleRecord }) {
  switch (sale.formaPago) {
    case "efectivo":
      return <Badge className="bg-green-100 text-green-800">Efectivo</Badge>;
    case "qr":
      return (
        <Badge variant="outline" className="bg-blue-100 text-blue-800">
          QR
        </Badge>
      );
    case "mixto":
      return <Badge className="bg-purple-100 text-purple-800">Mixto</Badge>;
    default:
      return null;
  }
}

export function FormatCliente({ cliente }: { cliente: string | undefined }) {
  if (!cliente || cliente.trim() === "") {
    return <span className="text-muted-foreground text-xs">—</span>;
  }
  const clientes = cliente
    .split(",")
    .map((c) => c.trim())
    .filter((c) => c.length > 0);

  if (clientes.length === 1) {
    return <span className="text-xs md:text-sm">{clientes[0]}</span>;
  }
  return (
    <div className="flex flex-col gap-0.5">
      {clientes.map((c, idx) => (
        <div key={idx} className="text-xs md:text-sm flex items-start gap-1">
          <span className="text-muted-foreground">-</span>
          <span>{c}</span>
        </div>
      ))}
    </div>
  );
}

// Contenido del modal "Detalles de la Venta"
export function SaleDetailsContent({ sale }: { sale: SaleRecord }) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-muted/30 rounded-lg text-xs md:text-sm">
        <div className="space-y-1">
          <p><span className="text-muted-foreground">Fecha:</span> {sale.fecha}</p>
          <p><span className="text-muted-foreground">Sucursal:</span> {sale.sucursal}</p>
          <p><span className="text-muted-foreground">Empleado:</span> {sale.empleado}</p>
          {sale.cliente && (
            <div>
              <span className="text-muted-foreground">Cliente(s):</span>
              <div className="mt-1"><FormatCliente cliente={sale.cliente} /></div>
            </div>
          )}
        </div>
        <div className="space-y-1">
          <p><span className="text-muted-foreground">Subtotal:</span> Bs. {sale.subtotal.toFixed(2)}</p>
          <p><span className="text-muted-foreground text-destructive">Descuento:</span> -Bs. {sale.descuento.toFixed(2)}</p>
          <p className="font-bold"><span className="text-muted-foreground">Total:</span> Bs. {sale.total.toFixed(2)}</p>
          <div><span className="text-muted-foreground">Forma pago:</span> <PaymentMethodBadge sale={sale} /></div>
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-sm mb-2">Items:</h4>
        <div className="border rounded-lg p-3 space-y-2">
          {sale.items?.map((item, i) => (
            <div key={i} className="flex justify-between text-xs md:text-sm border-b last:border-0 pb-1 gap-2">
              <span className="break-words">{item.nombre} x{item.cantidad}</span>
              <span className="font-medium flex-shrink-0">Bs. {item.subtotal.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>

      {sale.descuento > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg border border-amber-200 dark:border-amber-800">
          <p className="text-xs md:text-sm text-amber-900 dark:text-amber-100">
            <span className="font-medium">Motivo descuento:</span>{" "}
            {sale.justificacionDescuento || "No especificado"}
          </p>
        </div>
      )}
    </>
  );
}

// Resumen de la venta y de lo que cambia al anularla (diálogo de confirmación)
export function AnularVentaResumen({ sale }: { sale: SaleRecord }) {
  return (
    <div className="space-y-3 text-sm">
      <div className="p-3 bg-muted/30 rounded-lg space-y-1 text-xs md:text-sm">
        <p><span className="text-muted-foreground">Venta #:</span> {sale.id}</p>
        <p><span className="text-muted-foreground">Tipo:</span> {sale.tipo === "producto" ? "Productos" : "Servicios"}</p>
        <p><span className="text-muted-foreground">Fecha:</span> {sale.fecha}</p>
        <p><span className="text-muted-foreground">Total:</span> Bs. {sale.total.toFixed(2)}</p>
      </div>

      <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-xs md:text-sm text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
        <p className="font-medium mb-1">Se realizarán los siguientes cambios:</p>
        <ul className="list-disc list-inside space-y-0.5">
          {sale.tipo === "producto" ? (
            <>
              <li>Se eliminará la venta y su detalle</li>
              <li>Se devolverá el stock de los productos</li>
            </>
          ) : (
            <>
              <li>Se eliminará la venta y su detalle</li>
              <li>Se eliminarán las inscripciones asociadas</li>
              <li>La persona NO se elimina</li>
              {!/pago de deuda|abono/i.test(sale.descripcionDescuento || "") && (
                <li>
                  Si tuvo pagos posteriores de deuda, también se eliminarán y su
                  efectivo se descontará de la caja
                </li>
              )}
            </>
          )}
          {(sale.efectivo || 0) > 0 && (
            <li>Se revertirá Bs. {(sale.efectivo || 0).toFixed(2)} de la caja</li>
          )}
          <li>Se revertirá el uso del cupón (si se usó)</li>
        </ul>
      </div>
    </div>
  );
}
