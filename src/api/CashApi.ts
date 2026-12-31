import axios from "axios";
import type { SaleRecord } from "./SalesControlapi";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

interface BackendCashBox {
  id: number;
  nombre: string;
  sucursal_id: number;
  estado: number;
}

export interface CashBox {
  idCaja: number;
  nombre: string;
  sucursalId: number;
  estado: number;
}

interface BackendBranch {
  id: number;
  nombre: string;
  estado: number;
}

export interface Branch {
  idSucursal: number;
  nombre: string;
  estado: number;
}

interface BackendTransaction {
  id: number;
  caja_id: number;
  tipo: 'ingreso' | 'egreso' | 'apertura' | 'cierre';
  descripcion: string;
  monto: string;
  fecha: string;
  usuario_id: number;
  empleado_nombre: string;
  venta_servicio_id?: number | null;
  venta_producto_id?: number | null;
  editado_por_nombre?: string | null;
  editado_en?: string | null;
  monto_original?: string | null;
  descripcion_original?: string | null;
}

export interface Transaction {
  idTransaccion: number;
  cajaId: number;
  type: 'ingreso' | 'egreso' | 'apertura' | 'cierre';
  description: string;
  amount: number;
  date: string;
  usuarioId: number;
  empleadoNombre: string;
  esDeVenta?: boolean;
  editadoPorNombre?: string | null;
  editadoEn?: string | null;
  montoOriginal?: number | null;
  descripcionOriginal?: string | null;
}

interface BackendCashBoxStatus {
  monto_final: string;
}

export interface CashBoxStatus {
  montoFinal: number;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface FilterTotals {
  totalIngresos: number;
  totalEgresos: number;
  totalCaja: number;
}

export type TransactionTypeFilter =
  | "all"
  | "ingreso"
  | "egreso"
  | "apertura"
  | "cierre";

export type SortOrder = "asc" | "desc";

export interface TransactionsFilters {
  dateFilterType?:
    | "all"
    | "specific"
    | "range"
    | "today"
    | "yesterday"
    | "thisWeek"
    | "lastWeek"
    | "thisMonth"
    | "lastMonth";
  specificDate?: string;
  startDate?: string;
  endDate?: string;
  type?: TransactionTypeFilter;
  empleado?: string;
  sortOrder?: SortOrder;
  page?: number;
  pageSize?: number;
}

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  // El login guarda el token en sessionStorage; localStorage como respaldo
  const token =
    sessionStorage.getItem("token") || localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================
// SUCURSALES
// ============================================
export const getBranches = async (): Promise<Branch[]> => {
  try {
    const response = await api.get<BackendBranch[]>("/cash/branches");
    return response.data.map((branch) => ({
      idSucursal: branch.id,
      nombre: branch.nombre,
      estado: branch.estado,
    }));
  } catch (error) {
    console.error("Error fetching branches:", error);
    throw new Error("No se pudieron cargar las sucursales");
  }
};

// ============================================
// CAJAS POR SUCURSAL
// ============================================
export const getCashBoxesByBranch = async (
  branchId: number
): Promise<CashBox[]> => {
  try {
    const response = await api.get<BackendCashBox[]>(
      `/cash/branches/${branchId}/cashboxes`
    );
    return response.data.map((cashbox) => ({
      idCaja: cashbox.id,
      nombre: cashbox.nombre,
      sucursalId: cashbox.sucursal_id,
      estado: cashbox.estado,
    }));
  } catch (error) {
    console.error("Error fetching cash boxes:", error);
    throw new Error("No se pudieron cargar las cajas");
  }
};

// ============================================
// ESTADO DE CAJA
// ============================================
export const getCashBoxStatus = async (
  cashBoxId: number
): Promise<CashBoxStatus> => {
  try {
    const response = await api.get<BackendCashBoxStatus>(
      `/cash/cashboxes/${cashBoxId}/status`
    );
    return {
      montoFinal: parseFloat(response.data.monto_final),
    };
  } catch (error) {
    console.error("Error fetching cash box status:", error);
    throw new Error("No se pudo cargar el estado de la caja");
  }
};

// ============================================
// MOVIMIENTOS POR CAJA
// ============================================
export const getTransactionsByCashBox = async (
  cashBoxId: number,
  filters: TransactionsFilters = {},
  page: number = 1,
  pageSize: number = 20
): Promise<TransactionsResponse> => {
  try {
    console.log("🔄 Obteniendo transacciones con filtros:", filters, {
      page,
      pageSize,
    });

    const params: any = {
      page,
      pageSize,
    };

    if (filters.dateFilterType) params.dateFilterType = filters.dateFilterType;
    if (filters.specificDate) params.specificDate = filters.specificDate;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.type && filters.type !== "all") params.type = filters.type;
    if (filters.empleado && filters.empleado !== "all")
      params.empleado = filters.empleado;
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;

    const response = await api.get<{
      transactions: BackendTransaction[];
      pagination: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
      };
    }>(`/cash/cashboxes/${cashBoxId}/transactions`, { params });

    console.log(
      `✅ Transacciones obtenidas: ${response.data.transactions.length} registros`
    );
    console.log(
      `📄 Paginación: Página ${response.data.pagination.page} de ${response.data.pagination.totalPages}`
    );

    const processedTransactions = response.data.transactions.map(
      (transaction: BackendTransaction) => ({
        idTransaccion: transaction.id,
        cajaId: transaction.caja_id,
        type: transaction.tipo,
        description: transaction.descripcion,
        amount: parseFloat(transaction.monto),
        date: transaction.fecha, // Se deja tal cual viene de la BD
        usuarioId: transaction.usuario_id,
        empleadoNombre:
          transaction.empleado_nombre || `Usuario ${transaction.usuario_id}`,
        esDeVenta: Boolean(
          transaction.venta_servicio_id || transaction.venta_producto_id
        ),
        editadoPorNombre: transaction.editado_por_nombre ?? null,
        editadoEn: transaction.editado_en ?? null,
        montoOriginal:
          transaction.monto_original != null
            ? parseFloat(transaction.monto_original)
            : null,
        descripcionOriginal: transaction.descripcion_original ?? null,
      })
    );

    return {
      transactions: processedTransactions,
      pagination: response.data.pagination,
    };
  } catch (error: any) {
    console.error("❌ Error fetching transactions:", error);

    if (error.response?.status === 400) {
      throw new Error(error.response.data.error || "Parámetros inválidos");
    }

    throw new Error(
      error.response?.data?.error || "No se pudieron cargar las transacciones"
    );
  }
};

// ============================================
// TOTALES DE MOVIMIENTOS (mismos filtros, sin paginación)
// ============================================
export const getTotalTransactions = async (
  params: {
    cashBoxId: number;
    dateFilterType?: string;
    specificDate?: string;
    startDate?: string;
    endDate?: string;
    type?: TransactionTypeFilter;
    empleado?: string;
  }
): Promise<FilterTotals> => {
  try {
    console.log("📊 Obteniendo totales de transacciones con filtros:", params);

    const searchParams = new URLSearchParams();

    if (params.cashBoxId)
      searchParams.append("cashBoxId", params.cashBoxId.toString());
    if (params.dateFilterType)
      searchParams.append("dateFilterType", params.dateFilterType);
    if (params.specificDate)
      searchParams.append("specificDate", params.specificDate);
    if (params.startDate) searchParams.append("startDate", params.startDate);
    if (params.endDate) searchParams.append("endDate", params.endDate);
    if (params.type && params.type !== "all")
      searchParams.append("type", params.type);
    if (params.empleado && params.empleado !== "all")
      searchParams.append("empleado", params.empleado);

    const response = await api.get<FilterTotals>(
      `/cash/totals?${searchParams.toString()}`
    );

    console.log("✅ Totales de transacciones obtenidos:", response.data);
    return response.data;
  } catch (error: any) {
    console.error(
      "❌ Error fetching transaction totals:",
      error.response?.data || error.message
    );

    return {
      totalIngresos: 0,
      totalEgresos: 0,
      totalCaja: 0,
    };
  }
};

// ============================================
// MOVIMIENTOS DE LACTOBAR
// ============================================
export const getLactobarTransactions = async (
  branchId: number
): Promise<Transaction[]> => {
  try {
    const response = await api.get<BackendTransaction[]>(
      `/cash/branches/${branchId}/lactobar/transactions`
    );

    return response.data.map((transaction: BackendTransaction) => ({
      idTransaccion: transaction.id,
      cajaId: transaction.caja_id,
      type: transaction.tipo,
      description: transaction.descripcion,
      amount: parseFloat(transaction.monto),
      date: transaction.fecha,
      usuarioId: transaction.usuario_id,
      empleadoNombre:
        transaction.empleado_nombre || `Usuario ${transaction.usuario_id}`,
    }));
  } catch (error) {
    console.error("Error fetching lactobar transactions:", error);
    throw new Error("No se pudieron cargar las transacciones del lactobar");
  }
};

// ============================================
// EDITAR MOVIMIENTO DEL DÍA (solo admin)
// ============================================
export const updateTransaction = async (
  transactionId: number,
  data: { monto?: number; descripcion?: string }
): Promise<void> => {
  try {
    await api.put(`/cash/transactions/${transactionId}`, data);
  } catch (error: any) {
    console.error("❌ Error updating transaction:", error);
    throw new Error(
      error.response?.data?.error ||
        error.response?.data?.message ||
        "No se pudo editar el movimiento"
    );
  }
};

// ============================================
// DETALLE DE LA VENTA DE UN MOVIMIENTO (solo admin)
// ============================================
export const getTransactionSale = async (
  transactionId: number
): Promise<SaleRecord> => {
  try {
    const response = await api.get<SaleRecord>(
      `/cash/transactions/${transactionId}/sale`
    );
    return response.data;
  } catch (error: any) {
    console.error("❌ Error fetching transaction sale:", error);
    throw new Error(
      error.response?.data?.error ||
        error.response?.data?.message ||
        "No se pudo cargar el detalle de la venta"
    );
  }
};

// ============================================
// ELIMINAR MOVIMIENTO DEL MES ACTUAL (solo admin)
// Si viene de una venta, se anula la venta completa
// ============================================
export const deleteTransaction = async (
  transactionId: number
): Promise<string> => {
  try {
    const response = await api.delete<{ message: string }>(
      `/cash/transactions/${transactionId}`
    );
    return response.data.message;
  } catch (error: any) {
    console.error("❌ Error deleting transaction:", error);
    throw new Error(
      error.response?.data?.error ||
        error.response?.data?.message ||
        "No se pudo eliminar el movimiento"
    );
  }
};
