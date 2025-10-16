import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';

// --- TYPE DEFINITIONS ---
interface Producto {
  id: string;
  nombre: string;
  cover: string;
  blister: string;
  precio_real: number;
  precio_desc: number;
  categoria: 'autoflorecientes' | 'fotoperiodicas';
  descripcion: string;
}
interface Banners {
  banner1: string;
  banner2: string;
  banner3: string;
}
interface PromoPrice {
  precio: number;
  texto: string;
}
interface PromoPrices {
  '7': PromoPrice;
  '12': PromoPrice;
  '24': PromoPrice;
  '36': PromoPrice;
  '100': PromoPrice;
}
interface ShippingCost {
  costo: number;
  texto: string;
}
interface ShippingCosts {
  '0': ShippingCost;
  '1': ShippingCost;
  '10': ShippingCost;
  '20': ShippingCost;
  '30': ShippingCost;
}
interface DiscountCode {
  codigo: string;
  descuento: number;
  descripcion: string;
  tipo: 'envio' | 'producto' | 'total';
}
interface CustomTexts {
  preciosTitle: string;
  preciosDescription: string;
  enviosTitle: string;
  enviosDescription: string;
}

// --- CONSTANTS ---
const LOCAL_KEY = 'catalogo_monkeys_v2';
const BANNERS_KEY = 'banners_monkeys_v1';
const PRICES_KEY = 'precios_monkeys_v1';
const SHIPPING_KEY = 'envios_monkeys_v1';
const DISCOUNTS_KEY = 'descuentos_monkeys_v1';
const TEXTS_KEY = 'textos_monkeys_v1';

const productosIniciales: Producto[] = [
  { id: 'p1', nombre: 'Blister A', cover: 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=400&h=300&fit=crop', blister: 'https://images.unsplash.com/photo-1618512442451-9a4b7a5d9c33?w=400&h=300&fit=crop', precio_real: 65000, precio_desc: 52500, categoria: 'autoflorecientes', descripcion: 'Semillas de alta calidad con germinación garantizada.' },
  { id: 'p2', nombre: 'Blister B', cover: 'https://images.unsplash.com/photo-1601594832359-c6c6a12b5b11?w=400&h=300&fit=crop', blister: 'https://images.unsplash.com/photo-1618512442451-9a4b7a5d9c33?w=400&h=300&fit=crop', precio_real: 65000, precio_desc: 56000, categoria: 'fotoperiodicas', descripcion: 'Variedad premium con alto rendimiento.' },
  { id: 'p3', nombre: 'Blister C', cover: 'https://images.unsplash.com/photo-1569005749154-e4d9d2c4e3f1?w=400&h=300&fit=crop', blister: 'https://images.unsplash.com/photo-1618512442451-9a4b7a5d9c33?w=400&h=300&fit=crop', precio_real: 65000, precio_desc: 65000, categoria: 'autoflorecientes', descripcion: 'Genética estable y resistente.' }
];

const bannersIniciales: Banners = {
  banner1: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200&h=400&fit=crop',
  banner2: 'https://images.unsplash.com/photo-1569005749154-e4d9d2c4e3f1?w=1200&h=400&fit=crop',
  banner3: 'https://images.unsplash.com/photo-1601594832359-c6c6a12b5b11?w=1200&h=400&fit=crop'
};

const promoPreciosIniciales: PromoPrices = {
  '7': { precio: 52500, texto: 'Por 7 Semillas' },
  '12': { precio: 56000, texto: '🔥 Por 12 Semillas' },
  '24': { precio: 80000, texto: '🎯 OFERTA 2X1 (24) Semillas' },
  '36': { precio: 130000, texto: '💥 OFERTA ESPECIAL 3X2 (36) Semillas' },
  '100': { precio: 400000, texto: '🧑‍🌾 PROMO GRANJERO (100) Semillas' }
};

const shippingCostsIniciales: ShippingCosts = {
  '0': { costo: 0, texto: 'Capital Federal (Tenés el envío gratis)' },
  '1': { costo: 5000, texto: 'Estoy a más de 1 kilómetro' },
  '10': { costo: 10000, texto: 'Estoy a más de 10 kilómetros' },
  '20': { costo: 15000, texto: 'Estoy a más de 20 kilómetros' },
  '30': { costo: 20000, texto: 'Estoy a más de 30 kilómetros' }
};

const discountCodesIniciales: DiscountCode[] = [
  { codigo: 'yocultivo', descuento: 25, descripcion: '25% de descuento en envío', tipo: 'envio' },
  { codigo: 'MONKEYS10', descuento: 10, descripcion: '10% de descuento', tipo: 'total' },
  { codigo: 'VIP20', descuento: 20, descripcion: '20% de descuento VIP', tipo: 'total' }
];

const customTextsIniciales: CustomTexts = {
  preciosTitle: '¿Cuántas semillas?',
  preciosDescription: 'Selecciona la promoción que más te convenga.',
  enviosTitle: '¿Dónde estás?',
  enviosDescription: 'El costo de envío varía según la zona.'
};

const formatMoney = (n: number) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n);

export default function FormularioPedido() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [banners, setBanners] = useState<Banners>(bannersIniciales);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [categoria, setCategoria] = useState<'autoflorecientes' | 'fotoperiodicas'>('autoflorecientes');
  const [horarioSeleccionado, setHorarioSeleccionado] = useState('');
  const [cantidadSeleccionada, setCantidadSeleccionada] = useState<string | null>(null);
  const [mensajeValidacion, setMensajeValidacion] = useState('Seleccioná ampollas y la cantidad para ver validación aquí.');
  const [imageStates, setImageStates] = useState<Record<string, boolean>>({});
  const [selectedShipping, setSelectedShipping] = useState<string>('0');
  const [discountCodeInput, setDiscountCodeInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCode | null>(null);
  const [discountMessage, setDiscountMessage] = useState('');

  const [promoPrecios, setPromoPrecios] = useState<PromoPrices>(promoPreciosIniciales);
  const [shippingCosts, setShippingCosts] = useState<ShippingCosts>(shippingCostsIniciales);
  const [discountCodes, setDiscountCodes] = useState<DiscountCode[]>(discountCodesIniciales);
  const [customTexts, setCustomTexts] = useState<CustomTexts>(customTextsIniciales);

  // --- LOAD FROM LOCALSTORAGE ---
  useEffect(() => {
    const storedProductos = localStorage.getItem(LOCAL_KEY);
    setProductos(storedProductos ? JSON.parse(storedProductos) : productosIniciales);

    const storedBanners = localStorage.getItem(BANNERS_KEY);
    setBanners(storedBanners ? JSON.parse(storedBanners) : bannersIniciales);

    const storedPrecios = localStorage.getItem(PRICES_KEY);
    setPromoPrecios(storedPrecios ? JSON.parse(storedPrecios) : promoPreciosIniciales);

    const storedEnvios = localStorage.getItem(SHIPPING_KEY);
    setShippingCosts(storedEnvios ? JSON.parse(storedEnvios) : shippingCostsIniciales);

    const storedDescuentos = localStorage.getItem(DISCOUNTS_KEY);
    setDiscountCodes(storedDescuentos ? JSON.parse(storedDescuentos) : discountCodesIniciales);

    const storedTextos = localStorage.getItem(TEXTS_KEY);
    setCustomTexts(storedTextos ? JSON.parse(storedTextos) : customTextsIniciales);
  }, []);

  useEffect(() => {
    const intervals: NodeJS.Timeout[] = [];
    productos.forEach(producto => {
      const interval = setInterval(() => {
        setImageStates(prev => ({ ...prev, [producto.id]: !prev[producto.id] }));
      }, 5000);
      intervals.push(interval);
    });
    return () => intervals.forEach(clearInterval);
  }, [productos]);

  const formatMoneyLocal = useCallback((n: number) => formatMoney(n), []);
  const productosFiltrados = productos.filter(p => p.categoria === categoria);
  const toggleSelectProduct = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const validateDiscountCode = useCallback((code: string) => {
    const cleanInput = code.trim().toLowerCase().replace(/\s+/g, '');
    if (cleanInput === 'micultivo') {
      const specialDiscount: DiscountCode = {
        codigo: 'MICULTIVO',
        descuento: 25,
        descripcion: '25% de descuento en envío',
        tipo: 'envio'
      };
      setAppliedDiscount(specialDiscount);
      setDiscountMessage('✅ Código especial activado: 25% OFF en envío');
      return;
    }
    const foundCode = discountCodes.find(dc => dc.codigo.toLowerCase() === cleanInput);
    if (foundCode) {
      setAppliedDiscount(foundCode);
      setDiscountMessage(`✅ Código válido: ${foundCode.descripcion}`);
    } else if (code.trim() !== '') {
      setAppliedDiscount(null);
      setDiscountMessage('❌ Código de descuento inválido');
    } else {
      setAppliedDiscount(null);
      setDiscountMessage('');
    }
  }, [discountCodes]);

  const handleDiscountCodeChange = (value: string) => {
    setDiscountCodeInput(value);
    validateDiscountCode(value);
  };

  const calculateDiscountedShipping = useCallback((originalCost: number) => {
    if (!appliedDiscount || appliedDiscount.tipo !== 'envio' || originalCost === 0) return originalCost;
    const discountAmount = (originalCost * appliedDiscount.descuento) / 100;
    return Math.max(0, originalCost - discountAmount);
  }, [appliedDiscount]);

  const validarPromo = useCallback(() => {
    if (!cantidadSeleccionada) {
      setMensajeValidacion('Elegí una promoción para validar.');
      return;
    }
    const promos: Record<string, number> = { '7': 1, '12': 1, '24': 2, '36': 3, '100': 0 };
    const count = selectedIds.length;
    const requerido = promos[cantidadSeleccionada];
    if (requerido === 0) {
      setMensajeValidacion('Promo 100 semillas: consultar antes.');
    } else if (count === requerido) {
      setMensajeValidacion(`✅ Perfecto — seleccionaste ${count} blister(es).`);
    } else if (count < requerido) {
      setMensajeValidacion(`❌ Te falta seleccionar ${requerido - count} más.`);
    } else {
      setMensajeValidacion(`❌ Tenés ${count - requerido} de más.`);
    }
  }, [cantidadSeleccionada, selectedIds]);

  useEffect(() => { validarPromo(); }, [selectedIds, cantidadSeleccionada, validarPromo]);

  // --- CALCULAR TOTAL ---
  const calcularTotal = useCallback(() => {
    let precioPromo = 0;
    if (cantidadSeleccionada && promoPrecios[cantidadSeleccionada as keyof PromoPrices]) {
      precioPromo = promoPrecios[cantidadSeleccionada as keyof PromoPrices].precio;
    }

    let costoEnvio = 0;
    if (selectedShipping && shippingCosts[selectedShipping as keyof ShippingCosts]) {
      costoEnvio = shippingCosts[selectedShipping as keyof ShippingCosts].costo;
    }

    let envioConDescuento = costoEnvio;
    if (appliedDiscount && appliedDiscount.tipo === 'envio') {
      envioConDescuento = Math.max(0, costoEnvio - (costoEnvio * appliedDiscount.descuento) / 100);
    }

    let total = precioPromo + envioConDescuento;
    if (appliedDiscount && appliedDiscount.tipo === 'total') {
      total = total - (total * appliedDiscount.descuento) / 100;
    }

    return Math.round(total);
  }, [cantidadSeleccionada, promoPrecios, selectedShipping, shippingCosts, appliedDiscount]);

  const horarios = [
    'Las 24 hs (recomendado)',
    'De 8 a 9 horas.',
    'De 9 a 10 horas.',
    'De 10 a 11 horas.',
    'De 11 a 12 horas.',
    'De 12 a 13 horas.',
    'De 13 a 14 horas.',
    'De 14 a 15 horas.',
    'De 15 a 16 horas.',
    'De 16 a 17 horas.',
    'De 17 a 18 horas.'
  ];

  const promoOptions = Object.entries(promoPrecios).map(([val, data]) => ({
    val,
    label: `${data.texto} ${formatMoneyLocal(data.precio)}`,
    requireBlisters: val === '100' ? 0 : (val === '24' ? 2 : val === '36' ? 3 : 1)
  }));

  const shippingOptions = Object.entries(shippingCosts).map(([val, data]) => ({
    val,
    label: data.texto,
    costo: data.costo
  }));

  // ✅ VALIDACIÓN ANTES DE ENVIAR
  const handleFormSubmit = (e: React.FormEvent) => {
    const promos: Record<string, number> = { '7': 1, '12': 1, '24': 2, '36': 3, '100': 0 };
    const requerido = cantidadSeleccionada ? promos[cantidadSeleccionada] : null;
    const count = selectedIds.length;
    if (requerido !== null && requerido !== 0 && count !== requerido) {
      alert('La selección no coincide con la promo.');
      e.preventDefault();
      return;
    }
    if (!selectedShipping) {
      alert('Seleccioná una opción de envío.');
      e.preventDefault();
      return;
    }
    // ✅ Si pasa, Formspree envía
  };

  return (
    <>
      <style>{`@keyframes fadeInOut {0%, 100% { opacity: 0; } 50% { opacity: 1; }}
      .banner-slide {position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; animation: fadeInOut 15s infinite; animation-timing-function: ease-in-out;}
      .banner-slide:nth-child(1) { animation-delay: 0s; }
      .banner-slide:nth-child(2) { animation-delay: 5s; }
      .banner-slide:nth-child(3) { animation-delay: 10s; }
      .product-card {perspective: 1000px; cursor: pointer; transition: transform 0.3s ease;}
      .product-card-inner {transition: transform 0.3s ease; transform-style: preserve-3d; border-radius: 0.5rem; box-shadow: 0 4px 6px rgba(0,0,0,0.3);}
      .product-card:hover .product-card-inner {transform: rotateY(10deg) rotateX(5deg) scale(1.05); box-shadow: 0 10px 15px rgba(0,0,0,0.5);}
      input:invalid {border-color: #ef4444;}
      input:valid {border-color: #22c55e;}
      `}</style>

      <div className="min-h-screen bg-gray-900 text-white font-sans">
        <div className="relative h-48 md:h-64 overflow-hidden rounded-b-lg shadow-lg">
          {[banners.banner1, banners.banner2, banners.banner3].map((src, i) => (
            <img key={i} src={src} alt={`Banner ${i + 1}`} className="banner-slide object-cover w-full h-full" />
          ))}
        </div>

        <section className="max-w-5xl mx-auto p-6 my-8 bg-gray-800 rounded-2xl shadow-2xl">
          <h2 className="text-4xl font-extrabold text-center text-green-500 mb-8">📋 Completa tus datos</h2>
          
          {/* ✅ FORMULARIO CON FORMSPREE */}
          <form
            action="https://formspree.io/f/myznlggq"
            method="POST"
            onSubmit={handleFormSubmit}
            className="space-y-6"
            noValidate
          >
            <input name="telefono" type="tel" placeholder="📞 Número celular de contacto *" required pattern="^\+?\d{7,15}$" className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition" />
            <input name="nombre" type="text" placeholder="👤 Nombre y apellido *" required minLength={3} className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition" />
            <input name="direccion" type="text" placeholder="🏠 Dirección de entrega *" required minLength={5} className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition" />
            <input name="localidad" type="text" placeholder="🏙️ Localidad *" required minLength={3} className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition" />
            <select name="zona" required className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition">
              <option value="">¿Tu zona? *</option>
              <option>Capital Federal</option>
              <option>Zona Norte</option>
              <option>Zona Oeste</option>
              <option>Zona Sur</option>
            </select>

            <div className="relative">
              <label htmlFor="horario" className="block mb-2 font-semibold text-green-500">🕒 ¿Rango horario en que puedo recibir? *</label>
              <select id="horario" name="horario" required value={horarioSeleccionado} onChange={e => setHorarioSeleccionado(e.target.value)} className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition">
                <option value="">Seleccione un horario</option>
                {horarios.map((h, i) => <option key={i} value={h}>{h}</option>)}
              </select>
            </div>

            <div className="text-center my-8">
              <h3 className="text-3xl font-bold mb-6 text-green-500">🌱 ¿Qué ampolla deseas?</h3>
              <div className="inline-flex gap-6 bg-black p-6 rounded-xl shadow-md">
                <button type="button" className={`px-8 py-4 border-2 rounded-lg font-bold uppercase transition-colors ${categoria === 'autoflorecientes' ? 'bg-green-500 text-black border-green-500 shadow-lg' : 'border-green-500 text-green-500 hover:bg-green-500 hover:text-black'}`} onClick={() => setCategoria('autoflorecientes')}>AUTOFLORECIENTES</button>
                <button type="button" className={`px-8 py-4 border-2 rounded-lg font-bold uppercase transition-colors ${categoria === 'fotoperiodicas' ? 'bg-green-500 text-black border-green-500 shadow-lg' : 'border-green-500 text-green-500 hover:bg-green-500 hover:text-black'}`} onClick={() => setCategoria('fotoperiodicas')}>FOTOPERIODICAS</button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {productosFiltrados.map(p => {
                const showCover = imageStates[p.id] ?? true;
                const isSelected = selectedIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={`product-card ${isSelected ? 'border-green-500 shadow-green-500 scale-105' : 'border-transparent'} border-2 rounded-lg p-4 bg-gray-700 text-center shadow-md transition-transform`}
                    onClick={() => toggleSelectProduct(p.id)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="product-card-inner">
                      <img
                        src={showCover ? p.cover : p.blister}
                        alt={`${p.nombre} ${showCover ? 'portada' : 'blister'}`}
                        className="w-full h-48 object-cover rounded-md mb-3"
                        loading="lazy"
                      />
                      <h3 className="text-green-500 font-semibold text-lg mb-1 truncate">{p.nombre}</h3>
                      <p className="text-green-500 text-sm mb-2 truncate">{p.descripcion}</p>
                      <p className="text-gray-400 text-xs mb-2">{p.categoria} · Variedad premium</p>
                      <div className="flex flex-col items-center gap-1 mt-3">
                        <span className="text-red-600 font-medium text-base line-through">
                          {formatMoneyLocal(p.precio_real)}
                        </span>
                        <span className="text-green-400 font-extrabold text-xl">
                          {formatMoneyLocal(p.precio_desc)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10">
              <h3 className="text-3xl font-bold mb-3 text-green-500">{customTexts.preciosTitle}</h3>
              <p className="mb-6 text-green-500 text-lg">{customTexts.preciosDescription}</p>
              <div className="bg-gray-700 p-6 rounded-lg shadow-inner">
                {promoOptions.map(({ val, label }) => (
                  <label key={val} className="block mb-4 cursor-pointer select-none">
                    <input type="radio" name="cantidad" value={val} required className="mr-3 accent-green-500" checked={cantidadSeleccionada === val} onChange={() => setCantidadSeleccionada(val)} />
                    <span className="text-white font-semibold">{label}</span>
                  </label>
                ))}
              </div>
              <p className={`mt-2 font-semibold ${mensajeValidacion.includes('❌') ? 'text-red-500' : 'text-green-500'}`}>{mensajeValidacion}</p>
            </div>

            <div className="mt-10">
              <h3 className="text-3xl font-bold mb-3 text-green-500">{customTexts.enviosTitle}</h3>
              <p className="mb-6 text-green-500 text-lg">{customTexts.enviosDescription}</p>
              <div className="bg-gray-700 p-6 rounded-lg shadow-inner">
                {shippingOptions.map(({ val, label, costo }) => {
                  const discountedCost = calculateDiscountedShipping(costo);
                  return (
                    <label key={val} className="block mb-4 cursor-pointer select-none">
                      <input type="radio" name="distancia" value={val} required className="mr-3 accent-green-500" checked={selectedShipping === val} onChange={() => setSelectedShipping(val)} />
                      <span className="text-white font-semibold">
                        {label} {' '}
                        {costo === 0 ? formatMoneyLocal(costo) : (
                          discountedCost !== costo ? (
                            <>
                              <span className="line-through text-red-600 mr-2">{formatMoneyLocal(costo)}</span>
                              <span>{formatMoneyLocal(discountedCost)}</span>
                            </>
                          ) : (
                            <span>{formatMoneyLocal(costo)}</span>
                          )
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
              <input type="text" placeholder="🏷️ Código de descuento" value={discountCodeInput} onChange={e => handleDiscountCodeChange(e.target.value)} className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition mt-4" />
              {discountMessage && <p className={`mt-2 font-semibold ${discountMessage.includes('❌') ? 'text-red-500' : 'text-green-500'}`}>{discountMessage}</p>}
            </div>

            <div className="mt-10">
              <h3 className="text-3xl font-bold mb-4 text-green-500">💰 Forma de pago elegida *</h3>
              <select name="formaPago" required className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition">
                <option value="">Seleccione</option>
                <option>Efectivo (tiene costo de traslado $6.000)</option>
                <option>Transferencia bancaria</option>
                <option>Billetera virtual (Mercado Pago, Ualá, etc.)</option>
              </select>
            </div>

            {/* ✅ CAMPOS OCULTOS PARA ENVIAR DATOS COMPLETOS */}
            <input type="hidden" name="productos" value={selectedIds.join(', ')} />
            <input type="hidden" name="cantidad" value={cantidadSeleccionada || ''} />
            <input type="hidden" name="total" value={formatMoneyLocal(calcularTotal())} />

            <textarea name="comentarios" placeholder="💬 ¿Quieres dejarnos algún comentario...?" className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 resize-y min-h-24" />
            
            <input name="email" type="email" placeholder="✉️ Correo electrónico *" required className="w-full p-4 rounded-lg bg-gray-700 border border-gray-600 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition" />
            
            <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-green-500/30">
              <p className="text-center text-xl font-extrabold text-green-400">
                Total: {formatMoneyLocal(calcularTotal())}
              </p>
            </div>

            <button type="submit" className="w-full py-3 px-4 bg-green-500 text-black font-bold rounded-lg hover:bg-green-600">🚀 Enviar pedido</button>
          </form>
        </section>

        <a href="https://wa.me/5491139026233" target="_blank" rel="noopener noreferrer" className="fixed bottom-5 right-5 bg-green-500 text-black text-4xl p-4 rounded-full shadow-lg">💬</a>
      </div>
    </>
  );
}