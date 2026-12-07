"use client";

import Image from "next/image";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

type View = "inicio" | "explorar" | "artesanos" | "carrito" | "taller";
type CheckoutStep = "carrito" | "entrega" | "pago" | "confirmacion";
type SellerSection = "taller" | "ventas" | "perfil";
type SalesPeriod = "day" | "month" | "year";
type IconName =
  | "arrow"
  | "bag"
  | "box"
  | "camera"
  | "check"
  | "chevron"
  | "clock"
  | "close"
  | "heart"
  | "help"
  | "home"
  | "leaf"
  | "minus"
  | "plus"
  | "search"
  | "shop"
  | "sparkle"
  | "truck"
  | "user";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  artisanId: string;
  artisan: string;
  workshop: string;
  description: string;
  image: string;
  stock: number;
};

type CartLine = { productId: string; quantity: number };
type Delivery = {
  name: string;
  phone: string;
  address: string;
  city: string;
};
type BuyerProfile = { name: string; email: string; phone: string };
type AccountRole = "buyer" | "artisan";
type LocalAccount = {
  id: string;
  email: string;
  role: AccountRole;
  passwordSalt: string;
  passwordHash: string;
  buyerProfile?: BuyerProfile;
  artisanId?: string;
};
type Order = {
  id: string;
  createdAt: string;
  items: CartLine[];
  total: number;
  customer: Delivery;
  status: "Por preparar" | "En camino" | "Entregado";
};
type Profile = {
  name: string;
  workshop: string;
  region: string;
  bio: string;
  image?: string;
};
type Artisan = Profile & { id: string; image: string };
type StoreData = {
  products: Product[];
  cart: CartLine[];
  orders: Order[];
  delivery: Delivery;
  buyerProfile: BuyerProfile;
  accounts: LocalAccount[];
  signedInAccountId: string | null;
  artisans: Artisan[];
};

const STORAGE_KEY = "yachai-store-v1";

const startingArtisans: Artisan[] = [
  {
    id: "marianela",
    name: "Marianela",
    workshop: "Mujer Orfebre",
    region: "Tarapacá",
    bio: "Creo joyas únicas que celebran la identidad y la fuerza de las mujeres.",
    image: "/yachai/marianela.png",
  },
  {
    id: "tejedoras-tarapaca",
    name: "Artesanas de Tarapacá",
    workshop: "Taller de Tejedoras",
    region: "Tarapacá",
    bio: "Tejidos tradicionales elaborados con saberes que pasan de una generación a otra.",
    image: "/yachai/manos-telar.png",
  },
];

const emptyProfile: Profile = {
  name: "",
  workshop: "",
  region: "",
  bio: "",
  image: "",
};
const salesMonths = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const startingProducts: Product[] = [
  {
    id: "aros-rostro",
    name: "Aros Rostros del Norte",
    category: "Joyería",
    price: 28900,
    artisanId: "marianela",
    artisan: "Marianela",
    workshop: "Mujer Orfebre",
    description:
      "A los 21 años, Marianela descubrió que la joyería era mucho más que un oficio. Desde 2007 transforma el metal en piezas únicas que llevan el alma y la identidad de Tarapacá.",
    image: "/yachai/aros-rostro.png",
    stock: 4,
  },
  {
    id: "aros-andinos",
    name: "Aros Símbolo Andino",
    category: "Joyería",
    price: 24900,
    artisanId: "marianela",
    artisan: "Marianela",
    workshop: "Mujer Orfebre",
    description:
      "Una pieza inspirada en los símbolos del norte. Hecha a mano con dedicación en el taller de Marianela, en Tarapacá.",
    image: "/yachai/aros-andinos.png",
    stock: 3,
  },
  {
    id: "telar-norte",
    name: "Manos de telar",
    category: "Textil",
    price: 32900,
    artisanId: "tejedoras-tarapaca",
    artisan: "Artesanas de Tarapacá",
    workshop: "Taller de Tejedoras",
    description:
      "Tejido tradicional elaborado con paciencia, color y saberes que pasan de una generación a otra.",
    image: "/yachai/manos-telar.png",
    stock: 2,
  },
];

const initialStore: StoreData = {
  products: startingProducts,
  cart: [],
  orders: [],
  delivery: { name: "", phone: "", address: "", city: "" },
  buyerProfile: { name: "", email: "", phone: "" },
  accounts: [],
  signedInAccountId: null,
  artisans: startingArtisans,
};

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    bag: (
      <>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </>
    ),
    box: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="M3 8v9l9 5 9-5V8M12 13v9" />
      </>
    ),
    camera: (
      <>
        <path d="M4 7h3l2-3h6l2 3h3v13H4V7Z" />
        <circle cx="12" cy="13" r="3" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    heart: <path d="M20.8 8.6c0 4.5-8.8 10-8.8 10S3.2 13.1 3.2 8.6A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.8 2.2Z" />,
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.6 9a2.5 2.5 0 1 1 4.4 1.6c-1.1 1.1-2 1.3-2 3" />
        <path d="M12 17h.01" />
      </>
    ),
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v12h14V9M9 21v-7h6v7" />
      </>
    ),
    leaf: (
      <>
        <path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-7 10-16Z" />
        <path d="M4 21c3-6 7-9 12-12" />
      </>
    ),
    minus: <path d="M5 12h14" />,
    plus: <path d="M12 5v14m-7-7h14" />,
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4 4" />
      </>
    ),
    shop: (
      <>
        <path d="M4 10v10h16V10M3 5h18l-1 5a3 3 0 0 1-5 1 3 3 0 0 1-6 0 3 3 0 0 1-5-1L3 5Z" />
        <path d="M9 20v-6h6v6" />
      </>
    ),
    sparkle: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
      </>
    ),
    truck: (
      <>
        <path d="M3 6h12v12H3zM15 10h4l3 4v4h-7" />
        <circle cx="7.5" cy="18.5" r="1.5" />
        <circle cx="18.5" cy="18.5" r="1.5" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function formatPrice(price: number) {
  return `$${price.toLocaleString("es-CL")}`;
}

function formatLocalDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function capitalizeFirstLetter(value: string) {
  return value.charAt(0).toLocaleUpperCase("es-CL") + value.slice(1);
}

async function hashPassword(password: string, salt: string) {
  const key = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const digest = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new TextEncoder().encode(salt),
      iterations: 120_000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function createPasswordCredentials(password: string) {
  const salt = Array.from(
    window.crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");
  return { passwordSalt: salt, passwordHash: await hashPassword(password, salt) };
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function readStore(): StoreData {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return initialStore;

  const parsed = JSON.parse(stored) as Partial<StoreData> & {
    profile?: Profile;
    artisanProfile?: Profile;
    activeArtisanId?: string;
  };
  const artisanMap = new Map(startingArtisans.map((artisan) => [artisan.id, artisan]));
  const legacyProfile = parsed.artisanProfile ?? parsed.profile;

  if (Array.isArray(parsed.artisans)) {
    parsed.artisans.forEach((artisan) => {
      if (artisan.id) {
        artisanMap.set(artisan.id, {
          ...artisanMap.get(artisan.id),
          ...artisan,
        });
      }
    });
  } else if (legacyProfile) {
    artisanMap.set("marianela", {
      ...startingArtisans[0],
      ...legacyProfile,
      id: "marianela",
    });
  }

  artisanMap.forEach((artisan, id) => {
    if (artisan.image === "/yachai/artesana-digital.png") {
      artisanMap.set(id, { ...artisan, image: "" });
    }
  });

  const legacyActiveArtisanId =
    parsed.activeArtisanId && artisanMap.has(parsed.activeArtisanId)
      ? parsed.activeArtisanId
      : "marianela";
  delete parsed.activeArtisanId;
  const productsById = new Map(startingProducts.map((product) => [product.id, product]));

  if (Array.isArray(parsed.products)) {
    parsed.products.forEach((product) => {
      if (!product.id) return;
      const owner =
        artisanMap.get(product.artisanId) ??
        [...artisanMap.values()].find(
          (artisan) =>
            artisan.name === product.artisan && artisan.workshop === product.workshop,
        ) ??
        artisanMap.get(legacyActiveArtisanId);
      if (!owner) return;
      productsById.set(product.id, {
        ...product,
        artisanId: owner.id,
        artisan: owner.name,
        workshop: owner.workshop,
      });
    });
  }

  const artisans = [...artisanMap.values()];
  const accounts = Array.isArray(parsed.accounts) ? parsed.accounts : [];
  const signedInAccountId =
    accounts.some((account) => account.id === parsed.signedInAccountId)
      ? parsed.signedInAccountId ?? null
      : null;
  const products = [...productsById.values()].map((product) => {
    const owner = artisanMap.get(product.artisanId);
    return owner
      ? { ...product, artisan: owner.name, workshop: owner.workshop }
      : product;
  });

  return {
    ...initialStore,
    ...parsed,
    products,
    cart: Array.isArray(parsed.cart) ? parsed.cart : initialStore.cart,
    orders: Array.isArray(parsed.orders) ? parsed.orders : initialStore.orders,
    delivery: { ...initialStore.delivery, ...parsed.delivery },
    buyerProfile: { ...initialStore.buyerProfile, ...parsed.buyerProfile },
    accounts,
    signedInAccountId,
    artisans,
  };
}

export default function Home() {
  const [store, setStore] = useState<StoreData>(initialStore);
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<View>("inicio");
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>("carrito");
  const [sellerSection, setSellerSection] = useState<SellerSection>("taller");
  const [salesPeriod, setSalesPeriod] = useState<SalesPeriod>("month");
  const [salesDate, setSalesDate] = useState("2000-01-01");
  const [currentSalesYear, setCurrentSalesYear] = useState(2000);
  const [category, setCategory] = useState("Todo");
  const [search, setSearch] = useState("");
  const [artisanFilter, setArtisanFilter] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedArtisan, setSelectedArtisan] = useState<Artisan | null>(null);
  const [showAccount, setShowAccount] = useState(false);
  const [accountRole, setAccountRole] = useState<AccountRole>("buyer");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authForm, setAuthForm] = useState({ email: "", password: "" });
  const [toast, setToast] = useState("");
  const [newImage, setNewImage] = useState("");
  const [productForm, setProductForm] = useState({
    name: "",
    category: "Joyería",
    price: "",
    description: "",
  });
  const [profileForm, setProfileForm] = useState<Profile>(emptyProfile);
  const [buyerProfileForm, setBuyerProfileForm] = useState<BuyerProfile>(
    initialStore.buyerProfile,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const today = new Date();
      setSalesDate(formatLocalDateInput(today));
      setCurrentSalesYear(today.getFullYear());
      try {
        const savedStore = readStore();
        setStore(savedStore);
        const account = savedStore.accounts.find(
          (entry) => entry.id === savedStore.signedInAccountId,
        );
        const signedInArtisan =
          account?.role === "artisan"
            ? savedStore.artisans.find(
                (artisan) => artisan.id === account.artisanId,
              )
            : undefined;
        setProfileForm(signedInArtisan ?? emptyProfile);
        if (signedInArtisan) {
          setSellerSection("taller");
          setView("taller");
        }
        setBuyerProfileForm(savedStore.buyerProfile);
      } catch (error) {
        console.error("No se pudieron leer los datos guardados de YACHAI.", error);
        setToast("No pudimos leer tus datos guardados. Iniciamos una tienda nueva.");
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (error) {
      console.error("No se pudieron guardar los cambios de YACHAI.", error);
      window.setTimeout(
        () => setToast("No pudimos guardar los cambios. Revisa el espacio del navegador."),
        0,
      );
    }
  }, [store, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const cartCount = store.cart.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = store.cart.reduce((total, item) => {
    const product = store.products.find((entry) => entry.id === item.productId);
    return total + (product?.price ?? 0) * item.quantity;
  }, 0);
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("es");
    return store.products.filter((product) => {
      const matchesCategory = category === "Todo" || product.category === category;
      const matchesArtisan =
        artisanFilter === "all" || product.artisanId === artisanFilter;
      const matchesSearch =
        !normalizedSearch ||
        `${product.name} ${product.artisan} ${product.workshop} ${product.category}`
          .toLocaleLowerCase("es")
          .includes(normalizedSearch);
      return matchesCategory && matchesArtisan && matchesSearch;
    });
  }, [artisanFilter, category, search, store.products]);
  const currentAccount =
    store.accounts.find((account) => account.id === store.signedInAccountId) ??
    null;
  const activeArtisan =
    currentAccount?.role === "artisan"
      ? store.artisans.find((artisan) => artisan.id === currentAccount.artisanId)
      : undefined;
  const selectedProductArtisan = selectedProduct
    ? store.artisans.find((artisan) => artisan.id === selectedProduct.artisanId)
    : undefined;
  const selectedArtisanProducts = selectedArtisan
    ? store.products.filter((product) => product.artisanId === selectedArtisan.id)
    : [];
  const featuredArtisan = store.artisans[0];
  const sellerOrders = useMemo(
    () =>
      store.orders
        .map((order) => {
          const items = order.items.filter((line) =>
            store.products.some(
              (product) =>
                product.id === line.productId &&
                product.artisanId === activeArtisan?.id,
            ),
          );
          const total = items.reduce((sum, line) => {
            const product = store.products.find(
              (entry) => entry.id === line.productId,
            );
            return sum + (product?.price ?? 0) * line.quantity;
          }, 0);
          return { ...order, items, total };
        })
        .filter((order) => order.items.length > 0),
    [activeArtisan?.id, store.orders, store.products],
  );
  const [selectedSalesYear, selectedSalesMonth, selectedSalesDay] = salesDate
    .split("-")
    .map(Number);
  const salesMonthIndex = selectedSalesMonth - 1;
  const periodOrders = useMemo(
    () =>
      sellerOrders.filter((order) => {
        const orderDate = new Date(order.createdAt);
        if (Number.isNaN(orderDate.getTime())) return false;
        if (orderDate.getFullYear() !== selectedSalesYear) return false;
        if (salesPeriod === "year") return true;
        if (orderDate.getMonth() !== salesMonthIndex) return false;
        return (
          salesPeriod === "month" ||
          orderDate.getDate() === selectedSalesDay
        );
      }),
    [
      salesMonthIndex,
      salesPeriod,
      selectedSalesDay,
      selectedSalesYear,
      sellerOrders,
    ],
  );
  const salesYears = useMemo(() => {
    const orderYears = sellerOrders
      .map((order) => new Date(order.createdAt).getFullYear())
      .filter((year) => Number.isInteger(year) && year <= currentSalesYear);
    const firstYear = Math.min(currentSalesYear - 5, ...orderYears);
    return Array.from(
      { length: currentSalesYear - firstYear + 1 },
      (_, index) => currentSalesYear - index,
    );
  }, [currentSalesYear, sellerOrders]);
  const salesChartData = useMemo(() => {
    const bucketCount =
      salesPeriod === "day"
        ? 24
        : salesPeriod === "month"
          ? new Date(selectedSalesYear, salesMonthIndex + 1, 0).getDate()
          : 12;

    return Array.from({ length: bucketCount }, (_, index) => {
      const value = periodOrders.reduce((total, order) => {
        const orderDate = new Date(order.createdAt);
        const matchesBucket =
          salesPeriod === "day"
            ? orderDate.getHours() === index
            : salesPeriod === "month"
              ? orderDate.getDate() === index + 1
              : orderDate.getMonth() === index;
        return matchesBucket ? total + order.total : total;
      }, 0);
      const label =
        salesPeriod === "day"
          ? index % 6 === 0
            ? `${String(index).padStart(2, "0")}:00`
            : ""
          : salesPeriod === "month"
            ? (index + 1) % 5 === 0 || index === 0 || index === bucketCount - 1
              ? String(index + 1)
              : ""
            : new Date(selectedSalesYear, index, 1).toLocaleDateString(
                "es-CL",
                { month: "short" },
              );
      const tooltip =
        salesPeriod === "day"
          ? `${String(index).padStart(2, "0")}:00–${String(index).padStart(2, "0")}:59`
          : salesPeriod === "month"
            ? `Día ${index + 1}`
            : new Date(selectedSalesYear, index, 1).toLocaleDateString(
                "es-CL",
                { month: "long" },
              );

      return { label, tooltip, value };
    });
  }, [
    periodOrders,
    salesMonthIndex,
    salesPeriod,
    selectedSalesYear,
  ]);
  const periodRevenue = periodOrders.reduce(
    (total, order) => total + order.total,
    0,
  );
  const periodProductsSold = periodOrders.reduce(
    (total, order) =>
      total +
      order.items.reduce((quantity, item) => quantity + item.quantity, 0),
    0,
  );
  const averageOrderValue =
    periodOrders.length > 0 ? periodRevenue / periodOrders.length : 0;
  const maxSalesBucket = Math.max(
    ...salesChartData.map((point) => point.value),
    0,
  );
  const salesPeriodLabel =
    salesPeriod === "day"
      ? new Date(`${salesDate}T12:00:00`).toLocaleDateString("es-CL", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : salesPeriod === "month"
        ? capitalizeFirstLetter(
            new Date(selectedSalesYear, salesMonthIndex, 1).toLocaleDateString(
              "es-CL",
              {
                month: "long",
                year: "numeric",
              },
            ),
          )
        : String(selectedSalesYear);

  function updateSalesDate(value: string) {
    if (!value) return;
    setSalesDate(
      salesPeriod === "day"
        ? value
        : salesPeriod === "month"
          ? `${value}-01`
          : `${value}-01-01`,
    );
  }

  function navigate(nextView: View) {
    if (currentAccount?.role === "artisan" && nextView !== "taller") {
      setToast("Cierra sesión como artesana para cambiar a la tienda de usuario.");
      return;
    }
    setView(nextView);
    setSelectedProduct(null);
    setSelectedArtisan(null);
    setShowAccount(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openAccount() {
    const account = store.accounts.find(
      (entry) => entry.id === store.signedInAccountId,
    );
    const artisan = account?.artisanId
      ? store.artisans.find((entry) => entry.id === account.artisanId)
      : undefined;
    setProfileForm(artisan ?? emptyProfile);
    setBuyerProfileForm(account?.buyerProfile ?? store.buyerProfile);
    setAccountRole(account?.role ?? "buyer");
    setAuthMode("login");
    setAuthForm({ email: account?.email ?? store.buyerProfile.email, password: "" });
    setShowAccount(true);
  }

  function openWorkshop() {
    if (currentAccount?.role === "artisan") {
      const artisan = store.artisans.find(
        (entry) => entry.id === currentAccount.artisanId,
      );
      if (!artisan) {
        setToast("No encontramos el taller asociado a esta cuenta.");
        return;
      }
      setProfileForm(artisan);
      setSellerSection("taller");
      navigate("taller");
      return;
    }

    if (currentAccount?.role === "buyer") {
      openAccount();
      setToast("Cierra sesión en tu cuenta de usuario para ingresar como artesana.");
      return;
    }

    const savedArtisanAccount = store.accounts.find(
      (account) => account.role === "artisan",
    );
    setAccountRole("artisan");
    setAuthMode(savedArtisanAccount ? "login" : "register");
    setAuthForm({ email: savedArtisanAccount?.email ?? "", password: "" });
    setProfileForm(emptyProfile);
    setShowAccount(true);
  }

  function chooseAccountRole(role: AccountRole) {
    setAccountRole(role);
    const savedEmail =
      authMode === "login"
        ? store.accounts.find((account) => account.role === role)?.email ??
          (role === "buyer" ? store.buyerProfile.email : "")
        : authForm.email || buyerProfileForm.email;
    setAuthForm({ email: savedEmail, password: "" });
    if (role === "artisan") setProfileForm(emptyProfile);
    if (role === "buyer" && authMode === "register" && savedEmail) {
      setBuyerProfileForm((current) => ({ ...current, email: savedEmail }));
    }
  }

  function chooseAuthMode(mode: "login" | "register") {
    setAuthMode(mode);
    setAuthForm((current) => ({
      email:
        mode === "login" && accountRole === "buyer"
          ? buyerProfileForm.email || current.email
          : current.email,
      password: "",
    }));
    if (mode === "register" && accountRole === "buyer" && authForm.email) {
      setBuyerProfileForm((current) => ({ ...current, email: authForm.email }));
    }
    if (mode === "register" && accountRole === "artisan") {
      setProfileForm(emptyProfile);
    }
  }

  function openArtisanProfile(artisan: Artisan | undefined) {
    if (!artisan) {
      setToast("Todavía no hay perfiles de artesanas para mostrar.");
      return;
    }
    setSelectedArtisan(artisan);
  }

  function browseArtisan(artisanId: string) {
    setArtisanFilter(artisanId);
    setCategory("Todo");
    setSearch("");
    navigate("explorar");
  }

  function addToCart(product: Product) {
    setStore((current) => {
      const existing = current.cart.find((line) => line.productId === product.id);
      return {
        ...current,
        cart: existing
          ? current.cart.map((line) =>
              line.productId === product.id
                ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
                : line,
            )
          : [...current.cart, { productId: product.id, quantity: 1 }],
      };
    });
    setSelectedProduct(null);
    setToast("La artesanía se agregó a tu carrito.");
  }

  function updateQuantity(productId: string, change: number) {
    setStore((current) => ({
      ...current,
      cart: current.cart
        .map((line) =>
          line.productId === productId
            ? {
                ...line,
                quantity: Math.min(
                  Math.max(line.quantity + change, 0),
                  current.products.find((product) => product.id === productId)
                    ?.stock ?? 99,
                ),
              }
            : line,
        )
        .filter((line) => line.quantity > 0),
    }));
  }

  function handleDeliveryChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setStore((current) => ({
      ...current,
      delivery: { ...current.delivery, [name]: value },
    }));
  }

  function placeDemoOrder() {
    const order: Order = {
      id: `YC-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      items: store.cart,
      total: cartTotal,
      customer: store.delivery,
      status: "Por preparar",
    };
    setStore((current) => ({
      ...current,
      orders: [order, ...current.orders],
      cart: [],
    }));
    setCheckoutStep("confirmacion");
  }

  function readImageFile(
    event: ChangeEvent<HTMLInputElement>,
    onLoad: (image: string) => void,
  ) {
    const input = event.currentTarget;
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setToast("Elige un archivo de imagen.");
      input.value = "";
      return;
    }
    if (file.size > 1_500_000) {
      setToast("La foto debe pesar menos de 1,5 MB.");
      input.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onLoad(reader.result);
    };
    reader.onerror = () => setToast("No pudimos cargar esa foto. Inténtalo otra vez.");
    reader.readAsDataURL(file);
  }

  function handleProductPhoto(event: ChangeEvent<HTMLInputElement>) {
    readImageFile(event, setNewImage);
  }

  function handleProfilePhoto(event: ChangeEvent<HTMLInputElement>) {
    readImageFile(event, (image) =>
      setProfileForm((current) => ({ ...current, image })),
    );
  }

  function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(productForm.price);
    if (!productForm.name.trim() || !Number.isFinite(price) || price <= 0) {
      setToast("Escribe un nombre y un precio válido.");
      return;
    }
    if (!activeArtisan) {
      setToast("Registra un perfil de artesana antes de publicar productos.");
      return;
    }
    const product: Product = {
      id: `hecho-${Date.now()}`,
      name: productForm.name.trim(),
      category: productForm.category,
      price,
      artisanId: activeArtisan.id,
      artisan: activeArtisan.name,
      workshop: activeArtisan.workshop,
      description:
        productForm.description.trim() ||
        "Una pieza hecha a mano con cariño en nuestro taller.",
      image: newImage || "/yachai/manos-telar.png",
      stock: 1,
    };
    setStore((current) => ({
      ...current,
      products: [product, ...current.products],
    }));
    setProductForm({ name: "", category: "Joyería", price: "", description: "" });
    setNewImage("");
    setToast("¡Tu artesanía ya está en tu tienda!");
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeArtisan) {
      setToast("No encontramos el perfil de artesana que quieres actualizar.");
      return;
    }
    const updatedProfile = {
      ...profileForm,
      name: profileForm.name.trim(),
      workshop: profileForm.workshop.trim(),
      region: profileForm.region.trim(),
      bio: profileForm.bio.trim(),
    };
    setStore((current) => ({
      ...current,
      artisans: current.artisans.map((artisan) =>
        artisan.id === activeArtisan.id
          ? { ...artisan, ...updatedProfile }
          : artisan,
      ),
      products: current.products.map((product) =>
        product.artisanId === activeArtisan.id
          ? {
              ...product,
              artisan: updatedProfile.name,
              workshop: updatedProfile.workshop,
            }
          : product,
      ),
    }));
    setProfileForm(updatedProfile);
    setToast("Tu perfil de artesana quedó guardado.");
  }

  async function loginAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = normalizeEmail(authForm.email);
    if (!email || !authForm.password) {
      setToast("Escribe tu correo y contraseña para ingresar.");
      return;
    }
    const account = store.accounts.find(
      (entry) => entry.email === email && entry.role === accountRole,
    );
    if (!account) {
      setToast("No encontramos una cuenta con ese correo y tipo de perfil.");
      return;
    }
    try {
      const passwordHash = await hashPassword(authForm.password, account.passwordSalt);
      if (passwordHash !== account.passwordHash) {
        setToast("El correo o la contraseña no coinciden.");
        return;
      }
    } catch (error) {
      console.error("No se pudo verificar la cuenta de YACHAI.", error);
      setToast("No pudimos verificar tu cuenta en este navegador.");
      return;
    }

    if (account.role === "artisan") {
      const artisan = store.artisans.find((entry) => entry.id === account.artisanId);
      if (!artisan) {
        setToast("La cuenta existe, pero no encontramos su taller.");
        return;
      }
      setProfileForm(artisan);
      setSellerSection("taller");
      setAuthForm({ email, password: "" });
      setStore((current) => ({
        ...current,
        signedInAccountId: account.id,
      }));
      navigate("taller");
      setToast(`Bienvenida, ${artisan.name}. Ya ingresaste a tu taller.`);
      return;
    }

    const buyerProfile = account.buyerProfile ?? {
      name: "",
      email: account.email,
      phone: "",
    };
    setBuyerProfileForm(buyerProfile);
    setAuthForm({ email, password: "" });
    setStore((current) => ({
      ...current,
      signedInAccountId: account.id,
      buyerProfile,
    }));
    setShowAccount(false);
    setToast(`¡Hola, ${buyerProfile.name || "bienvenida"}! Iniciaste sesión.`);
  }

  async function registerBuyerAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = buyerProfileForm.name.trim();
    const email = normalizeEmail(buyerProfileForm.email);
    const password = authForm.password;
    if (!name || !email || password.length < 8) {
      setToast("Completa tu nombre, correo y una contraseña de 8 caracteres o más.");
      return;
    }
    if (store.accounts.some((account) => account.email === email)) {
      setToast("Ya existe una cuenta con ese correo. Prueba iniciar sesión.");
      return;
    }

    try {
      const credentials = await createPasswordCredentials(password);
      const buyerProfile = {
        ...buyerProfileForm,
        name,
        email,
        phone: buyerProfileForm.phone.trim(),
      };
      const account: LocalAccount = {
        id: `cuenta-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        email,
        role: "buyer",
        ...credentials,
        buyerProfile,
      };
      setStore((current) => ({
        ...current,
        accounts: [...current.accounts, account],
        signedInAccountId: account.id,
        buyerProfile,
        delivery: {
          ...current.delivery,
          name: buyerProfile.name || current.delivery.name,
          phone: buyerProfile.phone || current.delivery.phone,
        },
      }));
      setBuyerProfileForm(buyerProfile);
      setAuthForm({ email, password: "" });
      setShowAccount(false);
      setToast("Tu cuenta de usuario quedó creada en este navegador.");
    } catch (error) {
      console.error("No se pudo crear la cuenta de usuario de YACHAI.", error);
      setToast("No pudimos crear tu cuenta. Inténtalo otra vez.");
    }
  }

  function saveBuyerProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentAccount || currentAccount.role !== "buyer") {
      setToast("Inicia sesión con tu perfil de usuario para editarlo.");
      return;
    }
    const name = buyerProfileForm.name.trim();
    const email = normalizeEmail(buyerProfileForm.email);
    if (!name || !email) {
      setToast("Escribe tu nombre y correo para guardar el perfil.");
      return;
    }
    if (
      store.accounts.some(
        (account) => account.id !== currentAccount.id && account.email === email,
      )
    ) {
      setToast("Ese correo ya está asociado a otra cuenta.");
      return;
    }
    const buyerProfile = { ...buyerProfileForm, name, email };
    setStore((current) => ({
      ...current,
      buyerProfile,
      accounts: current.accounts.map((account) =>
        account.id === currentAccount.id
          ? { ...account, email, buyerProfile }
          : account,
      ),
      delivery: {
        ...current.delivery,
        name: buyerProfile.name || current.delivery.name,
        phone: buyerProfile.phone || current.delivery.phone,
      },
    }));
    setBuyerProfileForm(buyerProfile);
    setToast("Tu perfil de usuario quedó actualizado.");
  }

  async function saveArtisanAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = profileForm.name.trim();
    const workshop = profileForm.workshop.trim();
    const email = normalizeEmail(authForm.email);
    const password = authForm.password;
    if (!name || !workshop || !email || password.length < 8) {
      setToast("Completa los datos de tu taller, correo y una contraseña de 8 caracteres o más.");
      return;
    }
    if (store.accounts.some((account) => account.email === email)) {
      setToast("Ya existe una cuenta con ese correo. Prueba iniciar sesión.");
      return;
    }
    const artisan: Artisan = {
      ...profileForm,
      id: `artesana-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      workshop,
      region: profileForm.region.trim(),
      bio:
        profileForm.bio.trim() ||
        `Artesanía hecha a mano en ${profileForm.region.trim() || "su comunidad"}.`,
      image: profileForm.image ?? "",
    };
    try {
      const credentials = await createPasswordCredentials(password);
      const account: LocalAccount = {
        id: `cuenta-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        email,
        role: "artisan",
        artisanId: artisan.id,
        ...credentials,
      };
      setStore((current) => ({
        ...current,
        artisans: [...current.artisans, artisan],
        accounts: [...current.accounts, account],
        signedInAccountId: account.id,
      }));
      setProfileForm(artisan);
      setAuthForm({ email, password: "" });
      setSellerSection("taller");
      navigate("taller");
      setToast("Tu cuenta y taller quedaron creados en este navegador.");
    } catch (error) {
      console.error("No se pudo crear la cuenta de artesana de YACHAI.", error);
      setToast("No pudimos crear tu cuenta. Inténtalo otra vez.");
    }
  }

  function logoutAccount() {
    const shouldLeaveWorkshop =
      currentAccount?.role === "artisan" && view === "taller";
    setStore((current) => ({ ...current, signedInAccountId: null }));
    setAuthForm({ email: "", password: "" });
    setShowAccount(false);
    if (shouldLeaveWorkshop) {
      setView("inicio");
      setSelectedProduct(null);
      setSelectedArtisan(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setToast("Cerraste sesión en este navegador.");
  }

  function updateOrderStatus(orderId: string) {
    setStore((current) => ({
      ...current,
      orders: current.orders.map((order) => {
        if (order.id !== orderId) return order;
        const status =
          order.status === "Por preparar"
            ? "En camino"
            : order.status === "En camino"
              ? "Entregado"
              : "Entregado";
        return { ...order, status };
      }),
    }));
  }

  const visibleProducts =
    view === "inicio" ? filteredProducts.slice(0, 6) : filteredProducts;
  const latestOrder = store.orders[0];

  return (
    <main
      className={
        hydrated
          ? view === "taller"
            ? "app-shell seller-app"
            : "app-shell"
          : "app-shell app-hydrating"
      }
      aria-busy={!hydrated}
    >
      <div className="sticky-header">
        <header className={view === "taller" ? "topbar artisan-topbar" : "topbar"}>
          <button
            className="brand-button"
            onClick={() => {
              if (view === "taller") setSellerSection("taller");
              else navigate("inicio");
            }}
            aria-label={view === "taller" ? "YACHAI, mi taller" : "YACHAI, inicio"}
          >
            <Image
              src="/yachai/logo-beige.png"
              alt="YACHAI, sabiduría en tus manos"
              width={172}
              height={70}
              priority
              unoptimized
            />
          </button>
          {view === "taller" ? (
            <nav className="main-nav artisan-main-nav" aria-label="Navegación de artesana">
              <button className={sellerSection === "taller" ? "nav-link active" : "nav-link"} onClick={() => setSellerSection("taller")}><Icon name="shop" size={19} /> Mi taller</button>
              <button className={sellerSection === "ventas" ? "nav-link active" : "nav-link"} onClick={() => setSellerSection("ventas")}><Icon name="box" size={19} /> Ventas</button>
              <button className={sellerSection === "perfil" ? "nav-link active" : "nav-link"} onClick={() => setSellerSection("perfil")}><Icon name="user" size={19} /> Mi perfil</button>
              <button className="nav-link" onClick={() => { setSellerSection("perfil"); setToast("Escríbenos a ayuda@yachai.cl. ¡Estamos para acompañarte!"); }}><Icon name="help" size={19} /> Soporte</button>
            </nav>
          ) : (
            <nav className="main-nav" aria-label="Navegación principal">
              <button className={view === "inicio" ? "nav-link active" : "nav-link"} onClick={() => navigate("inicio")}><Icon name="home" size={19} /> Tienda</button>
              <button className={view === "explorar" ? "nav-link active" : "nav-link"} onClick={() => { setArtisanFilter("all"); navigate("explorar"); }}><Icon name="shop" size={19} /> Artesanías</button>
              <button className={view === "artesanos" ? "nav-link active" : "nav-link"} onClick={() => navigate("artesanos")}><Icon name="heart" size={19} /> Artesanos</button>
              <button className="nav-link" onClick={() => setToast("Escríbenos a ayuda@yachai.cl. ¡Estamos para acompañarte!")}><Icon name="help" size={19} /> Soporte</button>
            </nav>
          )}
          {view === "taller" ? (
            <div className="seller-actions">
              <button className="header-help account-trigger" onClick={openAccount} aria-label="Cuenta de artesana">
                <Icon name="user" size={20} />
              </button>
            </div>
          ) : (
            <div className="customer-actions">
              <button className="header-help seller-cart-link" onClick={() => { setCheckoutStep("carrito"); navigate("carrito"); }} aria-label={`Carrito, ${cartCount} productos`}>
                <Image className="header-cart-icon" src="/yachai/icono-carrito.png" alt="" width={26} height={26} unoptimized /><span>Carrito</span>
                {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
              </button>
              <button className="header-help account-trigger" onClick={openAccount} aria-label="Crear o editar mi perfil">
                <Icon name="user" size={19} />
                <span>Mi perfil</span>
              </button>
            </div>
          )}
        </header>

        <div className="announcement">
          <Icon name="leaf" size={17} />
          <span>Hecho con cariño. Comprado con sentido.</span>
        </div>
      </div>

      {view === "inicio" && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow"><Icon name="sparkle" size={17} /> Hecho a mano, hecho con historia</span>
              <h1>Sabiduría<br />en tus <em>manos.</em></h1>
              <p>Artesanías únicas creadas por manos con toda una vida de saberes.</p>
              <div className="hero-actions">
                <button className="button button-primary" onClick={() => { setArtisanFilter("all"); navigate("explorar"); }}>
                  <Icon name="shop" /> Ver artesanías
                </button>
                <button className="button button-outline" onClick={() => openArtisanProfile(featuredArtisan)}>
                  <Icon name="heart" /> Conocer a {featuredArtisan?.name ?? "una artesana"}
                </button>
              </div>
              <div className="hero-note">
                <span className="note-icon"><Icon name="check" size={18} /></span>
                <span>Compra segura y pago de prueba.<br /><strong>Sin datos bancarios reales.</strong></span>
              </div>
            </div>
            <div className="hero-background">
              <Image
                src="/yachai/manos-telar.png"
                alt="Manos expertas tejiendo en un telar tradicional"
                fill
                priority
                sizes="100vw"
                unoptimized
              />
              <div className="hero-picture-tag">
                <span className="tag-flower">✿</span>
                <span><strong>Oficios que florecen</strong><small>Conoce a quien lo creó</small></span>
              </div>
            </div>
            <div className="hero-pattern" aria-hidden="true">
              <Image src="/yachai/patron-verde.png" alt="" fill sizes="160px" unoptimized />
            </div>
          </section>

          <section className="home-shortcuts" aria-label="Accesos rápidos">
            <div className="home-shortcuts-inner">
              <button className="home-shortcut" onClick={() => { setArtisanFilter("all"); navigate("explorar"); }}>
                <Image src="/yachai/icono-bolsa.png" alt="" width={42} height={42} unoptimized />
                <span>Tienda</span>
              </button>
              <button className="home-shortcut" onClick={() => navigate("artesanos")}>
                <Image src="/yachai/icono-personas.png" alt="" width={42} height={42} unoptimized />
                <span>Artesanos</span>
              </button>
              <button className="home-shortcut" onClick={() => document.getElementById("artisan-story")?.scrollIntoView({ behavior: "smooth" })}>
                <Image src="/yachai/icono-corazon.png" alt="" width={42} height={42} unoptimized />
                <span>Quiénes somos</span>
              </button>
              <button className="home-shortcut" onClick={() => { setCheckoutStep("carrito"); navigate("carrito"); }}>
                <Image src="/yachai/icono-carrito.png" alt="" width={42} height={42} unoptimized />
                <span>Carrito</span>
              </button>
            </div>
          </section>

          <ProductSection
            title="Piezas con historia"
            subtitle="Cada compra mantiene vivos nuestros oficios."
            products={visibleProducts}
            onSelect={setSelectedProduct}
            onAdd={addToCart}
            onMore={() => { setArtisanFilter("all"); navigate("explorar"); }}
          />

          <section className="artisan-directory-section page-section" id="artisan-story">
            <div className="section-heading section-heading-row">
              <div>
                <span className="eyebrow">Personas, no solo productos</span>
                <h2>Conoce a nuestras artesanas</h2>
                <p>{store.artisans.length} talleres comparten aquí sus oficios e historias.</p>
              </div>
              {store.artisans.length > 4 && (
                <button className="text-button desktop-more" onClick={() => navigate("artesanos")}>
                  Ver todas <Icon name="arrow" size={18} />
                </button>
              )}
            </div>
            <ArtisanGrid
              artisans={store.artisans.slice(0, 4)}
              products={store.products}
              onSelect={setSelectedArtisan}
              onShop={browseArtisan}
            />
            {store.artisans.length > 4 && (
              <button className="button button-outline mobile-more" onClick={() => navigate("artesanos")}>
                Ver todas las artesanas <Icon name="arrow" />
              </button>
            )}
          </section>

          <section className="seller-callout">
            <div className="callout-icon"><Icon name="shop" size={29} /></div>
            <div><h2>¿Tienes un oficio para compartir?</h2><p>Tu experiencia también merece un espacio.</p></div>
            <button className="button button-light" onClick={openWorkshop}>Visita mi taller digital <Icon name="arrow" /></button>
          </section>
        </>
      )}

      {view === "explorar" && (
        <section className="page-section explore-page">
          <div className="section-heading explore-heading">
            <div>
              <span className="eyebrow"><Icon name="sparkle" size={17} /> Hecho con historia</span>
              <h1>Artesanías únicas</h1>
              <p>Encuentra una pieza especial y conoce a quien la creó.</p>
            </div>
            <div className="search-field">
              <Icon name="search" size={21} />
              <input aria-label="Buscar artesanías" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar una artesanía" />
            </div>
          </div>
          <div className="catalog-filters">
            <div className="category-list" aria-label="Filtrar por tipo">
              {["Todo", "Joyería", "Textil", "Cerámica", "Madera"].map((item) => (
                <button key={item} className={category === item ? "category-chip selected" : "category-chip"} onClick={() => setCategory(item)}>{item}</button>
              ))}
            </div>
            <label className="artisan-filter-field">
              Taller
              <select value={artisanFilter} onChange={(event) => setArtisanFilter(event.target.value)}>
                <option value="all">Todos los talleres</option>
                {store.artisans.map((artisan) => (
                  <option value={artisan.id} key={artisan.id}>{artisan.workshop} · {artisan.name}</option>
                ))}
              </select>
            </label>
          </div>
          {visibleProducts.length ? (
            <ProductGrid products={visibleProducts} onSelect={setSelectedProduct} onAdd={addToCart} />
          ) : (
            <div className="empty-state"><span className="empty-icon"><Icon name="search" size={30} /></span><h2>No encontramos piezas</h2><p>Prueba otra búsqueda o restablece los filtros.</p><button className="button button-outline" onClick={() => { setSearch(""); setCategory("Todo"); setArtisanFilter("all"); }}>Ver todas</button></div>
          )}
          <div className="artisan-strip">
            <div className="artisan-strip-avatars" aria-hidden="true">
              {store.artisans.slice(0, 3).map((artisan) => (
                artisan.image ? (
                  <Image src={artisan.image} alt="" width={56} height={56} key={artisan.id} unoptimized />
                ) : null
              ))}
            </div>
            <p><strong>Una comunidad de {store.artisans.length} talleres</strong><br />Conoce a las artesanas que crean cada pieza.</p>
            <button className="text-button" onClick={() => navigate("artesanos")}>Ver artesanas <Icon name="arrow" size={18} /></button>
          </div>
        </section>
      )}

      {view === "artesanos" && (
        <section className="page-section artisan-directory-page">
          <div className="section-heading">
            <span className="eyebrow"><Icon name="heart" size={17} /> Personas, no solo productos</span>
            <h1>Conoce a las artesanas</h1>
            <p>{store.artisans.length} talleres comparten aquí sus oficios e historias.</p>
          </div>
          <ArtisanGrid
            artisans={store.artisans}
            products={store.products}
            onSelect={setSelectedArtisan}
            onShop={browseArtisan}
          />
        </section>
      )}

      {view === "carrito" && (
        <section className="page-section checkout-page">
          <div className="section-heading">
            <span className="eyebrow"><Icon name="bag" size={17} /> Tu compra, paso a paso</span>
            <h1>{checkoutStep === "confirmacion" ? "¡Muchas gracias!" : "Mi carrito"}</h1>
            {checkoutStep !== "confirmacion" && <p>Unos pocos pasos y tu pieza estará en camino.</p>}
          </div>
          {checkoutStep !== "confirmacion" && <CheckoutProgress step={checkoutStep} />}

          {checkoutStep === "carrito" && (
            <div className="checkout-layout">
              <div className="cart-panel">
                {store.cart.length ? store.cart.map((line) => {
                  const product = store.products.find((entry) => entry.id === line.productId);
                  if (!product) return null;
                  return (
                    <div className="cart-item" key={line.productId}>
                      <div className="cart-thumb"><Image src={product.image} alt={product.name} fill sizes="100px" unoptimized /></div>
                      <div className="cart-item-info"><strong>{product.name}</strong><span>{product.workshop}</span><b>{formatPrice(product.price)}</b></div>
                      <div className="quantity-control">
                        <button aria-label={`Quitar una unidad de ${product.name}`} onClick={() => updateQuantity(product.id, -1)}><Icon name="minus" size={18} /></button>
                        <span>{line.quantity}</span>
                        <button aria-label={`Agregar una unidad de ${product.name}`} onClick={() => updateQuantity(product.id, 1)}><Icon name="plus" size={18} /></button>
                      </div>
                    </div>
                  );
                }) : (
                  <div className="empty-state cart-empty"><span className="empty-icon"><Icon name="bag" size={30} /></span><h2>Tu carrito está vacío</h2><p>Las piezas hechas a mano te esperan.</p><button className="button button-primary" onClick={() => navigate("explorar")}><Icon name="shop" /> Explorar artesanías</button></div>
                )}
              </div>
              {store.cart.length > 0 && <OrderSummary total={cartTotal} actionLabel="Continuar con la entrega" onAction={() => setCheckoutStep("entrega")} />}
            </div>
          )}

          {checkoutStep === "entrega" && (
            <div className="checkout-layout">
              <form className="form-panel" onSubmit={(event) => { event.preventDefault(); setCheckoutStep("pago"); }}>
                <h2><span className="step-number">1</span> ¿Dónde te enviamos tu pedido?</h2>
                <p className="form-intro">Cuéntanos a quién y dónde llegará tu artesanía.</p>
                <div className="form-grid">
                  <label>Nombre y apellido<input required name="name" autoComplete="name" value={store.delivery.name} onChange={handleDeliveryChange} placeholder="Ej. Ana Pérez" /></label>
                  <label>Teléfono<input required name="phone" type="tel" autoComplete="tel" value={store.delivery.phone} onChange={handleDeliveryChange} placeholder="+56 9 1234 5678" /></label>
                  <label className="full-field">Dirección<input required name="address" autoComplete="street-address" value={store.delivery.address} onChange={handleDeliveryChange} placeholder="Calle, número y departamento" /></label>
                  <label className="full-field">Ciudad o comuna<input required name="city" autoComplete="address-level2" value={store.delivery.city} onChange={handleDeliveryChange} placeholder="Ej. Iquique" /></label>
                </div>
                <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setCheckoutStep("carrito")}>Volver al carrito</button><button type="submit" className="button button-primary">Seguir al pago <Icon name="arrow" /></button></div>
              </form>
              <OrderSummary total={cartTotal} compact />
            </div>
          )}

          {checkoutStep === "pago" && (
            <div className="checkout-layout">
              <div className="form-panel payment-panel">
                <h2><span className="step-number">2</span> Pago de demostración</h2>
                <div className="demo-payment">
                  <span className="demo-payment-icon"><Icon name="check" size={27} /></span>
                  <div><strong>Prueba tu compra sin riesgos</strong><p>Este prototipo no cobra dinero. No ingreses datos de tarjetas ni información bancaria.</p></div>
                </div>
                <div className="payment-receipt">
                  <span><Icon name="truck" size={20} /> Envío a {store.delivery.city || "tu ciudad"}</span>
                  <span><Icon name="box" size={20} /> {cartCount} {cartCount === 1 ? "pieza hecha a mano" : "piezas hechas a mano"}</span>
                </div>
                <div className="form-actions"><button className="button button-outline" onClick={() => setCheckoutStep("entrega")}>Volver a entrega</button><button className="button button-primary" onClick={placeDemoOrder}>Simular pago y crear pedido <Icon name="check" /></button></div>
              </div>
              <OrderSummary total={cartTotal} compact />
            </div>
          )}

          {checkoutStep === "confirmacion" && (
            <div className="confirmation-card">
              <div className="confirmation-mark"><Icon name="check" size={37} /></div>
              <span className="eyebrow">Pedido de demostración creado</span>
              <h2>Tu compra ya está en buenas manos.</h2>
              <p>El pedido <strong>{latestOrder?.id}</strong> quedó guardado en este dispositivo. La artesana ya puede verlo en Mis ventas.</p>
              <div className="confirmation-detail"><span>Estado</span><strong><Icon name="clock" size={18} /> Por preparar</strong></div>
              <div className="confirmation-actions"><button className="button button-primary" onClick={() => navigate("explorar")}><Icon name="shop" /> Seguir explorando</button></div>
              <small>Pago simulado. No se realizó ningún cobro.</small>
            </div>
          )}
        </section>
      )}

      {view === "taller" && (
        <div className="seller-dashboard">
          <aside className="workshop-sidebar">
            <div className="sidebar-logo">
              <Image src="/yachai/logo-beige.png" alt="YACHAI" width={142} height={59} unoptimized />
            </div>
            <div className="sidebar-profile">
              {activeArtisan?.image ? (
                <Image
                  className="sidebar-profile-photo"
                  src={activeArtisan.image}
                  alt=""
                  width={74}
                  height={74}
                  unoptimized
                />
              ) : (
                <span
                  className="sidebar-profile-photo sidebar-profile-photo-empty"
                  aria-label="Sin foto de perfil"
                />
              )}
              <div><strong>{activeArtisan?.name ?? "Artesana"}</strong><span>Mi taller digital</span></div>
            </div>
            <nav className="sidebar-nav" aria-label="Mi espacio de artesana">
              <button className={sellerSection === "taller" ? "sidebar-link selected" : "sidebar-link"} onClick={() => setSellerSection("taller")}><Icon name="shop" /> Mi taller digital</button>
              <button className={sellerSection === "ventas" ? "sidebar-link selected" : "sidebar-link"} onClick={() => setSellerSection("ventas")}><Icon name="box" /> Mis ventas <span>{sellerOrders.length}</span></button>
              <button className={sellerSection === "perfil" ? "sidebar-link selected" : "sidebar-link"} onClick={() => setSellerSection("perfil")}><Icon name="user" /> Mi perfil</button>
              <button className="sidebar-link" onClick={() => { setSellerSection("perfil"); setToast("Escríbenos a ayuda@yachai.cl. ¡Estamos para acompañarte!"); }}><Icon name="help" /> Ayuda</button>
            </nav>
            <div className="sidebar-ornament" aria-hidden="true"><Image src="/yachai/icono-personas.png" alt="" width={54} height={45} unoptimized /></div>
          </aside>
          <section className="page-section workshop-page">
          <div className="workshop-welcome">
            <div className="workshop-welcome-copy">
              <span className="eyebrow"><Icon name="sparkle" size={17} /> Mi espacio YACHAI</span>
              <h1>Hola, {activeArtisan?.name ?? "artesana"}.</h1>
              
            </div>
            {activeArtisan?.image ? (
              <Image
                className="workshop-welcome-photo"
                src={activeArtisan.image}
                alt={`Foto de perfil de ${activeArtisan.name}`}
                width={204}
                height={132}
                unoptimized
              />
            ) : (
              <span className="workshop-welcome-photo-empty" aria-hidden="true" />
            )}
          </div>

          {sellerSection === "taller" && (
            <div className="studio-layout">
              <form className="form-panel product-form" onSubmit={createProduct}>
                <span className="eyebrow">Comparte lo que sabes hacer</span>
                <h2>Agregar una artesanía</h2>
                <p className="form-intro">Completa los datos de tu pieza. Puedes agregar una foto.</p>
                <label>Nombre de la artesanía<input required value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} placeholder="Ej. Aros flor del desierto" /></label>
                <div className="form-grid">
                  <label>Tipo de artesanía<select value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })}><option>Joyería</option><option>Textil</option><option>Cerámica</option><option>Madera</option><option>Otro</option></select></label>
                  <label>Precio en pesos<input required min="1" type="number" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} placeholder="Ej. 15000" /></label>
                </div>
                <label>Cuéntanos sobre tu pieza<textarea rows={3} value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} placeholder="¿Cómo la hiciste? ¿Qué la inspira?" /></label>
                <label className="upload-field">
                  <span className="upload-preview">{newImage ? <Image src={newImage} alt="Vista previa de la foto" fill sizes="80px" unoptimized /> : <Icon name="camera" size={26} />}</span>
                  <span><strong>Agregar una foto</strong><small>JPG o PNG · Máximo 1,5 MB</small></span>
                  <input type="file" accept="image/*" onChange={handleProductPhoto} />
                </label>
                <button className="button button-primary wide-button" type="submit"><Icon name="plus" /> Publicar artesanía</button>
              </form>
            </div>
          )}

          {sellerSection === "ventas" && (
            <div className="sales-area">
              <div className="sales-dashboard-heading">
                <div>
                  <span className="eyebrow">Dashboard de ventas</span>
                  <h2>Resumen de ventas</h2>
                  <p>Consulta el rendimiento de tu taller por día, mes o año.</p>
                </div>
                <div className="sales-dashboard-filters">
                  <div className="sales-period-tabs" role="group" aria-label="Período de ventas">
                    {([
                      ["day", "Diario"],
                      ["month", "Mensual"],
                      ["year", "Anual"],
                    ] as const).map(([period, label]) => (
                      <button
                        key={period}
                        type="button"
                        className={salesPeriod === period ? "sales-period-tab selected" : "sales-period-tab"}
                        aria-pressed={salesPeriod === period}
                        onClick={() => setSalesPeriod(period)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="sales-date-filter">
                    <span>
                      {salesPeriod === "day"
                        ? "Selecciona un día"
                        : salesPeriod === "month"
                          ? "Selecciona un mes"
                          : "Selecciona un año"}
                    </span>
                    {salesPeriod === "year" ? (
                      <select
                        id="sales-date-filter"
                        aria-label="Año de ventas"
                        value={String(selectedSalesYear)}
                        onChange={(event) => updateSalesDate(event.target.value)}
                      >
                        {salesYears.map((year) => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    ) : salesPeriod === "month" ? (
                      <div className="sales-month-filter">
                        <select
                          aria-label="Mes de ventas"
                          value={selectedSalesMonth}
                          onChange={(event) =>
                            setSalesDate(
                              `${selectedSalesYear}-${String(event.target.value).padStart(2, "0")}-01`,
                            )
                          }
                        >
                          {salesMonths.map((month, index) => (
                            <option key={month} value={index + 1}>
                              {capitalizeFirstLetter(month)}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="Año de ventas"
                          value={selectedSalesYear}
                          onChange={(event) =>
                            setSalesDate(
                              `${event.target.value}-${String(selectedSalesMonth).padStart(2, "0")}-01`,
                            )
                          }
                        >
                          {salesYears.map((year) => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <input
                        id="sales-date-filter"
                        aria-label="Fecha de ventas"
                        lang="es-CL"
                        type="date"
                        value={salesDate}
                        onChange={(event) => updateSalesDate(event.target.value)}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="sales-metrics-grid">
                <article className="sales-metric-card sales-metric-primary">
                  <span>Ingresos registrados</span>
                  <strong>{formatPrice(periodRevenue)}</strong>
                  <small>{salesPeriodLabel}</small>
                </article>
                <article className="sales-metric-card">
                  <span>Pedidos</span>
                  <strong>{periodOrders.length}</strong>
                  <small>En el período seleccionado</small>
                </article>
                <article className="sales-metric-card">
                  <span>Productos vendidos</span>
                  <strong>{periodProductsSold}</strong>
                  <small>Unidades en pedidos</small>
                </article>
                <article className="sales-metric-card">
                  <span>Promedio por pedido</span>
                  <strong>{formatPrice(averageOrderValue)}</strong>
                  <small>En el período seleccionado</small>
                </article>
              </div>

              <section className="sales-chart-panel" aria-label="Gráfico de ventas">
                <div className="sales-chart-heading">
                  <div>
                    <h3>
                      {salesPeriod === "day"
                        ? "Ventas por hora"
                        : salesPeriod === "month"
                          ? "Ventas por día"
                          : "Ventas por mes"}
                    </h3>
                    <p>{salesPeriodLabel}</p>
                  </div>
                  <span className="sales-chart-total">{formatPrice(periodRevenue)}</span>
                </div>
                <div className="sales-chart-scroll">
                  <div
                    className="sales-chart-bars"
                    style={{
                      gridTemplateColumns: `repeat(${salesChartData.length}, minmax(22px, 1fr))`,
                    }}
                  >
                    {salesChartData.map((point, index) => (
                      <div
                        className="sales-chart-column"
                        key={`${salesPeriod}-${index}`}
                        role="img"
                        aria-label={`${point.tooltip}: ${formatPrice(point.value)}`}
                        title={`${point.tooltip}: ${formatPrice(point.value)}`}
                      >
                        <div className="sales-chart-track">
                          <span
                            className="sales-chart-bar"
                            style={{
                              height:
                                maxSalesBucket === 0
                                  ? "0%"
                                  : `${Math.max((point.value / maxSalesBucket) * 100, point.value > 0 ? 5 : 0)}%`,
                            }}
                          />
                        </div>
                        <small>{point.label || "\u00a0"}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <div className="sales-orders-heading">
                <div>
                  <span className="eyebrow">Actividad del taller</span>
                  <h3>Pedidos de {salesPeriodLabel}</h3>
                </div>
                <span>{periodOrders.length} {periodOrders.length === 1 ? "pedido" : "pedidos"}</span>
              </div>
              {periodOrders.length ? (
                <div className="orders-list">{periodOrders.map((order) => (
                  <article className="order-card" key={order.id}>
                    <div className="order-main">
                      <div className="order-icon"><Icon name="box" size={24} /></div>
                      <div className="order-info"><strong>Pedido {order.id}</strong><span>{new Date(order.createdAt).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })} · {order.customer.name}</span><span>{order.items.map((line) => `${line.quantity} × ${store.products.find((product) => product.id === line.productId)?.name ?? "Artesanía"}`).join(", ")}</span></div>
                    </div>
                    <div className="order-aside"><strong>{formatPrice(order.total)}</strong><span className={`status-pill status-${order.status === "Entregado" ? "done" : order.status === "En camino" ? "shipping" : "pending"}`}><i />{order.status}</span><small>Pago de prueba</small>{order.status !== "Entregado" && <button className="text-button" onClick={() => updateOrderStatus(order.id)}>{order.status === "Por preparar" ? "Marcar en camino" : "Marcar entregado"} <Icon name="chevron" size={17} /></button>}</div>
                  </article>
                ))}</div>
              ) : (
                <div className="empty-state sales-empty">
                  <span className="empty-icon"><Icon name="box" size={30} /></span>
                  <h2>{sellerOrders.length ? "No hay ventas en este período" : "Tu primera venta comienza aquí"}</h2>
                  <p>
                    {sellerOrders.length
                      ? "Elige otro día, mes o año para consultar tus pedidos."
                      : "Cuando tus artesanías reciban pedidos, podrás revisar aquí tus ingresos y actividad."}
                  </p>
                </div>
              )}
            </div>
          )}

          {sellerSection === "perfil" && (
            <div className="profile-layout">
              <form className="form-panel profile-form" onSubmit={saveProfile}>
                <span className="eyebrow">Tu historia importa</span><h2>Mi perfil</h2><p className="form-intro">Cuéntales quién eres y qué haces.</p>
                <label className="upload-field profile-photo-upload">
                  <span className="upload-preview profile-photo-preview">
                    {profileForm.image ? (
                      <Image
                        src={profileForm.image}
                        alt="Vista previa de la foto de perfil"
                        fill
                        sizes="57px"
                        unoptimized
                      />
                    ) : (
                      <Icon name="camera" size={24} />
                    )}
                  </span>
                  <span>
                    <strong>{profileForm.image ? "Cambiar foto de perfil" : "Agregar foto de perfil"}</strong>
                    <small>JPG o PNG · Máximo 1,5 MB. Puedes dejarlo en blanco.</small>
                  </span>
                  <input type="file" accept="image/*" aria-label="Subir foto de perfil" onChange={handleProfilePhoto} />
                </label>
                {profileForm.image && (
                  <button
                    className="text-button profile-remove-photo"
                    type="button"
                    onClick={() =>
                      setProfileForm((current) => ({ ...current, image: "" }))
                    }
                  >
                    Quitar foto de perfil
                  </button>
                )}
                <label>Tu nombre<input required value={profileForm.name} onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })} /></label>
                <label>Nombre de tu taller<input required value={profileForm.workshop} onChange={(event) => setProfileForm({ ...profileForm, workshop: event.target.value })} /></label>
                <label>Región<input value={profileForm.region} onChange={(event) => setProfileForm({ ...profileForm, region: event.target.value })} /></label>
                <label>Tu historia<textarea rows={4} value={profileForm.bio} onChange={(event) => setProfileForm({ ...profileForm, bio: event.target.value })} /></label>
                <button className="button button-primary" type="submit"><Icon name="check" /> Guardar mi perfil</button>
              </form>
              <aside className="help-panel">
                <span className="help-panel-icon"><Icon name="help" size={28} /></span><h2>Estamos para ayudarte</h2><p>Si necesitas apoyo con tu tienda, tus fotos o tus ventas, aquí tienes una mano amiga.</p>
                <div className="help-contact"><strong><Icon name="clock" size={19} /> Atención cercana</strong><span>Lunes a viernes · 9:00 a 18:00</span></div>
                <button className="button button-outline wide-button" onClick={() => setToast("Escríbenos a ayuda@yachai.cl. ¡Estamos para acompañarte!")}>Pedir ayuda <Icon name="arrow" /></button>
              </aside>
            </div>
          )}
          </section>
        </div>
      )}

      <footer className="site-footer">
        <Image src="/yachai/logo-beige.png" alt="YACHAI" width={132} height={54} unoptimized />
        <p>Sabiduría en tus manos.</p>
        <span>Un encuentro entre generaciones, oficios y comunidad.</span>
      </footer>

      {selectedProduct && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelectedProduct(null)}>
          <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label="Cerrar" onClick={() => setSelectedProduct(null)}><Icon name="close" /></button>
            <div className="modal-photo"><Image src={selectedProduct.image} alt={selectedProduct.name} fill sizes="(max-width: 760px) 90vw, 45vw" unoptimized /></div>
            <div className="modal-copy">
              <span className="eyebrow">{selectedProduct.category} · Hecho a mano</span>
              <h2 id="product-modal-title">{selectedProduct.name}</h2>
              <p className="modal-workshop">Creada por <strong>{selectedProduct.artisan}</strong> · {selectedProduct.workshop}</p>
              <p>{selectedProduct.description}</p>
              {selectedProductArtisan && (
                <div className="artisan-mini">
                  {selectedProductArtisan.image ? (
                    <Image src={selectedProductArtisan.image} alt={selectedProductArtisan.name} width={52} height={52} unoptimized />
                  ) : (
                    <span className="artisan-mini-photo-empty" aria-hidden="true" />
                  )}
                  <span>
                    <strong>{selectedProductArtisan.name} · {selectedProductArtisan.workshop}</strong>
                    <button className="text-button" onClick={() => { setSelectedProduct(null); openArtisanProfile(selectedProductArtisan); }}>
                      Conocer su perfil <Icon name="arrow" size={17} />
                    </button>
                  </span>
                </div>
              )}
              <div className="modal-buy">
                <strong>{formatPrice(selectedProduct.price)}</strong>
                <button className="button button-primary" onClick={() => addToCart(selectedProduct)}><Icon name="bag" /> Agregar al carrito</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {selectedArtisan && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelectedArtisan(null)}>
          <section className="artisan-modal" role="dialog" aria-modal="true" aria-labelledby="artisan-modal-title" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label="Cerrar" onClick={() => setSelectedArtisan(null)}><Icon name="close" /></button>
            <div className="artisan-modal-photo">
              {selectedArtisan.image ? (
                <Image src={selectedArtisan.image} alt={selectedArtisan.name} fill sizes="(max-width: 760px) 90vw, 38vw" unoptimized />
              ) : (
                <span className="artisan-modal-photo-empty" aria-hidden="true" />
              )}
            </div>
            <div className="artisan-modal-copy">
              <span className="eyebrow">{selectedArtisan.workshop} · {selectedArtisan.region || "YACHAI"}</span>
              <h2 id="artisan-modal-title">Conoce a {selectedArtisan.name}</h2>
              <p>{selectedArtisan.bio || "Artesanía hecha a mano con dedicación y saberes propios."}</p>
              <p>{selectedArtisanProducts.length} {selectedArtisanProducts.length === 1 ? "artesanía publicada" : "artesanías publicadas"} en su taller.</p>
              <button className="button button-primary" onClick={() => browseArtisan(selectedArtisan.id)}>
                Ver sus artesanías <Icon name="arrow" />
              </button>
            </div>
          </section>
        </div>
      )}

      {showAccount && (
        <div className="modal-backdrop" role="presentation" onClick={() => setShowAccount(false)}>
          <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-modal-title" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label="Cerrar" onClick={() => setShowAccount(false)}><Icon name="close" /></button>
            <Image className="account-logo" src="/yachai/logo-verde.png" alt="YACHAI" width={132} height={54} unoptimized />
            <span className="eyebrow">Tu espacio, a tu manera</span>
            <h2 id="account-modal-title">
              {currentAccount
                ? "Tu cuenta YACHAI"
                : authMode === "login"
                  ? "Ingresa a tu cuenta"
                  : "Crea tu cuenta"}
            </h2>
            {currentAccount ? (
              <div className="account-session">
                {currentAccount.role === "buyer" ? (
                  <>
                    <p>Sesión iniciada como usuario. Puedes actualizar tus datos de compra.</p>
                    <form className="account-form" onSubmit={saveBuyerProfile}>
                      <label>Nombre y apellido<input required autoComplete="name" value={buyerProfileForm.name} onChange={(event) => setBuyerProfileForm({ ...buyerProfileForm, name: event.target.value })} /></label>
                      <label>Correo electrónico<input required type="email" autoComplete="email" value={buyerProfileForm.email} onChange={(event) => setBuyerProfileForm({ ...buyerProfileForm, email: event.target.value })} /></label>
                      <label>Teléfono<input type="tel" autoComplete="tel" value={buyerProfileForm.phone} onChange={(event) => setBuyerProfileForm({ ...buyerProfileForm, phone: event.target.value })} placeholder="+56 9 1234 5678" /></label>
                      <button className="button button-primary wide-button" type="submit"><Icon name="check" /> Guardar perfil</button>
                    </form>
                  </>
                ) : (
                  <>
                    <p>
                      Sesión iniciada como artesana:{" "}
                      <strong>{store.artisans.find((artisan) => artisan.id === currentAccount.artisanId)?.workshop ?? "Mi taller"}</strong>.
                    </p>
                    <button className="button button-primary wide-button" onClick={openWorkshop}>
                      <Icon name="shop" /> Ir a mi taller
                    </button>
                  </>
                )}
                <button className="button button-outline wide-button" onClick={logoutAccount}>Cerrar sesión</button>
              </div>
            ) : (
              <>
                <div className="account-role-switch" role="tablist" aria-label="Tipo de perfil">
                  <button role="tab" aria-selected={accountRole === "buyer"} className={accountRole === "buyer" ? "selected" : ""} onClick={() => chooseAccountRole("buyer")}><Icon name="bag" /> Soy usuario</button>
                  <button role="tab" aria-selected={accountRole === "artisan"} className={accountRole === "artisan" ? "selected" : ""} onClick={() => chooseAccountRole("artisan")}><Icon name="shop" /> Soy artesana</button>
                </div>
                <div className="account-mode-switch" role="tablist" aria-label="Acceso a la cuenta">
                  <button role="tab" aria-selected={authMode === "login"} className={authMode === "login" ? "selected" : ""} onClick={() => chooseAuthMode("login")}>Ingresar</button>
                  <button role="tab" aria-selected={authMode === "register"} className={authMode === "register" ? "selected" : ""} onClick={() => chooseAuthMode("register")}>Crear cuenta</button>
                </div>
                <form
                  className="account-form"
                  onSubmit={
                    authMode === "login"
                      ? loginAccount
                      : accountRole === "buyer"
                        ? registerBuyerAccount
                        : saveArtisanAccount
                  }
                >
                  {authMode === "login" ? (
                    <>
                      <p>Ingresa con el correo y la contraseña de tu cuenta de YACHAI.</p>
                      <label>Correo electrónico<input required type="email" autoComplete="username" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} placeholder="tu@correo.cl" /></label>
                      <label>Contraseña<input required type="password" autoComplete="current-password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} placeholder="Tu contraseña" /></label>
                      <button className="button button-primary wide-button" type="submit"><Icon name="user" /> {accountRole === "artisan" ? "Ingresar a mi taller" : "Ingresar como usuario"}</button>
                    </>
                  ) : accountRole === "buyer" ? (
                    <>
                      <p>Crea tu perfil para guardar tus datos y hacer compras de prueba.</p>
                      <label>Nombre y apellido<input required autoComplete="name" value={buyerProfileForm.name} onChange={(event) => setBuyerProfileForm({ ...buyerProfileForm, name: event.target.value })} placeholder="Ej. Ana Pérez" /></label>
                      <label>Correo electrónico<input required type="email" autoComplete="email" value={buyerProfileForm.email} onChange={(event) => setBuyerProfileForm({ ...buyerProfileForm, email: event.target.value })} placeholder="ana@correo.cl" /></label>
                      <label>Teléfono<input type="tel" autoComplete="tel" value={buyerProfileForm.phone} onChange={(event) => setBuyerProfileForm({ ...buyerProfileForm, phone: event.target.value })} placeholder="+56 9 1234 5678" /></label>
                      <label>Contraseña<input required type="password" minLength={8} autoComplete="new-password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} placeholder="Mínimo 8 caracteres" /></label>
                      <button className="button button-primary wide-button" type="submit"><Icon name="check" /> Crear cuenta de usuario</button>
                    </>
                  ) : (
                    <>
                      <p>Registra tu taller y crea el acceso para administrar tus artesanías.</p>
                      <label>Tu nombre<input required value={profileForm.name} onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })} placeholder="Ej. María" /></label>
                      <label>Nombre de tu taller<input required value={profileForm.workshop} onChange={(event) => setProfileForm({ ...profileForm, workshop: event.target.value })} placeholder="Ej. Tejidos del norte" /></label>
                      <label>Región<input value={profileForm.region} onChange={(event) => setProfileForm({ ...profileForm, region: event.target.value })} placeholder="Ej. Tarapacá" /></label>
                      <label>Cuéntanos qué haces<textarea rows={3} value={profileForm.bio} onChange={(event) => setProfileForm({ ...profileForm, bio: event.target.value })} placeholder="Describe brevemente tu oficio" /></label>
                      <label>Correo electrónico<input required type="email" autoComplete="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} placeholder="tu@correo.cl" /></label>
                      <label>Contraseña<input required type="password" minLength={8} autoComplete="new-password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} placeholder="Mínimo 8 caracteres" /></label>
                      <button className="button button-primary wide-button" type="submit"><Icon name="shop" /> Crear cuenta y abrir mi taller</button>
                    </>
                  )}
                  <p className="account-local-note">Prototipo: cuenta y contraseña solo en este navegador. No uses una contraseña real.</p>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {toast && <div className="toast-message" role="status"><Icon name="check" size={20} />{toast}</div>}
    </main>
  );
}

function ProductSection({
  title,
  subtitle,
  products,
  onSelect,
  onAdd,
  onMore,
}: {
  title: string;
  subtitle: string;
  products: Product[];
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
  onMore: () => void;
}) {
  return (
    <section className="page-section product-section">
      <div className="section-heading section-heading-row"><div><span className="eyebrow">Elegidas con cariño</span><h2>{title}</h2><p>{subtitle}</p></div><button className="text-button desktop-more" onClick={onMore}>Ver todas <Icon name="arrow" size={18} /></button></div>
      <ProductGrid products={products} onSelect={onSelect} onAdd={onAdd} />
      <button className="button button-outline mobile-more" onClick={onMore}>Ver todas las artesanías <Icon name="arrow" /></button>
    </section>
  );
}

function ArtisanGrid({
  artisans,
  products,
  onSelect,
  onShop,
}: {
  artisans: Artisan[];
  products: Product[];
  onSelect: (artisan: Artisan) => void;
  onShop: (artisanId: string) => void;
}) {
  return (
    <div className="artisan-grid">
      {artisans.map((artisan) => {
        const productCount = products.filter(
          (product) => product.artisanId === artisan.id,
        ).length;
        return (
          <article className="artisan-card" key={artisan.id}>
            <button
              className="artisan-card-photo"
              onClick={() => onSelect(artisan)}
              aria-label={`Conocer a ${artisan.name}`}
            >
              {artisan.image ? (
                <Image
                  src={artisan.image}
                  alt={artisan.name}
                  fill
                  sizes="(max-width: 680px) 90vw, (max-width: 1000px) 45vw, 30vw"
                  unoptimized
                />
              ) : (
                <span className="artisan-card-photo-empty" aria-hidden="true" />
              )}
              <span className="artisan-card-count">
                {productCount} {productCount === 1 ? "pieza" : "piezas"}
              </span>
            </button>
            <div className="artisan-card-copy">
              <span className="eyebrow">{artisan.region || "Chile"}</span>
              <button
                className="artisan-card-title"
                onClick={() => onSelect(artisan)}
              >
                <h2>{artisan.name}</h2>
              </button>
              <p className="artisan-card-workshop">{artisan.workshop}</p>
              <p className="artisan-card-bio">
                {artisan.bio || "Artesanía hecha a mano con dedicación."}
              </p>
              <div className="artisan-card-actions">
                <button
                  className="button button-outline"
                  onClick={() => onSelect(artisan)}
                >
                  Su historia
                </button>
                <button
                  className="button button-primary"
                  onClick={() => onShop(artisan.id)}
                >
                  Ver taller <Icon name="arrow" size={17} />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ProductGrid({
  products,
  onSelect,
  onAdd,
}: {
  products: Product[];
  onSelect: (product: Product) => void;
  onAdd: (product: Product) => void;
}) {
  return (
    <div className="product-grid">
      {products.map((product, index) => (
        <article className="product-card" key={product.id}>
          <button className={`product-image product-tone-${index % 3}`} onClick={() => onSelect(product)} aria-label={`Conocer ${product.name}`}>
            <Image src={product.image} alt={product.name} fill sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 30vw" unoptimized />
            <span className="product-badge">{product.category}</span>
          </button>
          <div className="product-card-copy">
            <span className="product-maker">{product.workshop} · {product.artisan}</span>
            <button className="product-name" onClick={() => onSelect(product)}>{product.name}</button>
            <div className="product-card-bottom"><strong>{formatPrice(product.price)}</strong><button className="add-product-button" onClick={() => onAdd(product)} aria-label={`Agregar ${product.name} al carrito`}><Icon name="plus" size={20} /></button></div>
            <button className="product-story-link" onClick={() => onSelect(product)}>Conocer la pieza <Icon name="arrow" size={16} /></button>
          </div>
        </article>
      ))}
    </div>
  );
}

function OrderSummary({ total, actionLabel, onAction, compact = false }: { total: number; actionLabel?: string; onAction?: () => void; compact?: boolean }) {
  return (
    <aside className={compact ? "order-summary compact-summary" : "order-summary"}>
      <h2>Resumen de compra</h2><div className="summary-line"><span>Artesanías</span><span>{formatPrice(total)}</span></div><div className="summary-line"><span>Envío</span><span className="shipping-free">Por coordinar</span></div><div className="summary-total"><strong>Total</strong><strong>{formatPrice(total)}</strong></div><p><Icon name="check" size={17} /> Pago simulado, sin cobros reales</p>
      {actionLabel && onAction && <button className="button button-primary wide-button" onClick={onAction}>{actionLabel} <Icon name="arrow" /></button>}
    </aside>
  );
}

function CheckoutProgress({ step }: { step: CheckoutStep }) {
  const steps = ["carrito", "entrega", "pago"];
  const activeIndex = steps.indexOf(step);
  return <ol className="checkout-progress">{[["carrito", "Carrito"], ["entrega", "Entrega"], ["pago", "Pago"]].map(([key, label], index) => <li className={index <= activeIndex ? "progress-active" : ""} key={key}><span>{index < activeIndex ? <Icon name="check" size={16} /> : index + 1}</span>{label}</li>)}</ol>;
}
