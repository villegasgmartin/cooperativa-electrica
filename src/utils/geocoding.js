// Geocodificación sin costo ni API key.
// - Calles (sin altura): listado de Georef (Gobierno de Argentina) del partido de
//   General Pueyrredón, descargado una vez y filtrado localmente.
// - Calle + altura: Photon (photon.komoot.io, datos © OpenStreetMap), que ubica la
//   altura con precisión. Si no encuentra, respaldo con Georef /direcciones.
// - Último respaldo: Google Geocoding vía el back (/api/geo/geocode), solo si
//   Photon y Georef fallan. La key de Google queda en el servidor.

const GEOREF = 'https://apis.datos.gob.ar/georef/api/v2.0';
const PROVINCIA = '06'; // Buenos Aires
const DEPARTAMENTO = 'General Pueyrredón';
const CACHE_KEY = 'georef_calles_gral_pueyrredon_v3';
const PHOTON = 'https://photon.komoot.io/api/';
const MDP_BBOX = '-57.75,-38.15,-57.45,-37.85';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 días
const BACK = 'https://cooperativaback.up.railway.app'; // mismo back que redux/actions

// --- Timeouts y proveedores caídos ---
// Si un proveedor no responde (cuelga sin error), cortamos a los TIMEOUT_MS y
// lo salteamos un rato para que el respaldo responda rápido.
const TIMEOUT_MS = 4000;
const PAUSA_CAIDO = 5 * 60 * 1000;
const caidos = {};
const estaCaido = (prov) => caidos[prov] && Date.now() - caidos[prov] < PAUSA_CAIDO;
const marcarCaido = (prov) => { caidos[prov] = Date.now(); };

const fetchConTimeout = (url, signal, ms = TIMEOUT_MS) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    const onAbort = () => ctrl.abort();
    signal?.addEventListener('abort', onAbort);
    return fetch(url, { signal: ctrl.signal })
        .catch((e) => {
            if (signal?.aborted) throw e; // lo canceló el usuario (siguió tipeando)
            throw new Error(e.name === 'AbortError' ? `Timeout ${url.split('?')[0]}` : e.message);
        })
        .finally(() => {
            clearTimeout(t);
            signal?.removeEventListener('abort', onAbort);
        });
};

export const normalizarTexto = (s) =>
    (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

const titleCase = (s) =>
    (s || '').toLowerCase().replace(/(^|[\s.(-])([a-záéíóúñü])/g, (m, p, c) => p + c.toUpperCase());

export const formatearCalle = (nombre) => {
    const m = (nombre || '').match(/^\s*(C|CALLE|AV|DIAG|BV|PJE|PASAJE)\.?\s*\d+[A-Z]?(?:\s*BIS)?\s*-?\s+(\D.*)$/i);
    if (!m) return titleCase(nombre);
    const tipo = m[1].toUpperCase();
    const prefijo = tipo === 'AV' ? 'Av. ' : tipo === 'DIAG' ? 'Diag. ' : tipo === 'BV' ? 'Bv. ' : '';
    return prefijo + titleCase(m[2]);
};

export const formatearDireccion = (calleNombre, altura, localidad = 'Mar del Plata') =>
    `${formatearCalle(calleNombre)} ${altura}, ${localidad}, Buenos Aires`;

// Separa "Falucho 3212" en { calle: 'Falucho', altura: '3212' }
export const separarAltura = (texto) => {
    const m = (texto || '').trim().match(/^(.*\D)\s+(\d{1,5})$/);
    return m ? { calle: m[1].trim(), altura: m[2] } : { calle: (texto || '').trim(), altura: '' };
};

// Respaldo: Georef /direcciones
const buscarGeoref = async (texto, signal) => {
    const params = new URLSearchParams({
        direccion: (() => { const { calle, altura } = separarAltura(texto); return `${normalizarTexto(calle).replace(/^AV\.? /, '')} ${altura}`; })(),
        provincia: PROVINCIA,
        departamento: DEPARTAMENTO,
        max: '6',
    });
    const res = await fetchConTimeout(`${GEOREF}/direcciones?${params}`, signal);
    if (!res.ok) throw new Error(`Georef /direcciones ${res.status}`);
    const data = await res.json();
    const vistos = new Set();
    return (data.direcciones || [])
        .filter((d) => d.ubicacion?.lat && d.ubicacion?.lon && d.calle?.nombre && d.altura?.valor)
        .map((d) => {
            const localidad = formatearCalle(d.localidad_censal?.nombre || 'Mar del Plata');
            return {
                tipo: 'direccion',
                calle: { nombre: d.calle.nombre },
                altura: String(d.altura.valor),
                localidad,
                latitude: d.ubicacion.lat,
                longitude: d.ubicacion.lon,
                label: `${formatearCalle(d.calle.nombre)} ${d.altura.valor}`,
                detalle: `${localidad}, Buenos Aires`,
            };
        })
        .filter((o) => {
            const k = `${o.label}|${o.localidad}`;
            if (vistos.has(k)) return false;
            vistos.add(k);
            return true;
        });
};

let callesCache = null;
let callesPromise = null;

const leerCache = () => {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const { ts, calles } = JSON.parse(raw);
        if (Date.now() - ts > CACHE_TTL || !Array.isArray(calles) || !calles.length) return null;
        return calles;
    } catch {
        return null;
    }
};

const guardarCache = (calles) => {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), calles }));
    } catch {
        /* sin storage: se vuelve a descargar en la próxima carga */
    }
};

const descargarCalles = async () => {
    const todas = [];
    let inicio = 0;
    let total = Infinity;

    while (inicio < total) {
        const params = new URLSearchParams({
            provincia: PROVINCIA,
            departamento: DEPARTAMENTO,
            campos: 'id,nombre,categoria,localidad_censal.nombre',
            max: '5000',
            inicio: String(inicio),
        });
        let res = await fetchConTimeout(`${GEOREF}/calles?${params}`, undefined, 10000);
        if (!res.ok && params.get('campos').includes('localidad')) {
            params.set('campos', 'id,nombre,categoria');
            res = await fetchConTimeout(`${GEOREF}/calles?${params}`, undefined, 10000);
        }
        if (!res.ok) throw new Error(`Georef /calles ${res.status}`);
        const data = await res.json();
        todas.push(...(data.calles || []));
        total = data.total ?? todas.length;
        if (!data.cantidad) break;
        inicio += data.cantidad;
    }

    // Una opción por nombre de calle (Georef devuelve tramos/ids repetidos)
    const porNombre = new Map();
    todas.forEach((c) => {
        const key = normalizarTexto(formatearCalle(c.nombre));
        const localidad = formatearCalle(c.localidad_censal?.nombre || 'Mar del Plata');
        const id = `${key}|${normalizarTexto(localidad)}`;
        if (key && !porNombre.has(id)) {
            porNombre.set(id, { id: c.id, nombre: c.nombre, label: formatearCalle(c.nombre), localidad, key });
        }
    });
    return [...porNombre.values()].sort((a, b) => a.label.localeCompare(b.label, 'es'));
};

// Listado de calles del partido (cacheado en memoria y localStorage)
export const cargarCalles = async () => {
    if (callesCache) return callesCache;
    const cache = leerCache();
    if (cache) return (callesCache = cache);
    if (!callesPromise) {
        callesPromise = descargarCalles()
            .then((calles) => {
                callesCache = calles;
                guardarCache(calles);
                return calles;
            })
            .finally(() => {
                callesPromise = null;
            });
    }
    return callesPromise;
};

// Filtro local para el autocompletado (sin acentos, por palabras)
export const filtrarCalles = (calles, input, limite = 30) => {
    const q = normalizarTexto(input);
    if (q.length < 2) return [];
    const palabras = q.split(' ');
    const empiezan = [];
    const contienen = [];
    for (const c of calles) {
        if (!palabras.every((p) => c.key.includes(p))) continue;
        (c.key.startsWith(q) || c.key.split(' ').some((w) => w.startsWith(palabras[0])) ? empiezan : contienen).push(c);
        if (empiezan.length >= limite) break;
    }
    return [...empiezan, ...contienen].slice(0, limite);
};

const buscarPhoton = async (texto, signal) => {
    const { calle, altura } = separarAltura(texto);
    if (!altura) return [];
    const params = new URLSearchParams({
        q: `${calle} ${altura} Mar del Plata`,
        lat: '-38.0',
        lon: '-57.56',
        bbox: MDP_BBOX,
        limit: '6',
    });
    const res = await fetchConTimeout(`${PHOTON}?${params}`, signal);
    if (!res.ok) throw new Error(`Photon ${res.status}`);
    const data = await res.json();
    const vistos = new Set();
    return (data.features || [])
        .map((f) => {
            const p = f.properties || {};
            const calleNombre = p.street || (p.type === 'street' ? p.name : null);
            const numero = (p.housenumber || '').replace(/\D/g, '');
            if (!calleNombre || numero !== altura) return null;
            const [lon, lat] = f.geometry.coordinates;
            const localidad = p.city || p.locality || 'Mar del Plata';
            return {
                tipo: 'direccion',
                calle: { nombre: calleNombre },
                altura: numero,
                localidad,
                latitude: lat,
                longitude: lon,
                label: `${calleNombre} ${numero}`,
                detalle: [p.district, localidad].filter(Boolean).join(', '),
            };
        })
        .filter((o) => {
            if (!o) return false;
            const k = normalizarTexto(o.label);
            if (vistos.has(k)) return false;
            vistos.add(k);
            return true;
        });
};


// Último respaldo: Google Geocoding a través del back
const buscarGoogle = async (texto, signal) => {
    const { calle, altura } = separarAltura(texto);
    if (!altura || calle.length < 2) return [];
    const params = new URLSearchParams({ direccion: `${calle} ${altura}` });
    const res = await fetchConTimeout(`${BACK}/api/geo/geocode?${params}`, signal, 8000);
    if (!res.ok) throw new Error(`Google (back) ${res.status}`);
    const data = await res.json();
    const vistos = new Set();
    return (data.resultados || [])
        .map((r) => ({
            tipo: 'direccion',
            calle: { nombre: r.calle },
            altura: r.altura,
            localidad: r.localidad,
            latitude: r.latitude,
            longitude: r.longitude,
            label: `${r.calle} ${r.altura}`,
            detalle: `${r.localidad}, Buenos Aires`,
        }))
        .filter((o) => {
            const k = `${normalizarTexto(o.label)}|${normalizarTexto(o.localidad)}`;
            if (vistos.has(k)) return false;
            vistos.add(k);
            return true;
        });
};

// Sugerencias de direcciones completas (calle + altura) para el autocompletado
export const buscarDirecciones = async (texto, signal) => {
    if (!estaCaido('photon')) {
        try {
            const photon = await buscarPhoton(texto, signal);
            if (photon.length) return photon;
        } catch (e) {
            if (signal?.aborted) throw e;
            marcarCaido('photon');
            console.warn('Photon no disponible, uso Georef:', e);
        }
    }
    if (!estaCaido('georef')) {
        try {
            const georef = await buscarGeoref(texto, signal);
            if (georef.length) return georef;
        } catch (e) {
            if (signal?.aborted) throw e;
            marcarCaido('georef');
            console.warn('Georef no disponible, uso Google:', e);
        }
    }
    return buscarGoogle(texto, signal);
};

// Coordenadas de calle + altura. Devuelve null si no se puede ubicar (Georef, o Google si Georef está caído).
export const geocodificarDireccion = async ({ calle, altura, latitude, longitude }) => {
    if (latitude && longitude) {
        return { latitude, longitude, calle: calle.nombre, altura: Number(altura) };
    }
    const params = new URLSearchParams({
        direccion: `${calle.nombre} ${altura}`,
        provincia: PROVINCIA,
        departamento: DEPARTAMENTO,
        max: '1',
    });
    let d;
    try {
        if (estaCaido('georef')) throw new Error('Georef marcado como caído');
        const res = await fetchConTimeout(`${GEOREF}/direcciones?${params}`);
        if (!res.ok) throw new Error(`Georef /direcciones ${res.status}`);
        const data = await res.json();
        d = data.direcciones?.[0];
    } catch (e) {
        // Georef caído: respaldo con Google (vía back)
        marcarCaido('georef');
        console.warn('Georef no disponible, uso Google:', e);
        const [g] = await buscarGoogle(`${calle.nombre} ${altura}`);
        if (!g || normalizarTexto(formatearCalle(g.calle.nombre)) !== normalizarTexto(formatearCalle(calle.nombre))) return null;
        return { latitude: g.latitude, longitude: g.longitude, calle: g.calle.nombre, altura: Number(g.altura) };
    }

    if (!d?.ubicacion?.lat || !d?.ubicacion?.lon) return null;
    if (d.calle?.nombre && normalizarTexto(d.calle.nombre) !== normalizarTexto(calle.nombre)) return null;

    return {
        latitude: d.ubicacion.lat,
        longitude: d.ubicacion.lon,
        calle: d.calle?.nombre || calle.nombre,
        altura: Number(d.altura?.valor ?? altura),
        address: d.nomenclatura,
    };
};

// Excepción de cobertura: España entre 2200 y 3900
export const esZonaEspana = ({ calle, altura }) => {
    const palabras = normalizarTexto(calle).split(' ');
    return palabras.includes('ESPANA') && altura > 2200 && altura < 3900;
};
