import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUser } from "@/contexts/UserContext";
import { EditedTransactionNote } from "@/components/EditedTransactionNote";
import { Input } from "@/components/ui/input";
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subWeeks,
  subMonths,
} from "date-fns";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Building2,
  Loader2,
  Coffee,
  Wallet,
  User,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RefreshCw,
  Filter,
  CalendarIcon,
  ArrowUp,
  ArrowDown,
  Pencil,
  Eye,
  Receipt,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import {
  getTransactionsByCashBox,
  Transaction,
  getCashBoxesByBranch,
  CashBox as CashBoxType,
  getCashBoxStatus,
  TransactionsResponse,
  getTotalTransactions,
  FilterTotals,
  TransactionTypeFilter,
  SortOrder,
  updateTransaction,
  deleteTransaction,
  getTransactionSale,
} from "@/api/CashApi";
import type { SaleRecord } from "@/api/SalesControlapi";
import { cn } from "@/lib/utils";
import { ExportExcelButton } from "@/components/ExportExcelButton";
import { AnularVentaResumen, SaleDetailsContent } from "@/components/SaleDetails";
import { fetchAllPages, parseExcelDate, type ExcelExport } from "@/lib/exportExcel";

// ============================================
// Calendario simple
// ============================================
function SimpleCalendar({
  selected,
  onSelect,
}: {
  selected?: Date;
  onSelect: (date: Date) => void;
}) {
  const [currentDate, setCurrentDate] = useState(selected || new Date());
  const months = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];
  const weekDays = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"];

  const getDaysInMonth = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const handlePrevMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  const handleNextMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);

  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const isSelectedDate = (day: number) => {
    if (!selected) return false;
    return (
      selected.getDate() === day &&
      selected.getMonth() === currentDate.getMonth() &&
      selected.getFullYear() === currentDate.getFullYear()
    );
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-4">
        <Button variant="outline" size="sm" onClick={handlePrevMonth}>
          {"<"}
        </Button>
        <span className="font-medium">
          {months[currentDate.getMonth()]} {currentDate.getFullYear()}
        </span>
        <Button variant="outline" size="sm" onClick={handleNextMonth}>
          {">"}
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-xs font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <div key={index} className="text-center">
            {day !== null ? (
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-8 w-8 p-0 font-normal",
                  isSelectedDate(day) &&
                    "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
                onClick={() =>
                  onSelect(
                    new Date(
                      currentDate.getFullYear(),
                      currentDate.getMonth(),
                      day
                    )
                  )
                }
              >
                {day}
              </Button>
            ) : (
              <div className="h-8 w-8" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// Tarjeta de resumen
// ============================================
function SummaryCard({
  title,
  amount,
  icon: Icon,
  iconColor = "text-primary",
  description,
}: {
  title: string;
  amount: number;
  icon: any;
  iconColor?: string;
  description?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={cn("h-4 w-4", iconColor)} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {new Intl.NumberFormat("es-BO", {
            style: "currency",
            currency: "BOB",
          }).format(amount)}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================
// Tipos locales
// ============================================
type DateFilterType =
  | "today"
  | "yesterday"
  | "thisWeek"
  | "lastWeek"
  | "thisMonth"
  | "lastMonth"
  | "specific"
  | "range"
  | "all";

export function CashBox() {
  const [searchParams] = useSearchParams();
  const { cashBoxId } = useParams<{ cashBoxId: string }>();
  const sucursalId = searchParams.get("sucursal") || "";
  const sucursalNombre = searchParams.get("sucursalNombre") || "principal";
  const cajaNombre = searchParams.get("caja") || "";

  const [transactionsData, setTransactionsData] = useState<TransactionsResponse>(
    {
      transactions: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0,
        totalPages: 0,
      },
    }
  );
  const [cashBoxInfo, setCashBoxInfo] = useState<CashBoxType | null>(null);
  const [cashBoxStatus, setCashBoxStatus] = useState<{
    montoFinal: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // --- Filtros ---
  const [dateFilterType, setDateFilterType] =
    useState<DateFilterType>("today");
  const [specificDate, setSpecificDate] = useState<Date>();
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [selectedType, setSelectedType] =
    useState<TransactionTypeFilter>("all");
  const [selectedEmpleado, setSelectedEmpleado] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [showFilters, setShowFilters] = useState(true);
  const [specificDateOpen, setSpecificDateOpen] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [goToPageInput, setGoToPageInput] = useState<string>("");

  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // --- Edición de movimientos (solo admin) ---
  const { user } = useUser();
  const isAdmin = (user?.rol || "").toLowerCase().trim() === "admin";
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [editMonto, setEditMonto] = useState("");
  const [editDescripcion, setEditDescripcion] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // --- Detalle de venta y eliminación (solo admin) ---
  const [detail, setDetail] = useState<{
    transaction: Transaction;
    sale: SaleRecord;
  } | null>(null);
  const [toDelete, setToDelete] = useState<{
    transaction: Transaction;
    sale: SaleRecord | null;
  } | null>(null);
  const [loadingSaleId, setLoadingSaleId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pageSize] = useState(20);

  const [filterTotals, setFilterTotals] = useState<FilterTotals>({
    totalIngresos: 0,
    totalEgresos: 0,
    totalCaja: 0,
  });

  // Cache acumulado de empleados vistos (para no perder opciones al filtrar)
  const empleadosVistosRef = useRef<Set<string>>(new Set());
  const [empleadosUnicosVersion, setEmpleadosUnicosVersion] = useState(0);

  // Al llegar nuevas transacciones, agregamos los empleados al cache
  useEffect(() => {
    let changed = false;
    transactionsData.transactions.forEach((t) => {
      if (t.empleadoNombre && !empleadosVistosRef.current.has(t.empleadoNombre)) {
        empleadosVistosRef.current.add(t.empleadoNombre);
        changed = true;
      }
    });
    if (changed) setEmpleadosUnicosVersion((v) => v + 1);
  }, [transactionsData.transactions]);

  // Lista de empleados para el Select (union de todos los vistos)
  const empleadosUnicos = useMemo(() => {
    // Aseguramos que se recalculen cuando cambia la versión
    void empleadosUnicosVersion;
    return Array.from(empleadosVistosRef.current)
      .sort((a, b) => a.localeCompare(b))
      .map((nombre) => ({ id: nombre, nombre }));
  }, [empleadosUnicosVersion]);

  // ============================================
  // Construcción de parámetros de fecha (para backend)
  // ============================================
  const getDateParams = useCallback(
    (filterType: DateFilterType) => {
      const today = new Date();

      switch (filterType) {
        case "today":
          return {
            dateFilterType: "specific" as const,
            specificDate: format(today, "yyyy-MM-dd"),
          };
        case "yesterday": {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          return {
            dateFilterType: "specific" as const,
            specificDate: format(yesterday, "yyyy-MM-dd"),
          };
        }
        case "thisWeek":
          return {
            dateFilterType: "range" as const,
            startDate: format(
              startOfWeek(today, { weekStartsOn: 1 }),
              "yyyy-MM-dd"
            ),
            endDate: format(today, "yyyy-MM-dd"),
          };
        case "lastWeek": {
          const lastWeekStart = startOfWeek(subWeeks(today, 1), {
            weekStartsOn: 1,
          });
          const lastWeekEnd = endOfWeek(subWeeks(today, 1), {
            weekStartsOn: 1,
          });
          return {
            dateFilterType: "range" as const,
            startDate: format(lastWeekStart, "yyyy-MM-dd"),
            endDate: format(lastWeekEnd, "yyyy-MM-dd"),
          };
        }
        case "thisMonth":
          return {
            dateFilterType: "range" as const,
            startDate: format(startOfMonth(today), "yyyy-MM-dd"),
            endDate: format(today, "yyyy-MM-dd"),
          };
        case "lastMonth": {
          const lastMonthStart = startOfMonth(subMonths(today, 1));
          const lastMonthEnd = endOfMonth(subMonths(today, 1));
          return {
            dateFilterType: "range" as const,
            startDate: format(lastMonthStart, "yyyy-MM-dd"),
            endDate: format(lastMonthEnd, "yyyy-MM-dd"),
          };
        }
        case "specific":
          if (specificDate) {
            return {
              dateFilterType: "specific" as const,
              specificDate: format(specificDate, "yyyy-MM-dd"),
            };
          }
          break;
        case "range":
          if (startDate && endDate) {
            return {
              dateFilterType: "range" as const,
              startDate: format(startDate, "yyyy-MM-dd"),
              endDate: format(endDate, "yyyy-MM-dd"),
            };
          }
          break;
        case "all":
        default:
          return { dateFilterType: "all" as const };
      }

      return { dateFilterType: "all" as const };
    },
    [specificDate, startDate, endDate]
  );

  // ============================================
  // Filtros completos (fecha + tipo + empleado + orden)
  // ============================================
  const buildFullFilters = useCallback(() => {
    const dateParams = getDateParams(dateFilterType);

    // Validación: si es specific/range y faltan fechas, caemos a "all"
    let normalized = { ...dateParams };
    if (
      (normalized.dateFilterType === "specific" && !normalized.specificDate) ||
      (normalized.dateFilterType === "range" &&
        (!normalized.startDate || !normalized.endDate))
    ) {
      normalized = { dateFilterType: "all" as const };
    }

    return {
      ...normalized,
      type: selectedType,
      empleado: selectedEmpleado,
      sortOrder,
    };
  }, [
    getDateParams,
    dateFilterType,
    selectedType,
    selectedEmpleado,
    sortOrder,
  ]);

  // ============================================
  // Cargar totales (con TODOS los filtros)
  // ============================================
  const cargarTotalesFiltro = useCallback(async () => {
    try {
      if (!cashBoxId || !sucursalId) return;

      const filters = buildFullFilters();
      const totals = await getTotalTransactions({
        cashBoxId: parseInt(cashBoxId),
        ...filters,
      });
      setFilterTotals(totals);
    } catch (err: any) {
      console.error("Error cargando totales:", err);
      setFilterTotals({ totalIngresos: 0, totalEgresos: 0, totalCaja: 0 });
    }
  }, [cashBoxId, sucursalId, buildFullFilters]);

  // ============================================
  // Cargar transacciones (con TODOS los filtros + paginación)
  // ============================================
  const cargarTransacciones = useCallback(
    async (page: number = 1) => {
      try {
        setIsLoading(true);
        setError(null);
        setCurrentPage(page);
        setGoToPageInput("");

        const filters = buildFullFilters();

        const response = await getTransactionsByCashBox(
          parseInt(cashBoxId || "0"),
          filters,
          page,
          pageSize
        );
        setTransactionsData(response);
      } catch (err: any) {
        console.error("Error loading transactions:", err);
        setError(err.message || "No se pudieron cargar las transacciones.");
        toast.error("Error al cargar las transacciones");
      } finally {
        setIsLoading(false);
      }
    },
    [cashBoxId, pageSize, buildFullFilters]
  );

  // ============================================
  // Cargar info de caja
  // ============================================
  const cargarInformacionCaja = useCallback(async () => {
    try {
      if (sucursalId && cashBoxId) {
        const cashBoxes = await getCashBoxesByBranch(parseInt(sucursalId));
        const currentCashBox = cashBoxes.find(
          (c) => c.idCaja.toString() === cashBoxId
        );
        setCashBoxInfo(currentCashBox || null);

        const status = await getCashBoxStatus(parseInt(cashBoxId));
        setCashBoxStatus(status);
      }
    } catch (error) {
      console.error("Error loading cash box info:", error);
      toast.error("No se pudo cargar la información de la caja");
    }
  }, [sucursalId, cashBoxId]);

  const cargarTodo = useCallback(async () => {
    await cargarInformacionCaja();
    await cargarTotalesFiltro();
    await cargarTransacciones(1);
  }, [cargarInformacionCaja, cargarTotalesFiltro, cargarTransacciones]);

  // Carga inicial
  useEffect(() => {
    if (sucursalId && cashBoxId) {
      cargarTodo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sucursalId, cashBoxId]);

  // Recarga cuando cambia cualquier filtro
  useEffect(() => {
    if (sucursalId && cashBoxId) {
      setCurrentPage(1);
      cargarTotalesFiltro();
      cargarTransacciones(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    dateFilterType,
    specificDate,
    startDate,
    endDate,
    selectedType,
    selectedEmpleado,
    sortOrder,
  ]);

  // ============================================
  // Handlers
  // ============================================
  const limpiarFiltros = () => {
    setDateFilterType("today");
    setSpecificDate(undefined);
    setStartDate(undefined);
    setEndDate(undefined);
    setSelectedType("all");
    setSelectedEmpleado("all");
    setSortOrder("desc");
    setCurrentPage(1);
  };

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const handleGoToPage = () => {
    const pageNumber = parseInt(goToPageInput);
    if (
      !isNaN(pageNumber) &&
      pageNumber >= 1 &&
      pageNumber <= (transactionsData.pagination.totalPages || 1)
    ) {
      cargarTransacciones(pageNumber);
    }
    setGoToPageInput("");
  };

  // ============================================
  // Helpers visuales
  // ============================================
  const isLactobar =
    cashBoxInfo?.nombre.toLowerCase().includes("lactobar") ||
    cajaNombre.toLowerCase().includes("lactobar");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-BO", {
      style: "currency",
      currency: "BOB",
    }).format(amount);
  };

  // La fecha viene como "DD/MM/YYYY, HH:MM:SS" (hora Bolivia)
  const isFromToday = (date: string) =>
    date?.startsWith(format(new Date(), "dd/MM/yyyy"));

  const canEditTransaction = (t: Transaction) =>
    !(t.description || "").endsWith("(venta anulada)") &&
    isAdmin &&
    (t.type === "ingreso" || t.type === "egreso") &&
    isFromToday(t.date);

  const abrirEdicion = (t: Transaction) => {
    setEditingTransaction(t);
    setEditMonto(t.amount.toString());
    setEditDescripcion(t.description || "");
  };

  const cerrarEdicion = () => {
    if (isSavingEdit) return;
    setEditingTransaction(null);
  };

  const guardarEdicion = async () => {
    if (!editingTransaction) return;

    const monto = parseFloat(editMonto);
    const descripcion = editDescripcion.trim();

    if (!Number.isFinite(monto) || monto <= 0) {
      toast.error("El monto debe ser mayor a 0");
      return;
    }
    if (!descripcion) {
      toast.error("La descripción no puede estar vacía");
      return;
    }

    const payload: { monto?: number; descripcion?: string } = {};
    if (Math.abs(monto - editingTransaction.amount) >= 0.005)
      payload.monto = monto;
    if (descripcion !== editingTransaction.description)
      payload.descripcion = descripcion;

    if (Object.keys(payload).length === 0) {
      setEditingTransaction(null);
      return;
    }

    try {
      setIsSavingEdit(true);
      await updateTransaction(editingTransaction.idTransaccion, payload);
      toast.success("Movimiento actualizado");
      setEditingTransaction(null);
      await cargarInformacionCaja();
      await cargarTotalesFiltro();
      await cargarTransacciones(currentPage);
    } catch (err: any) {
      toast.error(err.message || "No se pudo editar el movimiento");
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Misma regla que el backend: ingresos/egresos del mes actual (hora Bolivia)
  const canDeleteTransaction = (t: Transaction) => {
    if (!isAdmin || (t.type !== "ingreso" && t.type !== "egreso")) return false;
    const descripcion = t.description || "";
    if (
      descripcion.endsWith("(venta anulada)") ||
      /^Anulación (de abono|venta) #/.test(t.descripcionOriginal || descripcion)
    )
      return false;
    const mesActual = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/La_Paz",
      month: "2-digit",
      year: "numeric",
    }).format(new Date());
    return t.date?.slice(3, 10) === mesActual;
  };

  const cargarVenta = async (t: Transaction) => {
    try {
      setLoadingSaleId(t.idTransaccion);
      return await getTransactionSale(t.idTransaccion);
    } catch (err: any) {
      toast.error(err.message || "No se pudo cargar el detalle de la venta");
      return null;
    } finally {
      setLoadingSaleId(null);
    }
  };

  const abrirDetalle = async (t: Transaction) => {
    const sale = await cargarVenta(t);
    if (sale) setDetail({ transaction: t, sale });
  };

  const abrirEliminacion = async (t: Transaction) => {
    if (!t.esDeVenta) {
      setToDelete({ transaction: t, sale: null });
      return;
    }
    const sale = await cargarVenta(t);
    if (sale) setToDelete({ transaction: t, sale });
  };

  const confirmarEliminacion = async () => {
    if (!toDelete) return;
    try {
      setIsDeleting(true);
      const message = await deleteTransaction(
        toDelete.transaction.idTransaccion
      );
      toast.success(message);
      setToDelete(null);
      setDetail(null);
      // Si era el único registro de la última página, volver a la anterior
      const quedaVacia =
        transactionsData.transactions.length === 1 && currentPage > 1;
      await cargarInformacionCaja();
      await cargarTotalesFiltro();
      await cargarTransacciones(quedaVacia ? currentPage - 1 : currentPage);
    } catch (err: any) {
      toast.error(err.message || "No se pudo eliminar el movimiento");
    } finally {
      setIsDeleting(false);
    }
  };

  const renderAcciones = (t: Transaction) => (
    <div className="flex items-center justify-end gap-1">
      {isAdmin && t.esDeVenta && (
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Ver detalles de la venta"
          aria-label="Ver detalles de la venta"
          disabled={loadingSaleId !== null}
          onClick={() => abrirDetalle(t)}
        >
          {loadingSaleId === t.idTransaccion ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
        </Button>
      )}
      {canEditTransaction(t) && (
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Editar movimiento"
          aria-label="Editar movimiento"
          onClick={() => abrirEdicion(t)}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
      )}
      {canDeleteTransaction(t) && (
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
          title="Eliminar movimiento"
          aria-label="Eliminar movimiento"
          disabled={loadingSaleId !== null}
          onClick={() => abrirEliminacion(t)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );

  const translateTransactionType = (type: string) => {
    const types: { [key: string]: string } = {
      ingreso: "Ingreso",
      egreso: "Egreso",
      apertura: "Apertura",
      cierre: "Cierre",
    };
    return types[type] || type;
  };

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case "ingreso":
        return "bg-green-100 text-green-800 border-green-200";
      case "egreso":
        return "bg-red-100 text-red-800 border-red-200";
      case "apertura":
        return "bg-green-100 text-green-800 border-green-200";
      case "cierre":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getFilterDescription = () => {
    switch (dateFilterType) {
      case "today":
        return "Hoy";
      case "yesterday":
        return "Ayer";
      case "thisWeek":
        return "Esta semana";
      case "lastWeek":
        return "Semana pasada";
      case "thisMonth":
        return "Este mes";
      case "lastMonth":
        return "Mes pasado";
      case "specific":
        return specificDate
          ? format(specificDate, "dd/MM/yyyy")
          : "Fecha específica";
      case "range":
        return startDate && endDate
          ? `${format(startDate, "dd/MM")} - ${format(endDate, "dd/MM/yyyy")}`
          : "Rango";
      case "all":
        return "Todos";
      default:
        return "Seleccionar";
    }
  };

  // ============================================
  // Exportar a Excel (todos los filtros, todas las páginas)
  // ============================================
  const getExcelData = async (): Promise<ExcelExport<Transaction>> => {
    const filters = buildFullFilters();
    const rows = await fetchAllPages<Transaction>(
      async (page) => {
        const res = await getTransactionsByCashBox(
          parseInt(cashBoxId || "0"),
          filters,
          page,
          100
        );
        return { rows: res.transactions, totalPages: res.pagination.totalPages };
      },
      (t) => String(t.idTransaccion)
    );
    const esIngreso = (t: Transaction) =>
      t.type === "ingreso" || t.type === "apertura";
    const nombreCaja = cashBoxInfo?.nombre || cajaNombre;

    return {
      fileName: `Caja_${nombreCaja}`,
      sheetName: "Movimientos",
      title: `Caja ${nombreCaja} - ${sucursalNombre}`,
      filters: [
        // Con fechas incompletas la consulta devuelve todos los períodos
        `Período: ${
          filters.dateFilterType === "all" ? "Todos" : getFilterDescription()
        }`,
        `Tipo: ${
          selectedType === "all" ? "Todos" : translateTransactionType(selectedType)
        }`,
        `Empleado: ${selectedEmpleado === "all" ? "Todos" : selectedEmpleado}`,
      ],
      rows,
      columns: [
        { header: "Fecha", value: (t) => parseExcelDate(t.date), type: "datetime", width: 20 },
        { header: "Tipo", value: (t) => translateTransactionType(t.type), width: 12 },
        { header: "Descripción", value: (t) => t.description, width: 50 },
        { header: "Empleado", value: (t) => t.empleadoNombre || `ID: ${t.usuarioId}`, width: 28 },
        {
          header: "Ingreso (Bs.)",
          value: (t) => (esIngreso(t) ? t.amount : null),
          type: "money",
          total: true,
        },
        {
          header: "Egreso (Bs.)",
          value: (t) => (esIngreso(t) ? null : t.amount),
          type: "money",
          total: true,
        },
      ],
    };
  };

  // ============================================
  // Paginación
  // ============================================
  const PaginationControls = () => {
    const { page, total, totalPages } = transactionsData.pagination;

    if (totalPages <= 1) return null;

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t pt-4 mt-4">
        <div className="text-sm text-muted-foreground order-2 sm:order-1">
          Mostrando {transactionsData.transactions.length} de {total}{" "}
          transacciones
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 order-1 sm:order-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => cargarTransacciones(1)}
            disabled={page === 1}
            className="h-8 w-8 p-0"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => cargarTransacciones(page - 1)}
            disabled={page === 1}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2">
            <span className="text-sm">Pág.</span>
            <Input
              type="number"
              min={1}
              max={totalPages}
              value={goToPageInput}
              onChange={(e) => setGoToPageInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleGoToPage()}
              className="w-16 h-8 text-center text-sm"
              placeholder={page.toString()}
            />
            <span className="text-sm">de {totalPages}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGoToPage}
              disabled={!goToPageInput}
              className="h-8 text-xs"
            >
              Ir
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => cargarTransacciones(page + 1)}
            disabled={page === totalPages}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => cargarTransacciones(totalPages)}
            disabled={page === totalPages}
            className="h-8 w-8 p-0"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  // ============================================
  // Render
  // ============================================
  if (isLoading && !transactionsData.transactions.length) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground capitalize">
              {sucursalNombre}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isLactobar ? (
              <Coffee className="h-6 w-6 text-primary" />
            ) : (
              <Wallet className="h-6 w-6 text-primary" />
            )}
            <h1 className="text-xl md:text-2xl font-bold text-primary">
              Caja {cashBoxInfo?.nombre || cajaNombre}
            </h1>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground">
            {isLactobar
              ? "Gestión de ventas de productos y suplementos"
              : "Gestión de dinero físico en efectivo"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="h-8 md:h-9"
          >
            <Filter className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
            <span className="text-xs md:text-sm">Filtros</span>
          </Button>
          <ExportExcelButton
            getData={getExcelData}
            disabled={isLoading}
            className="h-8 md:h-9 text-xs md:text-sm"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={cargarTodo}
            className="h-8 md:h-9"
          >
            <RefreshCw className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
            <span className="text-xs md:text-sm">Recargar</span>
          </Button>
        </div>
      </div>

      {/* Panel de filtros */}
      {showFilters && (
        <Card>
          <CardContent className="p-3 md:p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-3">
              {/* Período */}
              <div className="space-y-1">
                <Label className="text-[10px] md:text-xs text-muted-foreground">
                  Período
                </Label>
                <Select
                  value={dateFilterType}
                  onValueChange={(v) =>
                    setDateFilterType(v as DateFilterType)
                  }
                >
                  <SelectTrigger className="h-8 md:h-9 text-xs md:text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Hoy</SelectItem>
                    <SelectItem value="yesterday">Ayer</SelectItem>
                    <SelectItem value="thisWeek">Esta semana</SelectItem>
                    <SelectItem value="lastWeek">Semana pasada</SelectItem>
                    <SelectItem value="thisMonth">Este mes</SelectItem>
                    <SelectItem value="lastMonth">Mes pasado</SelectItem>
                    <SelectItem value="specific">Fecha específica</SelectItem>
                    <SelectItem value="range">Rango</SelectItem>
                    <SelectItem value="all">Todos</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Fecha específica */}
              {dateFilterType === "specific" && (
                <div className="space-y-1">
                  <Label className="text-[10px] md:text-xs text-muted-foreground">
                    Fecha
                  </Label>
                  <Popover
                    open={specificDateOpen}
                    onOpenChange={setSpecificDateOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start h-8 md:h-9 text-xs md:text-sm"
                      >
                        <CalendarIcon className="mr-1 h-3 w-3" />
                        {specificDate
                          ? format(specificDate, "dd/MM/yyyy")
                          : "Seleccionar"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <SimpleCalendar
                        selected={specificDate}
                        onSelect={(d) => {
                          setSpecificDate(d);
                          setSpecificDateOpen(false);
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              {/* Rango */}
              {dateFilterType === "range" && (
                <>
                  <div className="space-y-1">
                    <Label className="text-[10px] md:text-xs text-muted-foreground">
                      Desde
                    </Label>
                    <Popover
                      open={startDateOpen}
                      onOpenChange={setStartDateOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start h-8 md:h-9 text-xs md:text-sm"
                        >
                          <CalendarIcon className="mr-1 h-3 w-3" />
                          {startDate
                            ? format(startDate, "dd/MM/yyyy")
                            : "Seleccionar"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <SimpleCalendar
                          selected={startDate}
                          onSelect={(d) => {
                            setStartDate(d);
                            setStartDateOpen(false);
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] md:text-xs text-muted-foreground">
                      Hasta
                    </Label>
                    <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start h-8 md:h-9 text-xs md:text-sm"
                        >
                          <CalendarIcon className="mr-1 h-3 w-3" />
                          {endDate
                            ? format(endDate, "dd/MM/yyyy")
                            : "Seleccionar"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <SimpleCalendar
                          selected={endDate}
                          onSelect={(d) => {
                            setEndDate(d);
                            setEndDateOpen(false);
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </>
              )}

              {/* Tipo */}
              <div className="space-y-1">
                <Label className="text-[10px] md:text-xs text-muted-foreground">
                  Tipo
                </Label>
                <Select
                  value={selectedType}
                  onValueChange={(v) =>
                    setSelectedType(v as TransactionTypeFilter)
                  }
                >
                  <SelectTrigger className="h-8 md:h-9 text-xs md:text-sm">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="ingreso">Ingresos</SelectItem>
                    <SelectItem value="egreso">Egresos</SelectItem>
                    <SelectItem value="apertura">Aperturas</SelectItem>
                    <SelectItem value="cierre">Cierres</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Empleado */}
              {empleadosUnicos.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-[10px] md:text-xs text-muted-foreground">
                    Empleado
                  </Label>
                  <Select
                    value={selectedEmpleado}
                    onValueChange={setSelectedEmpleado}
                  >
                    <SelectTrigger className="h-8 md:h-9 text-xs md:text-sm">
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {empleadosUnicos.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Indicador de filtros activos */}
            {(dateFilterType !== "all" ||
              selectedType !== "all" ||
              selectedEmpleado !== "all") && (
              <div className="mt-3 pt-2 text-[10px] md:text-xs text-muted-foreground border-t flex flex-wrap items-center gap-1">
                <span>Filtros activos:</span>
                <span>{getFilterDescription()}</span>
                {selectedType !== "all" && (
                  <span>
                    • Tipo:{" "}
                    {selectedType === "ingreso"
                      ? "Ingresos"
                      : selectedType === "egreso"
                      ? "Egresos"
                      : selectedType === "apertura"
                      ? "Aperturas"
                      : "Cierres"}
                  </span>
                )}
                {selectedEmpleado !== "all" && (
                  <span>• Empleado: {selectedEmpleado}</span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={limpiarFiltros}
                  className="h-5 px-2 text-[10px] md:text-xs"
                >
                  Limpiar
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <SummaryCard
          title="Total en Caja"
          amount={cashBoxStatus?.montoFinal || 0}
          icon={DollarSign}
          description="Efectivo disponible"
        />
        <SummaryCard
          title={isLactobar ? "Ingresos por ventas" : "Ingresos"}
          amount={filterTotals.totalIngresos}
          icon={TrendingUp}
          iconColor="text-green-600"
          description={`Total ${getFilterDescription().toLowerCase()}`}
        />
        <SummaryCard
          title={isLactobar ? "Egresos por gastos" : "Egresos"}
          amount={filterTotals.totalEgresos}
          icon={TrendingDown}
          iconColor="text-red-600"
          description={`Total ${getFilterDescription().toLowerCase()}`}
        />
      </div>

      {/* Tabla de transacciones */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle className="text-sm md:text-base flex items-center gap-2">
                Detalle de Transacciones
                <Badge variant="secondary" className="text-[10px] md:text-xs">
                  {transactionsData.pagination.total} registros
                </Badge>
              </CardTitle>
              <CardDescription className="text-[10px] md:text-xs">
                Página {transactionsData.pagination.page} de{" "}
                {transactionsData.pagination.totalPages || 1}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleSortOrder}
              className="md:hidden h-8 text-xs self-start"
            >
              {sortOrder === "desc" ? (
                <>
                  <ArrowDown className="h-3 w-3 mr-1" /> Más recientes
                </>
              ) : (
                <>
                  <ArrowUp className="h-3 w-3 mr-1" /> Más antiguas
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-center py-8 text-destructive">{error}</div>
          ) : transactionsData.transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay transacciones para los filtros seleccionados
            </div>
          ) : (
            <>
              {/* Vista móvil: cards */}
              <div className="md:hidden space-y-3">
                {transactionsData.transactions.map((transaction) => {
                  const isPositive =
                    transaction.type === "ingreso" ||
                    transaction.type === "apertura";
                  return (
                    <div
                      key={`card-${transaction.idTransaccion}`}
                      className="border rounded-lg p-3 space-y-2 bg-card"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[10px] text-muted-foreground">
                            {transaction.date}
                          </p>
                          <Badge
                            className={cn(
                              "text-[10px] mt-1",
                              getTransactionTypeColor(transaction.type)
                            )}
                          >
                            {translateTransactionType(transaction.type)}
                          </Badge>
                        </div>
                        <span
                          className={cn(
                            "text-sm font-bold flex-shrink-0",
                            isPositive ? "text-green-600" : "text-red-600"
                          )}
                        >
                          {isPositive ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </span>
                      </div>

                      <div className="border-t pt-2">
                        <p className="text-[10px] uppercase text-muted-foreground font-medium mb-1">
                          Descripción
                        </p>
                        <p className="text-xs break-words">
                          {transaction.description}
                        </p>
                        <EditedTransactionNote
                          edit={transaction}
                          montoActual={transaction.amount}
                          descripcionActual={transaction.description}
                        />
                      </div>

                      <div className="border-t pt-2 flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate flex-1">
                          {transaction.empleadoNombre ||
                            `ID: ${transaction.usuarioId}`}
                        </span>
                        {renderAcciones(transaction)}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Vista desktop: tabla */}
              <div className="hidden md:block overflow-x-auto custom-scrollbar">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="min-w-[100px] text-xs">
                        <div className="flex items-center gap-1">
                          Fecha
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={toggleSortOrder}
                            className="h-6 w-6 p-0 -mr-2"
                          >
                            {sortOrder === "desc" ? (
                              <ArrowDown className="h-3 w-3" />
                            ) : (
                              <ArrowUp className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </TableHead>
                      <TableHead className="min-w-[90px] text-xs">
                        Tipo
                      </TableHead>
                      <TableHead className="min-w-[180px] text-xs">
                        Descripción
                      </TableHead>
                      <TableHead className="min-w-[120px] text-xs">
                        Empleado
                      </TableHead>
                      <TableHead className="min-w-[100px] text-right text-xs">
                        Monto
                      </TableHead>
                      {isAdmin && (
                        <TableHead className="w-[110px] text-right text-xs">
                          Acciones
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactionsData.transactions.map((transaction) => (
                      <TableRow key={transaction.idTransaccion}>
                        <TableCell className="font-mono text-xs">
                          {transaction.date}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              "text-xs",
                              getTransactionTypeColor(transaction.type)
                            )}
                          >
                            {translateTransactionType(transaction.type)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs max-w-[260px] break-words">
                          {transaction.description}
                          <EditedTransactionNote
                            edit={transaction}
                            montoActual={transaction.amount}
                            descripcionActual={transaction.description}
                          />
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3 text-muted-foreground" />
                            {transaction.empleadoNombre ||
                              `ID: ${transaction.usuarioId}`}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={cn(
                              "text-xs font-medium",
                              transaction.type === "ingreso" ||
                                transaction.type === "apertura"
                                ? "text-green-600"
                                : "text-red-600"
                            )}
                          >
                            {transaction.type === "ingreso" ||
                            transaction.type === "apertura"
                              ? "+"
                              : "-"}
                            {formatCurrency(transaction.amount)}
                          </span>
                        </TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            {renderAcciones(transaction)}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <PaginationControls />
            </>
          )}
        </CardContent>
      </Card>

      {/* Diálogo de edición (solo admin) */}
      <Dialog
        open={!!editingTransaction}
        onOpenChange={(open) => !open && cerrarEdicion()}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar movimiento</DialogTitle>
            <DialogDescription>
              {editingTransaction &&
                `${translateTransactionType(editingTransaction.type)} · ${
                  editingTransaction.date
                } · ${editingTransaction.empleadoNombre}`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-monto">Monto (Bs)</Label>
              <Input
                id="edit-monto"
                type="number"
                min="0.01"
                step="0.01"
                value={editMonto}
                onChange={(e) => setEditMonto(e.target.value)}
                disabled={isSavingEdit || editingTransaction?.esDeVenta}
              />
              {editingTransaction?.esDeVenta && (
                <p className="text-xs text-muted-foreground">
                  Este movimiento viene de una venta. El monto se corrige desde
                  Control de Ventas; aquí solo puedes cambiar la descripción.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-descripcion">Descripción</Label>
              <Textarea
                id="edit-descripcion"
                rows={3}
                value={editDescripcion}
                onChange={(e) => setEditDescripcion(e.target.value)}
                disabled={isSavingEdit}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Si cambias el monto, el saldo de la caja se recalcula
              automáticamente.
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={cerrarEdicion}
              disabled={isSavingEdit}
            >
              Cancelar
            </Button>
            <Button onClick={guardarEdicion} disabled={isSavingEdit}>
              {isSavingEdit && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Guardar cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detalles de la venta (solo admin) */}
      <Dialog open={!!detail} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="max-w-[95vw] md:max-w-2xl max-h-[85vh] overflow-y-auto p-4 md:p-6">
          <DialogHeader>
            <DialogTitle className="text-base md:text-lg flex items-center gap-2">
              <Receipt className="h-4 w-4 md:h-5 md:w-5" />
              Detalles de la Venta
            </DialogTitle>
            <DialogDescription className="text-xs md:text-sm">
              Información completa de la transacción
            </DialogDescription>
          </DialogHeader>

          {detail && (
            <div className="space-y-4">
              <SaleDetailsContent sale={detail.sale} />

              {canDeleteTransaction(detail.transaction) && (
                <div className="pt-2 border-t">
                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={() => setToDelete(detail)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Anular esta venta
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmación de eliminación (solo admin) */}
      <Dialog
        open={!!toDelete}
        onOpenChange={(open) => !open && !isDeleting && setToDelete(null)}
      >
        <DialogContent className="max-w-[95vw] md:max-w-md p-4 md:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              {toDelete?.sale ? "Anular Venta" : "Eliminar movimiento"}
            </DialogTitle>
            <DialogDescription className="text-xs md:text-sm">
              {toDelete?.sale
                ? "Este movimiento viene de una venta: se anulará la venta completa. Esta acción no se puede deshacer."
                : "Esta acción no se puede deshacer."}
            </DialogDescription>
          </DialogHeader>

          {toDelete?.sale && <AnularVentaResumen sale={toDelete.sale} />}

          {toDelete && !toDelete.sale && (
            <div className="space-y-3">
              <div className="p-3 bg-muted/30 rounded-lg space-y-1 text-xs md:text-sm">
                <p><span className="text-muted-foreground">Tipo:</span> {translateTransactionType(toDelete.transaction.type)}</p>
                <p><span className="text-muted-foreground">Fecha:</span> {toDelete.transaction.date}</p>
                <p className="break-words"><span className="text-muted-foreground">Descripción:</span> {toDelete.transaction.description}</p>
                <p><span className="text-muted-foreground">Monto:</span> {formatCurrency(toDelete.transaction.amount)}</p>
              </div>
              <p className="text-xs text-muted-foreground">
                El saldo de la caja se recalcula automáticamente.
              </p>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setToDelete(null)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmarEliminacion}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4 mr-2" />
              )}
              {toDelete?.sale ? "Confirmar Anulación" : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Estilos scrollbar */}
      <style>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: hsl(var(--muted-foreground)) hsl(var(--card));
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: hsl(var(--card));
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: hsl(var(--muted-foreground) / 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: hsl(var(--muted-foreground) / 0.5);
        }
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          opacity: 0.5;
        }
      `}</style>
    </div>
  );
}