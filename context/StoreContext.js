
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { Platform } from 'react-native';

// API pública desplegada en Render
export const API_URL = 'https://papeleria-piolin.onrender.com';

const STORAGE_KEY_SALES = 'piolin_pos_sales_v2';

const DEFAULT_CATEGORIES = [
  { id_categoria: 1, nombre: 'Escritura' },
  { id_categoria: 2, nombre: 'Papelería' },
  { id_categoria: 3, nombre: 'Manualidades' },
  { id_categoria: 4, nombre: 'Oficina' },
];

export const CATEGORY_META = {
  1: { icon: 'pencil-outline', color: '#38BDF8' },
  2: { icon: 'book-outline', color: '#FF9500' },
  3: { icon: 'color-palette-outline', color: '#F472B6' },
  4: { icon: 'document-text-outline', color: '#60A5FA' },
};

function parsePriceNumber(val) {
  if (typeof val === 'number') {
    return Number.isNaN(val) ? 0 : val;
  }

  const cleaned = String(val || '0')
    .replace(/[^0-9.,-]/g, '')
    .replace(',', '.');

  const parsed = parseFloat(cleaned);

  return Number.isNaN(parsed) ? 0 : parsed;
}

function normalizeProduct(raw, categoryMap = {}) {
  const idCat = Number(raw.id_categoria || raw.categoria_id || 0);

  const catName =
    typeof raw.categoria === 'string' &&
    Number.isNaN(Number(raw.categoria))
      ? raw.categoria.trim()
      : categoryMap[idCat] || 'Otros';

  const meta = CATEGORY_META[idCat] || {
    icon: raw.icon || 'cube-outline',
    color: raw.color || '#FF9500',
  };

  const precioNum =
    raw.precio_num !== undefined
      ? Number(raw.precio_num)
      : parsePriceNumber(raw.precio);

  return {
    id: raw.id,
    nombre: raw.nombre || 'Producto',
    descripcion: raw.descripcion || '',
    imagen: raw.imagen || null,
    precio: precioNum,
    precioFormateado: `$${precioNum.toFixed(2)}`,
    stock: parseInt(raw.stock, 10) || 0,
    stock_minimo:
      raw.stock_minimo !== undefined && raw.stock_minimo !== null
        ? parseInt(raw.stock_minimo, 10)
        : 5,
    id_categoria: idCat || 1,
    categoria: catName,
    icon: raw.icon || meta.icon,
    color: raw.color || meta.color,
  };
}

function readSalesStorage() {
  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    !window.localStorage
  ) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SALES);
    const parsed = raw ? JSON.parse(raw) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSalesStorage(sales) {
  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    !window.localStorage
  ) {
    return;
  }

  try {
    window.localStorage.setItem(
      STORAGE_KEY_SALES,
      JSON.stringify(sales)
    );
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export const StoreContext = createContext({
  products: [],
  categories: DEFAULT_CATEGORIES,
  salesHistory: [],
  loadingProducts: true,
  productsError: '',
  refreshProducts: async () => {},
  addProduct: async () => ({ success: false }),
  updateProduct: async () => ({ success: false }),
  deleteProduct: async () => ({ success: false }),
  restockProduct: async () => ({ success: false }),
  recordSale: async () => ({ success: false }),
});

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [salesHistory, setSalesHistory] = useState(() =>
    readSalesStorage()
  );
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');

  useEffect(() => {
    writeSalesStorage(salesHistory);
  }, [salesHistory]);

  const refreshProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      setProductsError('');

      const [resCats, resProds] = await Promise.all([
        fetch(`${API_URL}/categorias`).catch(() => null),
        fetch(`${API_URL}/productos`),
      ]);

      let catList = DEFAULT_CATEGORIES;

      if (resCats && resCats.ok) {
        const catsData = await resCats.json();

        if (Array.isArray(catsData) && catsData.length > 0) {
          catList = catsData;
          setCategories(catsData);
        }
      }

      const categoryMap = {};

      catList.forEach((c) => {
        categoryMap[Number(c.id_categoria)] = c.nombre;
      });

      const dataProds = await resProds.json();

      if (Array.isArray(dataProds)) {
        setProducts(
          dataProds.map((p) => normalizeProduct(p, categoryMap))
        );
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.log('Error al cargar productos de MySQL:', error);

      setProductsError(
        'No se pudo conectar con el servidor de Papelería Piolín. Verifica tu conexión a internet e inténtalo nuevamente.'
      );
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const addProduct = useCallback(
    async (payload) => {
      const response = await fetch(`${API_URL}/productos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        await refreshProducts();
      }

      return { ok: response.ok, ...data };
    },
    [refreshProducts]
  );

  const updateProduct = useCallback(
    async (id, payload) => {
      const response = await fetch(`${API_URL}/productos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        await refreshProducts();
      }

      return { ok: response.ok, ...data };
    },
    [refreshProducts]
  );

  const deleteProduct = useCallback(
    async (id) => {
      const response = await fetch(`${API_URL}/productos/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setProducts((prev) =>
          prev.filter((p) => String(p.id) !== String(id))
        );
      }

      return { ok: response.ok, ...data };
    },
    []
  );

  const restockProduct = useCallback(
    async (id, cantidad, idUsuario = 1) => {
      const response = await fetch(`${API_URL}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_producto: id,
          tipo: 'entrada',
          cantidad: parseInt(cantidad, 10) || 0,
          id_usuario: idUsuario,
          motivo: 'Reabastecimiento desde Alertas',
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        await refreshProducts();
      }

      return { ok: response.ok, ...data };
    },
    [refreshProducts]
  );

  const recordSale = useCallback(
    async ({
      items,
      total,
      metodoPago,
      id_usuario = 1,
      cajero = 'Saydi',
    }) => {
      const response = await fetch(`${API_URL}/ventas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            id_producto: i.id,
            cantidad: i.cantidad,
            precio: i.precio,
          })),
          id_usuario,
          metodo_pago: metodoPago,
          total,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        return {
          success: false,
          mensaje: data.mensaje || 'Error al registrar venta',
        };
      }

      await refreshProducts();

      const now = new Date();

      const sale = {
        folio: `PIO-${String(salesHistory.length + 1).padStart(4, '0')}`,
        fecha: now.toLocaleString('es-MX'),
        hora: now.toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        fechaISO: now.toISOString().slice(0, 10),
        cajero,
        items: items.map((i) => ({ ...i })),
        total,
        metodoPago,
      };

      setSalesHistory((prev) => [sale, ...prev]);

      return { success: true, sale };
    },
    [refreshProducts, salesHistory.length]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        salesHistory,
        loadingProducts,
        productsError,
        refreshProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        restockProduct,
        recordSale,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
