import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Heart,
  HelpCircle,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Leaf,
  Mail,
  MapPin,
  Maximize2,
  MessageSquareQuote,
  Minimize2,
  Monitor,
  PanelBottom,
  Pencil,
  Phone,
  Plus,
  Redo2,
  Search,
  Save,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  TrendingUp,
  UserRound,
  Undo2,
  Upload,
} from 'lucide-react';
import { API_URL } from '../../config/api';
import './studio.css';

const STORAGE_PREFIX = 'serenzia_studio_workspace_v1_';
const MAX_HISTORY_ENTRIES = 40;

const BRAND_COLOR_PRESETS = [
  '#2563eb',
  '#4f46e5',
  '#0ea5e9',
  '#059669',
  '#7c3aed',
  '#db2777',
  '#ea580c',
  '#0f172a',
];

const DARK_THEME_PRESETS = [
  { label: 'Azul profundo', dark: '#071330', accent: '#102a6b' },
  { label: 'Obsidiana', dark: '#090d16', accent: '#1e293b' },
  { label: 'Índigo nocturno', dark: '#130b2e', accent: '#311b75' },
  { label: 'Esmeralda oscuro', dark: '#041f1a', accent: '#0b4a3e' },
];

const BLOCK_CATALOG = [
  { type: 'hero', label: 'Portada principal' },
  { type: 'sustainability', label: 'Compromiso sostenible' },
  { type: 'collections', label: 'Colecciones destacadas' },
  { type: 'products', label: 'Colección de productos' },
  { type: 'newsletter', label: 'Suscripción al newsletter' },
  { type: 'services', label: 'Servicios destacados' },
  { type: 'metrics', label: 'Métricas globales' },
  { type: 'testimonials', label: 'Testimonios' },
  { type: 'faq', label: 'Preguntas frecuentes' },
  { type: 'cta', label: 'Llamada a la acción' },
  { type: 'contact', label: 'Canales de contacto' },
  { type: 'footer', label: 'Pie de página' },
];

const sanitizeSlug = (value) =>
  (value || 'mi-empresa')
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'mi-empresa';

const createBlockId = (type) => `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const createBlockTemplate = (type, brandName = 'Serenzia') => {
  const id = createBlockId(type);

  switch (type) {
    case 'hero':
      return {
        id,
        type: 'hero',
        label: 'Portada principal',
        visible: true,
        data: {
          eyebrow: 'ESTRATEGIA · DISEÑO · TECNOLOGÍA',
          title: 'Ideas que se convierten en impacto.',
          description:
            'Creamos soluciones digitales para empresas que quieren dar el siguiente paso y conectar con clientes en todo el mundo.',
          primaryBtnText: 'Explorar servicios',
          secondaryBtnText: 'Conocer más',
          alignment: 'left',
          showOrb: true,
        },
      };
    case 'products':
      return {
        id,
        type: 'products',
        label: 'Colección de productos',
        visible: true,
        data: {
          eyebrow: 'SELECCIÓN SERENZIA',
          title: 'Piezas Destacadas',
          subtitle: '',
          showCatalogLink: true,
          catalogButtonText: 'VER TODO EL CATÁLOGO',
          items: [
            {
              category: 'Abrigos',
              title: 'Abrigo Merino Belgrado',
              description: '',
              badge: 'MÁS VENDIDO',
              meta: '€ 289,00',
              imageUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=700&q=85',
            },
            {
              category: 'Camisas',
              title: 'Camisa Lino Siena',
              description: '',
              badge: '',
              meta: '€ 120,00',
              imageUrl: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=700&q=85',
            },
            {
              category: 'Accesorios',
              title: 'Bolso Minimalista Tan',
              description: '',
              badge: 'NOVEDAD',
              meta: '€ 195,00',
              imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85',
            },
            {
              category: 'Punto',
              title: 'Cárdigan Lana Orgánica',
              description: '',
              badge: '',
              meta: '€ 165,00',
              imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=700&q=85',
            },
          ],
        },
      };
    case 'sustainability':
      return {
        id,
        type: 'sustainability',
        label: 'Compromiso sostenible',
        visible: true,
        data: {
          eyebrow: 'COMPROMISO SERENZIA',
          title: 'Creemos en la moda lenta, la durabilidad y la conexión profunda con cada prenda.',
          paragraphs: [
            'En Serenzia, rechazamos el consumo efímero. Cada una de nuestras piezas es el resultado de un riguroso proceso de diseño y selección de materiales naturales de la más alta calidad, como el lino orgánico, la lana merino y el algodón regenerativo.',
            'Colaboramos directamente con artesanos locales para garantizar condiciones laborales justas y preservar técnicas de costura tradicionales.',
          ],
          items: [
            {
              title: 'Embalaje compostable',
              description: 'Cero plásticos de un solo uso en tus envíos.',
            },
            {
              title: 'Trazabilidad total',
              description: 'Conoce el origen de la fibra de cada prenda.',
            },
          ],
        },
      };
    case 'collections':
      return {
        id,
        type: 'collections',
        label: 'Colecciones destacadas',
        visible: true,
        data: {
          eyebrow: 'CATÁLOGO DE TEMPORADA',
          title: 'Explora Nuestras Colecciones',
          items: [
            {
              title: 'Colección Mujer',
              description: 'Abrigos de lana fina, vestidos fluidos y sastrería moderna.',
              buttonText: 'VER COLECCIÓN',
              imageUrl:
                'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=90',
            },
            {
              title: 'Colección Hombre',
              description: 'Camisas de lino orgánico y chaquetas estructuradas.',
              buttonText: 'VER COLECCIÓN',
              imageUrl:
                'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1000&q=85',
            },
            {
              title: 'Accesorios',
              description: 'Bolsos de cuero vegetal y calzado artesanal.',
              buttonText: 'EXPLORAR ACCESORIOS',
              imageUrl:
                'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85',
            },
          ],
        },
      };
    case 'newsletter':
      return {
        id,
        type: 'newsletter',
        label: 'Newsletter Serenzia',
        visible: true,
        data: {
          eyebrow: 'NEWSLETTER EXCLUSIVA',
          title: 'Únete al Universo Serenzia',
          subtitle:
            'Suscríbete para recibir lanzamientos de nuevas colecciones, ventas privadas de edición limitada y un 15% de descuento en tu primer pedido.',
          emailPlaceholder: 'Tu dirección de correo electrónico',
          buttonText: 'SUSCRIBIRSE',
        },
      };
    case 'services':
      return {
        id,
        type: 'services',
        label: 'Servicios destacados',
        visible: true,
        data: {
          eyebrow: 'SOLUCIONES GLOBALES',
          title: 'Lo que hacemos por tu negocio',
          subtitle:
            'Experiencias, productos y servicios diseñados con estándares internacionales para clientes exigentes.',
          items: [
            {
              title: 'Estrategia de Marca',
              description: 'Construimos identidades sólidas, memorables y coherentes en cada punto de contacto.',
              meta: 'Consultoría',
            },
            {
              title: 'Experiencia Digital',
              description: 'Plataformas rápidas, intuitivas y optimizadas para convertir visitantes en clientes.',
              meta: 'Desarrollo',
            },
            {
              title: 'Escalamiento Global',
              description: 'Preparamos tu operación y presencia web para llegar a nuevos mercados sin fricciones.',
              meta: 'Crecimiento',
            },
          ],
        },
      };
    case 'metrics':
      return {
        id,
        type: 'metrics',
        label: 'Métricas globales',
        visible: true,
        data: {
          eyebrow: 'ALCANCE INTERNACIONAL',
          title: 'Resultados medibles en cada mercado',
          subtitle: `Así impulsa ${brandName} la confianza de clientes alrededor del mundo.`,
          items: [
            { value: '+120', label: 'Empresas acompañadas' },
            { value: '18', label: 'Países con presencia activa' },
            { value: '99.4%', label: 'Satisfacción de clientes' },
          ],
        },
      };
    case 'testimonials':
      return {
        id,
        type: 'testimonials',
        label: 'Testimonios',
        visible: true,
        data: {
          eyebrow: 'CLIENTES EN EL MUNDO',
          title: 'Historias reales de transformación',
          subtitle: 'Lo que opinan líderes empresariales que confían en nuestra marca.',
          items: [
            {
              quote:
                'Rediseñamos nuestra presencia global en días. Ahora nuestros clientes entienden el valor de la empresa desde el primer segundo.',
              author: 'Camila Mendoza',
              role: 'Directora Comercial · Bogotá',
            },
            {
              quote:
                'La claridad visual y el enfoque estratégico multiplicaron las solicitudes internacionales desde el primer mes.',
              author: 'Mateo Valdivia',
              role: 'Fundador · Madrid',
            },
          ],
        },
      };
    case 'faq':
      return {
        id,
        type: 'faq',
        label: 'Preguntas frecuentes',
        visible: true,
        data: {
          eyebrow: 'RESPUESTAS RÁPIDAS',
          title: 'Preguntas frecuentes',
          subtitle: 'Información clave sobre nuestros tiempos, alcance y modalidad de trabajo.',
          items: [
            {
              question: '¿Atienden clientes fuera del país?',
              answer: 'Sí. Trabajamos de forma remota con empresas y clientes en Latinoamérica, Norteamérica y Europa.',
            },
            {
              question: '¿Cómo puedo solicitar una cotización personalizada?',
              answer: 'Usa el botón de contacto o escríbenos directamente desde nuestro formulario oficial.',
            },
          ],
        },
      };
    case 'cta':
      return {
        id,
        type: 'cta',
        label: 'Llamada a la acción',
        visible: true,
        data: {
          title: '¿Necesitas ayuda para elegir?',
          description:
            'Estamos aquí para asesorarte con tu pedido, encontrar tu talla ideal o resolver cualquier pregunta.',
          buttonText: 'Contáctanos',
        },
      };
    case 'contact':
      return {
        id,
        type: 'contact',
        label: 'Canales de contacto',
        visible: true,
        data: {
          eyebrow: 'ATENCIÓN DIRECTA',
          title: 'Conecta con nuestro equipo',
          subtitle: 'Estamos disponibles para atender consultas comerciales y alianzas estratégicas.',
          email: 'contacto@serenzia.com',
          phone: '+57 300 000 0000',
          address: 'Atención global · Presencia digital 24/7',
          buttonText: 'Enviar mensaje',
        },
      };
    case 'footer':
    default:
      return {
        id,
        type: 'footer',
        label: 'Pie de página',
        visible: true,
        data: {
          description: `${brandName} · Moda atemporal y consciente, diseñada para perdurar.`,
          email: 'contacto@serenzia.com',
          phone: '+57 300 000 0000',
          location: 'Operación Internacional',
          copyright: `© ${new Date().getFullYear()} ${brandName}. Todos los derechos reservados.`,
        },
      };
  }
};

const createInitialWorkspace = (company = {}) => {
  const companyName = company.nombre?.trim() || 'Serenzia';
  const companySlug = sanitizeSlug(company.slug || companyName);
  const companyEmail = company.email_contacto?.trim() || `hola@${companySlug}.com`;
  const companyPhone = company.telefono?.trim() || '+57 300 000 0000';
  const companyAddress = company.direccion?.trim() || 'Atención global · Presencia digital';
  const homeHero = createBlockTemplate('hero', companyName);
  homeHero.label = 'Portada Serenzia';
  homeHero.data = {
    ...homeHero.data,
    variant: 'editorial',
    eyebrow: 'NUEVA COLECCIÓN 2026',
    title: 'Moda que define tu esencia.',
    description:
      'Prendas atemporales de alta costura, confeccionadas éticamente con fibras orgánicas y un diseño minimalista pensado para perdurar.',
    primaryBtnText: 'VER COLECCIÓN',
    secondaryBtnText: 'NUESTRA FILOSOFÍA',
    alignment: 'left',
    showOrb: false,
    imageUrl:
      'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=90',
    imageAlt: 'Prendas de tonos neutros en una boutique de moda',
  };
  const homeProducts = createBlockTemplate('products', companyName);
  const homeSustainability = createBlockTemplate('sustainability', companyName);
  const homeCollections = createBlockTemplate('collections', companyName);
  const homeNewsletter = createBlockTemplate('newsletter', companyName);
  const homeFooter = createBlockTemplate('footer', companyName);
  homeFooter.data.email = companyEmail;
  homeFooter.data.phone = companyPhone;
  homeFooter.data.location = companyAddress;
  homeFooter.data.description = `${companyName} · Moda atemporal y consciente, diseñada para perdurar.`;

  const contactBlock = createBlockTemplate('contact', companyName);
  contactBlock.data.email = companyEmail;
  contactBlock.data.phone = companyPhone;
  contactBlock.data.address = companyAddress;
  contactBlock.label = 'Contacto Serenzia';
  contactBlock.data = {
    ...contactBlock.data,
    eyebrow: 'ESTAMOS PARA TI',
    title: 'Hablemos de lo que buscas',
    subtitle:
      'Nuestro equipo te acompaña con asesoría personalizada sobre tallas, pedidos y el cuidado de tus prendas.',
  };
  const storeProducts = createBlockTemplate('products', companyName);
  storeProducts.data = {
    ...storeProducts.data,
    eyebrow: 'SERENZIA · COLECCIÓN 2026',
    title: 'La colección',
    subtitle: 'Descubre esenciales diseñados para combinar, repetir y conservar.',
  };
  const contactCta = createBlockTemplate('cta', companyName);
  contactCta.data = {
    title: '¿Necesitas ayuda para elegir?',
    description:
      'Estamos aquí para asesorarte con tu pedido, encontrar tu talla ideal o resolver cualquier pregunta.',
    buttonText: 'Contáctanos',
  };

  return {
    status: 'draft', // 'draft' | 'published'
    lastSavedAt: null,
    brand: {
      companyName,
      domain: companySlug === 'serenzia' ? 'serenzia.com' : `${companySlug}.serenzia.com`,
      tagline: company.tipo_comercio?.trim() || 'Moda atemporal y consciente',
      navCtaText: 'Hablemos',
      storefrontTheme: 'editorial',
      primaryColor: '#211d1a',
      darkBg: '#211d1a',
      darkAccent: '#5d4b3b',
      fontFamily: "Georgia, 'Times New Roman', serif",
      logoDataUrl: '',
      seoTitle: `${companyName} — Moda atemporal`,
      seoDescription:
        company.descripcion?.trim() ||
        'Prendas atemporales de alta costura, confeccionadas éticamente con fibras orgánicas.',
    },
    pages: [
      {
        id: 'inicio',
        name: 'Inicio',
        path: '',
        blocks: [
          homeHero,
          homeSustainability,
          homeCollections,
          homeProducts,
          homeNewsletter,
          homeFooter,
        ],
      },
      {
        id: 'tienda',
        name: 'Tienda',
        path: '/tienda',
        blocks: [storeProducts, { ...createBlockTemplate('footer', companyName), data: { ...homeFooter.data } }],
      },
      {
        id: 'contacto',
        name: 'Contacto',
        path: '/contacto',
        blocks: [
          contactBlock,
          contactCta,
          { ...createBlockTemplate('footer', companyName), data: { ...homeFooter.data } },
        ],
      },
    ],
  };
};

const migrateLegacyWorkspace = (workspace) => {
  const legacyPageIds = new Set((workspace.pages || []).map((page) => page.id));
  if (!legacyPageIds.has('servicios') || !legacyPageIds.has('nosotros')) return workspace;

  const contactBlock = workspace.pages
    .flatMap((page) => page.blocks || [])
    .find((block) => block.type === 'contact');
  const footerBlock = workspace.pages
    .flatMap((page) => page.blocks || [])
    .find((block) => block.type === 'footer');
  const oldBrand = workspace.brand || {};
  const domainSlug = oldBrand.domain?.split('.')[0];
  const migrated = createInitialWorkspace({
    nombre: oldBrand.companyName,
    slug: domainSlug,
    email_contacto: contactBlock?.data?.email || footerBlock?.data?.email,
    telefono: contactBlock?.data?.phone || footerBlock?.data?.phone,
    direccion: contactBlock?.data?.address || footerBlock?.data?.location,
    descripcion: oldBrand.seoDescription,
  });
  const oldBrandWasDefault = oldBrand.primaryColor === '#2563eb';

  return {
    ...migrated,
    status: workspace.status || migrated.status,
    lastSavedAt: workspace.lastSavedAt || null,
    brand: {
      ...migrated.brand,
      ...oldBrand,
      storefrontTheme: 'editorial',
      primaryColor: oldBrandWasDefault ? migrated.brand.primaryColor : oldBrand.primaryColor,
      darkBg: oldBrand.darkBg === '#071330' ? migrated.brand.darkBg : oldBrand.darkBg,
      darkAccent: oldBrand.darkAccent === '#102a6b' ? migrated.brand.darkAccent : oldBrand.darkAccent,
      fontFamily:
        oldBrand.fontFamily === 'Inter, system-ui, -apple-system, sans-serif'
          ? migrated.brand.fontFamily
          : oldBrand.fontFamily,
    },
  };
};

const migrateEditorialSections = (workspace) => {
  const homePage = (workspace.pages || []).find((page) => page.id === 'inicio');
  if (workspace.brand?.storefrontTheme !== 'editorial' || !homePage) return workspace;

  const homeBlocks = homePage.blocks || [];
  const hasNewsletter = homeBlocks.some((block) => block.type === 'newsletter');
  const hasSustainability = homeBlocks.some((block) => block.type === 'sustainability');
  const hasCollections = homeBlocks.some((block) => block.type === 'collections');
  const productsBlock = homeBlocks.find((block) => block.type === 'products');
  const legacyProductTitles = new Set([
    'Camisa de lino',
    'Suéter esencial',
    'Pantalón recto',
    'Blazer ligero',
  ]);
  const hasDefaultProducts =
    productsBlock?.data?.items?.length > 0 &&
    productsBlock.data.items.every((item) => legacyProductTitles.has(item.title));
  const hasDefaultProductHeading = [
    'Piezas para perdurar',
    'La colección',
    'NUEVA COLECCIÓN 2026',
  ].includes(productsBlock?.data?.title);
  const hasDefaultPhilosophy = homeBlocks.some(
    (block) => block.type === 'cta' && block.data?.title === 'Menos, mejor y para siempre.'
  );
  const defaultCollections = homeBlocks
    .find((block) => block.type === 'collections')
    ?.data?.items;
  const missingCollections = ['Colección Hombre', 'Accesorios'].some(
    (title) => !defaultCollections?.some((item) => item.title === title)
  );

  if (
    hasNewsletter &&
    hasSustainability &&
    hasCollections &&
    !missingCollections &&
    !(hasDefaultProducts && hasDefaultProductHeading) &&
    !hasDefaultPhilosophy
  ) {
    return workspace;
  }

  const defaults = createInitialWorkspace({ nombre: workspace.brand.companyName });
  const defaultHomeBlocks = defaults.pages.find((page) => page.id === 'inicio').blocks;
  const blocks = [...homeBlocks];
  const defaultSustainability = defaultHomeBlocks.find((block) => block.type === 'sustainability');
  const defaultCollectionBlock = defaultHomeBlocks.find((block) => block.type === 'collections');
  const defaultProducts = defaultHomeBlocks.find((block) => block.type === 'products');
  const defaultNewsletter = defaultHomeBlocks.find((block) => block.type === 'newsletter');

  if (!hasSustainability) {
    const heroIndex = blocks.findIndex((block) => block.type === 'hero');
    blocks.splice(heroIndex < 0 ? 0 : heroIndex + 1, 0, defaultSustainability);
  }

  let collectionsIndex = blocks.findIndex((block) => block.type === 'collections');
  if (collectionsIndex < 0) {
    const sustainabilityIndex = blocks.findIndex((block) => block.type === 'sustainability');
    blocks.splice(sustainabilityIndex < 0 ? 0 : sustainabilityIndex + 1, 0, defaultCollectionBlock);
    collectionsIndex = blocks.findIndex((block) => block.type === 'collections');
  }

  const collectionsBlock = blocks[collectionsIndex];
  const existingCollections = collectionsBlock.data?.items || [];
  const additionalCollections = defaultCollectionBlock.data.items.filter(
    (item) => !existingCollections.some((existing) => existing.title === item.title)
  );
  if (additionalCollections.length > 0) {
    blocks[collectionsIndex] = {
      ...collectionsBlock,
      data: { ...collectionsBlock.data, items: [...existingCollections, ...additionalCollections] },
    };
  }

  let productsIndex = blocks.findIndex((block) => block.type === 'products');
  if (productsIndex < 0) {
    blocks.splice(collectionsIndex + 1, 0, defaultProducts);
    productsIndex = collectionsIndex + 1;
  } else if (hasDefaultProducts && hasDefaultProductHeading) {
    blocks[productsIndex] = {
      ...blocks[productsIndex],
      data: { ...blocks[productsIndex].data, ...defaultProducts.data },
    };
  }

  if (!hasNewsletter) {
    blocks.splice(productsIndex + 1, 0, defaultNewsletter);
  }

  const migratedBlocks = blocks.filter(
    (block) => !(block.type === 'cta' && block.data?.title === 'Menos, mejor y para siempre.')
  );

  return {
    ...workspace,
    pages: workspace.pages.map((page) =>
      page.id === 'inicio' ? { ...page, blocks: migratedBlocks } : page
    ),
  };
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

function BlockIcon({ type, size = 16 }) {
  switch (type) {
    case 'hero':
      return <LayoutTemplate size={size} />;
    case 'services':
      return <LayoutGrid size={size} />;
    case 'products':
      return <ShoppingBag size={size} />;
    case 'newsletter':
      return <Mail size={size} />;
    case 'sustainability':
      return <Leaf size={size} />;
    case 'collections':
      return <Layers size={size} />;
    case 'cta':
      return <ArrowLeft size={size} style={{ transform: 'rotate(180deg)' }} />;
    case 'footer':
      return <PanelBottom size={size} />;
    case 'metrics':
      return <TrendingUp size={size} />;
    case 'testimonials':
      return <MessageSquareQuote size={size} />;
    case 'faq':
      return <HelpCircle size={size} />;
    case 'contact':
      return <Mail size={size} />;
    default:
      return <Layers size={size} />;
  }
}

function HeroWireframeOrb() {
  return (
    <svg
      className="site-hero-orb-svg"
      viewBox="0 0 360 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="studioOrbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.45" />
          <stop offset="65%" stopColor="#2563eb" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="studioOrbStroke" x1="40" y1="30" x2="310" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <circle cx="180" cy="160" r="138" fill="url(#studioOrbGlow)" />
      <g stroke="url(#studioOrbStroke)" strokeWidth="1.05">
        <circle cx="180" cy="160" r="108" />
        <ellipse cx="180" cy="160" rx="108" ry="38" />
        <ellipse cx="180" cy="160" rx="108" ry="66" />
        <ellipse cx="180" cy="160" rx="108" ry="92" />
        <ellipse cx="180" cy="160" rx="34" ry="108" />
        <ellipse cx="180" cy="160" rx="64" ry="108" />
        <ellipse cx="180" cy="160" rx="90" ry="108" />
        <ellipse cx="180" cy="160" rx="136" ry="44" transform="rotate(-18 180 160)" strokeDasharray="3 4" />
      </g>
      <circle cx="62" cy="74" r="2.2" fill="#bfdbfe" />
      <circle cx="305" cy="96" r="2.5" fill="#93c5fd" />
      <circle cx="290" cy="248" r="2" fill="#60a5fa" />
      <circle cx="80" cy="242" r="1.8" fill="#dbeafe" />
    </svg>
  );
}

function AccordionGroup({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="studio-accordion">
      <button
        type="button"
        className="studio-accordion-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <span>{title}</span>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && <div className="studio-accordion-body">{children}</div>}
    </div>
  );
}

function CanvasBlockPreview({ block, brand, isSelected, onSelect, onNavigatePage }) {
  const { type, data } = block;

  const renderBlockInner = () => {
    switch (type) {
      case 'hero':
        if (data.variant === 'editorial') {
          return (
            <div className="site-hero site-hero-editorial">
              <div className="site-hero-content">
                {data.eyebrow && <div className="site-hero-eyebrow">{data.eyebrow}</div>}
                <h1 className="site-hero-title">{data.title}</h1>
                <p className="site-hero-description">{data.description}</p>
                <div className="site-hero-actions">
                  {data.primaryBtnText && (
                    <button
                      type="button"
                      className="site-hero-btn-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigatePage('tienda');
                      }}
                    >
                      {data.primaryBtnText}
                      <ArrowRight size={17} />
                    </button>
                  )}
                  {data.secondaryBtnText && (
                    <button
                      type="button"
                      className="site-hero-btn-secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigatePage('contacto');
                      }}
                    >
                      {data.secondaryBtnText}
                    </button>
                  )}
                </div>
              </div>
              <div className="site-hero-visual">
                <img src={data.imageUrl} alt={data.imageAlt || ''} />
              </div>
            </div>
          );
        }
        return (
          <div className={`site-hero ${data.alignment === 'center' ? 'align-center' : ''}`}>
            <div className="site-hero-stars" aria-hidden="true" />
            <div className="site-hero-content">
              {data.eyebrow && (
                <div className="site-hero-eyebrow">
                  <span className="site-hero-eyebrow-dot" />
                  <span>{data.eyebrow}</span>
                </div>
              )}
              <h1 className="site-hero-title">{data.title}</h1>
              <p className="site-hero-description">{data.description}</p>
              <div className="site-hero-actions">
                {data.primaryBtnText && (
                  <button
                    type="button"
                    className="site-hero-btn-primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigatePage('servicios');
                    }}
                  >
                    {data.primaryBtnText}
                  </button>
                )}
                {data.secondaryBtnText && (
                  <button
                    type="button"
                    className="site-hero-btn-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigatePage('nosotros');
                    }}
                  >
                    {data.secondaryBtnText}
                  </button>
                )}
              </div>
            </div>
            {data.showOrb !== false && (
              <div className="site-hero-visual">
                <HeroWireframeOrb />
              </div>
            )}
          </div>
        );

      case 'services':
        return (
          <div className="site-section">
            <div className="site-section-header">
              {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
              <h2 className="site-section-title">{data.title}</h2>
              <p className="site-section-subtitle">{data.subtitle}</p>
            </div>
            <div className="site-cards-grid">
              {(data.items || []).map((item, idx) => (
                <article key={idx} className="site-feature-card">
                  <div className="site-feature-badge">{String(idx + 1).padStart(2, '0')}</div>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                  {item.meta && <span className="site-feature-meta">{item.meta}</span>}
                </article>
              ))}
            </div>
          </div>
        );

      case 'products':
        return (
          <div className="site-products-section">
            <div className="site-products-heading-row">
              <div className="site-section-header">
                {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
                <h2 className="site-section-title">{data.title}</h2>
                {data.subtitle && <p className="site-section-subtitle">{data.subtitle}</p>}
              </div>
              {data.showCatalogLink && (
                <button
                  type="button"
                  className="site-products-catalog-link"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigatePage('tienda');
                  }}
                >
                  {data.catalogButtonText || 'VER TODO EL CATÁLOGO'}
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
            <div className="site-products-grid">
              {(data.items || []).map((item, idx) => (
                <article key={`${item.title}-${idx}`} className="site-product-card">
                  <div className="site-product-image">
                    {item.imageUrl && <img src={item.imageUrl} alt={item.title} loading="lazy" />}
                    {item.badge && <span className="site-product-badge">{item.badge}</span>}
                    <button
                      type="button"
                      className="site-product-favorite"
                      aria-label={`Guardar ${item.title} en favoritos`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Heart size={14} />
                    </button>
                  </div>
                  <div className="site-product-info">
                    <div>
                      {item.category && <span className="site-product-category">{item.category}</span>}
                      <h3>{item.title}</h3>
                      {item.description && <p>{item.description}</p>}
                    </div>
                    <span>{item.meta}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        );

      case 'newsletter':
        return (
          <section className="site-newsletter">
            {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
            <h2>{data.title}</h2>
            <p>{data.subtitle}</p>
            <div className="site-newsletter-form">
              <input
                type="email"
                placeholder={data.emailPlaceholder}
                aria-label={data.emailPlaceholder}
              />
              <button type="button">{data.buttonText}</button>
            </div>
          </section>
        );

      case 'sustainability':
        return (
          <section className="site-sustainability">
            <div className="site-sustainability-heading">
              {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
              <h2>{data.title}</h2>
            </div>
            <div className="site-sustainability-content">
              {(data.paragraphs || []).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
              <div className="site-sustainability-values">
                {(data.items || []).map((item, idx) => (
                  <article key={`${item.title}-${idx}`} className="site-sustainability-value">
                    <Check size={18} aria-hidden="true" />
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'collections':
        return (
          <section className="site-collections-section">
            <div className="site-collections-heading">
              {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
              <h2>{data.title}</h2>
            </div>
            <div className="site-collections-grid">
              {(data.items || []).map((item, idx) => (
                <article key={`${item.title}-${idx}`} className="site-collection-card">
                  {item.imageUrl && <img src={item.imageUrl} alt={item.title} loading="lazy" />}
                  <div className="site-collection-overlay">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigatePage('tienda');
                      }}
                    >
                      {item.buttonText || 'VER COLECCIÓN'}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );

      case 'metrics':
        return (
          <div className="site-section is-tinted">
            <div className="site-section-header">
              {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
              <h2 className="site-section-title">{data.title}</h2>
              <p className="site-section-subtitle">{data.subtitle}</p>
            </div>
            <div className="site-metrics-grid">
              {(data.items || []).map((item, idx) => (
                <div key={idx} className="site-metric-box">
                  <div className="site-metric-value">{item.value}</div>
                  <div className="site-metric-label">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'testimonials':
        return (
          <div className="site-section">
            <div className="site-section-header">
              {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
              <h2 className="site-section-title">{data.title}</h2>
              <p className="site-section-subtitle">{data.subtitle}</p>
            </div>
            <div className="site-testimonials-grid">
              {(data.items || []).map((item, idx) => (
                <blockquote key={idx} className="site-testimonial-card" style={{ margin: 0 }}>
                  <p className="site-testimonial-quote">“{item.quote}”</p>
                  <div className="site-testimonial-author">{item.author}</div>
                  <div className="site-testimonial-role">{item.role}</div>
                </blockquote>
              ))}
            </div>
          </div>
        );

      case 'faq':
        return (
          <div className="site-section is-tinted">
            <div className="site-section-header">
              {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
              <h2 className="site-section-title">{data.title}</h2>
              <p className="site-section-subtitle">{data.subtitle}</p>
            </div>
            <div className="site-faq-list">
              {(data.items || []).map((item, idx) => (
                <div key={idx} className="site-faq-item">
                  <h4>{item.question}</h4>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'cta':
        return (
          <div className="site-section" style={{ paddingTop: 18, paddingBottom: 18 }}>
            <div className="site-cta-banner" style={{ margin: 0 }}>
              <div>
                <h3>{data.title}</h3>
                <p>{data.description}</p>
              </div>
              <button
                type="button"
                className="site-cta-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigatePage('contacto');
                }}
              >
                {data.buttonText}
              </button>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="site-section">
            <div className="site-section-header">
              {data.eyebrow && <span className="site-section-eyebrow">{data.eyebrow}</span>}
              <h2 className="site-section-title">{data.title}</h2>
              <p className="site-section-subtitle">{data.subtitle}</p>
            </div>
            <div className="site-contact-grid">
              <div className="site-contact-card">
                <div className="site-contact-row">
                  <Mail size={16} />
                  <span>{data.email}</span>
                </div>
                <div className="site-contact-row">
                  <Phone size={16} />
                  <span>{data.phone}</span>
                </div>
                <div className="site-contact-row">
                  <MapPin size={16} />
                  <span>{data.address}</span>
                </div>
              </div>
              <div className="site-contact-form-preview">
                <div className="site-mock-input">Nombre completo</div>
                <div className="site-mock-input">Correo corporativo</div>
                <div className="site-mock-input">¿En qué podemos ayudarte?</div>
                <button type="button" className="site-hero-btn-primary">
                  {data.buttonText || 'Enviar mensaje'}
                </button>
              </div>
            </div>
          </div>
        );

      case 'footer': {
        const footerLinks =
          brand.storefrontTheme === 'editorial'
            ? ['Inicio', 'Tienda', 'Contacto']
            : ['Inicio', 'Servicios', 'Nosotros', 'Contacto'];
        return (
          <div>
            <footer className="site-footer">
              <div>
                <div className="site-footer-brand">
                  <Sparkles size={16} />
                  <span>{brand.companyName}</span>
                </div>
                <p className="site-footer-desc">{data.description}</p>
              </div>
              <div>
                <h4 className="site-footer-heading">Navegación</h4>
                <ul className="site-footer-list">
                  {footerLinks.map((link) => <li key={link}>{link}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="site-footer-heading">Contacto global</h4>
                <ul className="site-footer-list">
                  <li>{data.email}</li>
                  <li>{data.phone}</li>
                  <li>{data.location}</li>
                </ul>
              </div>
            </footer>
            <div className="site-footer-bottom">
              <span>{data.copyright}</span>
              <span>Publicado con Serenzia Studio</span>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div
      className={`studio-canvas-block ${isSelected ? 'is-selected' : ''}`}
      onClick={() => onSelect(block.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(block.id);
        }
      }}
    >
      {isSelected && (
        <div className="studio-block-floating-tag">
          <Pencil size={12} />
          <span>{block.label}</span>
        </div>
      )}
      {renderBlockInner()}
    </div>
  );
}

function BlockInspector({
  block,
  blockIndex,
  totalBlocks,
  onChangeData,
  onRenameLabel,
  onMoveBlock,
  onDeleteBlock,
}) {
  const { type, data } = block;

  const updateItemField = (index, field, value) => {
    const nextItems = (data.items || []).map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    onChangeData({ items: nextItems });
  };

  const addListItem = (templateItem) => {
    onChangeData({ items: [...(data.items || []), templateItem] });
  };

  const removeListItem = (index) => {
    onChangeData({ items: (data.items || []).filter((_, idx) => idx !== index) });
  };

  return (
    <>
      <div className="studio-inspector-header">
        <div className="studio-inspector-title-wrap">
          <div className="studio-inspector-icon">
            <BlockIcon type={type} size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 className="studio-inspector-title">{block.label}</h3>
            <p className="studio-inspector-subtitle">Ajustes del bloque</p>
          </div>
        </div>
      </div>

      <div className="studio-inspector-scroll">
        <AccordionGroup title="Contenido" defaultOpen>
          <div className="studio-field">
            <label className="studio-field-label">Nombre en estructura</label>
            <input
              type="text"
              className="studio-input"
              value={block.label}
              onChange={(e) => onRenameLabel(e.target.value)}
            />
          </div>

          {type === 'hero' && (
            <>
              <div className="studio-field">
                <label className="studio-field-label">Etiqueta superior</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.eyebrow || ''}
                  onChange={(e) => onChangeData({ eyebrow: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Título</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.title || ''}
                  onChange={(e) => onChangeData({ title: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Descripción</label>
                <textarea
                  className="studio-textarea"
                  value={data.description || ''}
                  onChange={(e) => onChangeData({ description: e.target.value })}
                />
              </div>
              {data.variant === 'editorial' && (
                <>
                  <div className="studio-field">
                    <label className="studio-field-label">Imagen de portada (URL)</label>
                    <input
                      type="url"
                      className="studio-input"
                      value={data.imageUrl || ''}
                      onChange={(e) => onChangeData({ imageUrl: e.target.value })}
                    />
                  </div>
                  <div className="studio-field">
                    <label className="studio-field-label">Texto alternativo de imagen</label>
                    <input
                      type="text"
                      className="studio-input"
                      value={data.imageAlt || ''}
                      onChange={(e) => onChangeData({ imageAlt: e.target.value })}
                    />
                  </div>
                </>
              )}
            </>
          )}

          {(type === 'services' || type === 'products' || type === 'sustainability' || type === 'collections' || type === 'newsletter' || type === 'metrics' || type === 'testimonials' || type === 'faq' || type === 'contact') && (
            <>
              <div className="studio-field">
                <label className="studio-field-label">Etiqueta superior</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.eyebrow || ''}
                  onChange={(e) => onChangeData({ eyebrow: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Título de sección</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.title || ''}
                  onChange={(e) => onChangeData({ title: e.target.value })}
                />
              </div>
              {type !== 'sustainability' && type !== 'collections' && (
                <div className="studio-field">
                  <label className="studio-field-label">Subtítulo</label>
                  <textarea
                    className="studio-textarea"
                    value={data.subtitle || ''}
                    onChange={(e) => onChangeData({ subtitle: e.target.value })}
                  />
                </div>
              )}
            </>
          )}

          {type === 'cta' && (
            <>
              <div className="studio-field">
                <label className="studio-field-label">Título</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.title || ''}
                  onChange={(e) => onChangeData({ title: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Descripción</label>
                <textarea
                  className="studio-textarea"
                  value={data.description || ''}
                  onChange={(e) => onChangeData({ description: e.target.value })}
                />
              </div>
            </>
          )}

          {type === 'contact' && (
            <>
              <div className="studio-field">
                <label className="studio-field-label">Correo visible</label>
                <input
                  type="email"
                  className="studio-input"
                  value={data.email || ''}
                  onChange={(e) => onChangeData({ email: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Teléfono / WhatsApp</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.phone || ''}
                  onChange={(e) => onChangeData({ phone: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Ubicación / Cobertura</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.address || ''}
                  onChange={(e) => onChangeData({ address: e.target.value })}
                />
              </div>
            </>
          )}

          {type === 'footer' && (
            <>
              <div className="studio-field">
                <label className="studio-field-label">Resumen corporativo</label>
                <textarea
                  className="studio-textarea"
                  value={data.description || ''}
                  onChange={(e) => onChangeData({ description: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Correo de contacto</label>
                <input
                  type="email"
                  className="studio-input"
                  value={data.email || ''}
                  onChange={(e) => onChangeData({ email: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Teléfono</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.phone || ''}
                  onChange={(e) => onChangeData({ phone: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Sede / Región</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.location || ''}
                  onChange={(e) => onChangeData({ location: e.target.value })}
                />
              </div>
              <div className="studio-field">
                <label className="studio-field-label">Texto legal (Copyright)</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.copyright || ''}
                  onChange={(e) => onChangeData({ copyright: e.target.value })}
                />
              </div>
            </>
          )}
        </AccordionGroup>

        {(type === 'hero' || type === 'cta' || type === 'contact') && (
          <AccordionGroup title="Botón principal" defaultOpen>
            {type === 'hero' && (
              <>
                <div className="studio-field">
                  <label className="studio-field-label">Texto del botón</label>
                  <input
                    type="text"
                    className="studio-input"
                    value={data.primaryBtnText || ''}
                    onChange={(e) => onChangeData({ primaryBtnText: e.target.value })}
                  />
                </div>
                <div className="studio-field">
                  <label className="studio-field-label">Botón secundario</label>
                  <input
                    type="text"
                    className="studio-input"
                    value={data.secondaryBtnText || ''}
                    onChange={(e) => onChangeData({ secondaryBtnText: e.target.value })}
                  />
                </div>
                <div className="studio-field">
                  <label className="studio-field-label">Alineación</label>
                  <div className="studio-segmented">
                    <button
                      type="button"
                      className={`studio-segmented-btn ${data.alignment !== 'center' ? 'is-active' : ''}`}
                      onClick={() => onChangeData({ alignment: 'left' })}
                    >
                      Izquierda + Orbe
                    </button>
                    <button
                      type="button"
                      className={`studio-segmented-btn ${data.alignment === 'center' ? 'is-active' : ''}`}
                      onClick={() => onChangeData({ alignment: 'center' })}
                    >
                      Centrado
                    </button>
                  </div>
                </div>
              </>
            )}

            {(type === 'cta' || type === 'contact') && (
              <div className="studio-field">
                <label className="studio-field-label">Texto del botón</label>
                <input
                  type="text"
                  className="studio-input"
                  value={data.buttonText || ''}
                  onChange={(e) => onChangeData({ buttonText: e.target.value })}
                />
              </div>
            )}
          </AccordionGroup>
        )}

        {type === 'sustainability' && (
          <AccordionGroup title="Textos del compromiso" defaultOpen>
            {(data.paragraphs || []).map((paragraph, idx) => (
              <div className="studio-field" key={idx}>
                <label className="studio-field-label">Párrafo {idx + 1}</label>
                <textarea
                  className="studio-textarea"
                  value={paragraph}
                  onChange={(e) =>
                    onChangeData({
                      paragraphs: data.paragraphs.map((text, paragraphIndex) =>
                        paragraphIndex === idx ? e.target.value : text
                      ),
                    })
                  }
                />
              </div>
            ))}
            <div className="studio-field">
              <label className="studio-field-label">Compromisos destacados</label>
            </div>
            {(data.items || []).map((item, idx) => (
              <div className="studio-item-editor" key={idx}>
                <div className="studio-item-editor-head">
                  <span>Compromiso #{idx + 1}</span>
                  <button
                    type="button"
                    className="studio-mini-danger-btn"
                    title="Eliminar compromiso"
                    onClick={() => removeListItem(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Título"
                  value={item.title}
                  onChange={(e) => updateItemField(idx, 'title', e.target.value)}
                />
                <textarea
                  className="studio-textarea"
                  placeholder="Descripción"
                  value={item.description}
                  onChange={(e) => updateItemField(idx, 'description', e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              className="studio-secondary-btn"
              onClick={() => addListItem({ title: 'Nuevo compromiso', description: 'Describe nuestra práctica responsable.' })}
            >
              <Plus size={15} />
              Añadir compromiso
            </button>
          </AccordionGroup>
        )}

        {type === 'collections' && (
          <AccordionGroup title={`Colecciones (${(data.items || []).length})`} defaultOpen>
            {(data.items || []).map((item, idx) => (
              <div className="studio-item-editor" key={idx}>
                <div className="studio-item-editor-head">
                  <span>Colección #{idx + 1}</span>
                  <button
                    type="button"
                    className="studio-mini-danger-btn"
                    title="Eliminar colección"
                    onClick={() => removeListItem(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Nombre de la colección"
                  value={item.title}
                  onChange={(e) => updateItemField(idx, 'title', e.target.value)}
                />
                <textarea
                  className="studio-textarea"
                  placeholder="Descripción"
                  value={item.description}
                  onChange={(e) => updateItemField(idx, 'description', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Texto del botón"
                  value={item.buttonText || ''}
                  onChange={(e) => updateItemField(idx, 'buttonText', e.target.value)}
                />
                <input
                  type="url"
                  className="studio-input"
                  placeholder="URL de imagen"
                  value={item.imageUrl || ''}
                  onChange={(e) => updateItemField(idx, 'imageUrl', e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              className="studio-secondary-btn"
              onClick={() =>
                addListItem({
                  title: 'Nueva colección',
                  description: 'Describe esta colección.',
                  buttonText: 'VER COLECCIÓN',
                  imageUrl: '',
                })
              }
            >
              <Plus size={15} />
              Añadir colección
            </button>
          </AccordionGroup>
        )}

        {type === 'newsletter' && (
          <AccordionGroup title="Formulario de suscripción" defaultOpen>
            <div className="studio-field">
              <label className="studio-field-label">Texto del campo de correo</label>
              <input
                type="text"
                className="studio-input"
                value={data.emailPlaceholder || ''}
                onChange={(e) => onChangeData({ emailPlaceholder: e.target.value })}
              />
            </div>
            <div className="studio-field">
              <label className="studio-field-label">Texto del botón</label>
              <input
                type="text"
                className="studio-input"
                value={data.buttonText || ''}
                onChange={(e) => onChangeData({ buttonText: e.target.value })}
              />
            </div>
          </AccordionGroup>
        )}

        {type === 'services' && (
          <AccordionGroup title={`Tarjetas (${(data.items || []).length})`} defaultOpen>
            {(data.items || []).map((item, idx) => (
              <div key={idx} className="studio-item-editor">
                <div className="studio-item-editor-head">
                  <span>Servicio #{idx + 1}</span>
                  <button
                    type="button"
                    className="studio-mini-danger-btn"
                    title="Eliminar tarjeta"
                    onClick={() => removeListItem(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Título"
                  value={item.title}
                  onChange={(e) => updateItemField(idx, 'title', e.target.value)}
                />
                <textarea
                  className="studio-textarea"
                  placeholder="Descripción"
                  value={item.description}
                  onChange={(e) => updateItemField(idx, 'description', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Categoría o etiqueta"
                  value={item.meta || ''}
                  onChange={(e) => updateItemField(idx, 'meta', e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              className="studio-secondary-btn"
              onClick={() =>
                addListItem({
                  title: 'Nuevo servicio',
                  description: 'Describe cómo este servicio aporta valor a tus clientes.',
                  meta: 'Destacado',
                })
              }
            >
              <Plus size={15} />
              Añadir servicio
            </button>
          </AccordionGroup>
        )}

        {type === 'products' && (
          <AccordionGroup title={`Productos (${(data.items || []).length})`} defaultOpen>
            {(data.items || []).map((item, idx) => (
              <div key={idx} className="studio-item-editor">
                <div className="studio-item-editor-head">
                  <span>Producto #{idx + 1}</span>
                  <button
                    type="button"
                    className="studio-mini-danger-btn"
                    title="Eliminar producto"
                    onClick={() => removeListItem(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Categoría"
                  value={item.category || ''}
                  onChange={(e) => updateItemField(idx, 'category', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Nombre del producto"
                  value={item.title}
                  onChange={(e) => updateItemField(idx, 'title', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Material y color"
                  value={item.description}
                  onChange={(e) => updateItemField(idx, 'description', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Precio"
                  value={item.meta || ''}
                  onChange={(e) => updateItemField(idx, 'meta', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Etiqueta (por ejemplo, Novedad)"
                  value={item.badge || ''}
                  onChange={(e) => updateItemField(idx, 'badge', e.target.value)}
                />
                <input
                  type="url"
                  className="studio-input"
                  placeholder="URL de imagen"
                  value={item.imageUrl || ''}
                  onChange={(e) => updateItemField(idx, 'imageUrl', e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              className="studio-secondary-btn"
              onClick={() =>
                addListItem({
                  title: 'Nueva prenda',
                  description: 'Material · Color',
                  meta: '$ 0',
                  imageUrl: '',
                })
              }
            >
              <Plus size={15} />
              Añadir producto
            </button>
            <div className="studio-field">
              <label className="studio-field-label">Botón de catálogo</label>
              <input
                type="text"
                className="studio-input"
                value={data.catalogButtonText || ''}
                onChange={(e) => onChangeData({ catalogButtonText: e.target.value })}
              />
            </div>
          </AccordionGroup>
        )}

        {type === 'metrics' && (
          <AccordionGroup title="Indicadores" defaultOpen>
            {(data.items || []).map((item, idx) => (
              <div key={idx} className="studio-item-editor">
                <div className="studio-item-editor-head">
                  <span>Métrica #{idx + 1}</span>
                  <button
                    type="button"
                    className="studio-mini-danger-btn"
                    onClick={() => removeListItem(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Valor (ej. +150)"
                  value={item.value}
                  onChange={(e) => updateItemField(idx, 'value', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Etiqueta"
                  value={item.label}
                  onChange={(e) => updateItemField(idx, 'label', e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              className="studio-secondary-btn"
              onClick={() => addListItem({ value: '24/7', label: 'Soporte mundial' })}
            >
              <Plus size={15} />
              Añadir métrica
            </button>
          </AccordionGroup>
        )}

        {type === 'testimonials' && (
          <AccordionGroup title="Testimonios" defaultOpen>
            {(data.items || []).map((item, idx) => (
              <div key={idx} className="studio-item-editor">
                <div className="studio-item-editor-head">
                  <span>Cliente #{idx + 1}</span>
                  <button
                    type="button"
                    className="studio-mini-danger-btn"
                    onClick={() => removeListItem(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <textarea
                  className="studio-textarea"
                  placeholder="Cita"
                  value={item.quote}
                  onChange={(e) => updateItemField(idx, 'quote', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Nombre"
                  value={item.author}
                  onChange={(e) => updateItemField(idx, 'author', e.target.value)}
                />
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Cargo / Ciudad"
                  value={item.role}
                  onChange={(e) => updateItemField(idx, 'role', e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              className="studio-secondary-btn"
              onClick={() =>
                addListItem({
                  quote: 'Excelente atención y resultados sobresalientes para nuestra compañía.',
                  author: 'Nuevo Cliente',
                  role: 'Dirección General',
                })
              }
            >
              <Plus size={15} />
              Añadir testimonio
            </button>
          </AccordionGroup>
        )}

        {type === 'faq' && (
          <AccordionGroup title="Preguntas" defaultOpen>
            {(data.items || []).map((item, idx) => (
              <div key={idx} className="studio-item-editor">
                <div className="studio-item-editor-head">
                  <span>Pregunta #{idx + 1}</span>
                  <button
                    type="button"
                    className="studio-mini-danger-btn"
                    onClick={() => removeListItem(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Pregunta"
                  value={item.question}
                  onChange={(e) => updateItemField(idx, 'question', e.target.value)}
                />
                <textarea
                  className="studio-textarea"
                  placeholder="Respuesta"
                  value={item.answer}
                  onChange={(e) => updateItemField(idx, 'answer', e.target.value)}
                />
              </div>
            ))}
            <button
              type="button"
              className="studio-secondary-btn"
              onClick={() =>
                addListItem({
                  question: '¿Cómo iniciar un proyecto?',
                  answer: 'Agenda una llamada desde nuestra página de contacto.',
                })
              }
            >
              <Plus size={15} />
              Añadir pregunta
            </button>
          </AccordionGroup>
        )}

        <AccordionGroup title="Organizar bloque" defaultOpen={false}>
          <div className="studio-block-actions-row">
            <button
              type="button"
              className="studio-secondary-btn"
              disabled={blockIndex === 0}
              onClick={() => onMoveBlock(-1)}
            >
              <ArrowUp size={14} />
              Subir
            </button>
            <button
              type="button"
              className="studio-secondary-btn"
              disabled={blockIndex === totalBlocks - 1}
              onClick={() => onMoveBlock(1)}
            >
              <ArrowDown size={14} />
              Bajar
            </button>
          </div>
          <button
            type="button"
            className="studio-danger-btn"
            onClick={onDeleteBlock}
          >
            <Trash2 size={14} />
            Eliminar bloque de la página
          </button>
        </AccordionGroup>
      </div>
    </>
  );
}

function BrandInspector({ brand, onChangeBrand }) {
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeBrand({ logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <div className="studio-inspector-header">
        <div className="studio-inspector-title-wrap">
          <div className="studio-inspector-icon">
            <SlidersHorizontal size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 className="studio-inspector-title">Identidad de marca</h3>
            <p className="studio-inspector-subtitle">Presencia global ante clientes</p>
          </div>
        </div>
      </div>

      <div className="studio-inspector-scroll">
        <AccordionGroup title="Empresa y dominio mundial" defaultOpen>
          <div className="studio-field">
            <label className="studio-field-label">Nombre visible de la empresa</label>
            <input
              type="text"
              className="studio-input"
              value={brand.companyName}
              onChange={(e) => onChangeBrand({ companyName: e.target.value })}
            />
          </div>
          <div className="studio-field">
            <label className="studio-field-label">Dominio público</label>
            <input
              type="text"
              className="studio-input"
              value={brand.domain}
              onChange={(e) => onChangeBrand({ domain: e.target.value.toLowerCase().trim() })}
            />
          </div>
          <div className="studio-field">
            <label className="studio-field-label">Botón superior (Barra de navegación)</label>
            <input
              type="text"
              className="studio-input"
              value={brand.navCtaText}
              onChange={(e) => onChangeBrand({ navCtaText: e.target.value })}
            />
          </div>
          <div className="studio-field">
            <label className="studio-field-label">Logotipo de empresa</label>
            <div className="studio-logo-upload">
              <label className="studio-upload-label">
                <Upload size={14} />
                <span>{brand.logoDataUrl ? 'Cambiar logo' : 'Subir imagen'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="studio-hidden-file"
                  onChange={handleLogoUpload}
                />
              </label>
              {brand.logoDataUrl && (
                <button
                  type="button"
                  className="studio-mini-danger-btn"
                  title="Quitar logo"
                  onClick={() => onChangeBrand({ logoDataUrl: '' })}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>
        </AccordionGroup>

        <AccordionGroup title="Paleta y estilo visual" defaultOpen>
          <div className="studio-field">
            <label className="studio-field-label">Color principal de marca</label>
            <div className="studio-swatches">
              {BRAND_COLOR_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  className={`studio-swatch-btn ${brand.primaryColor === hex ? 'is-active' : ''}`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Color ${hex}`}
                  onClick={() => onChangeBrand({ primaryColor: hex })}
                />
              ))}
              <input
                type="color"
                className="studio-color-input"
                value={brand.primaryColor}
                onChange={(e) => onChangeBrand({ primaryColor: e.target.value })}
                title="Color personalizado"
              />
            </div>
          </div>

          <div className="studio-field">
            <label className="studio-field-label">Fondo de portada</label>
            <div className="studio-swatches">
              {DARK_THEME_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  title={preset.label}
                  className={`studio-swatch-btn ${brand.darkBg === preset.dark ? 'is-active' : ''}`}
                  style={{ background: `linear-gradient(135deg, ${preset.dark}, ${preset.accent})` }}
                  onClick={() => onChangeBrand({ darkBg: preset.dark, darkAccent: preset.accent })}
                />
              ))}
            </div>
          </div>

          <div className="studio-field">
            <label className="studio-field-label">Tipografía del sitio</label>
            <select
              className="studio-select"
              value={brand.fontFamily}
              onChange={(e) => onChangeBrand({ fontFamily: e.target.value })}
            >
              <option value="Inter, system-ui, -apple-system, sans-serif">Inter · Moderna SaaS</option>
              <option value="'Plus Jakarta Sans', system-ui, sans-serif">Jakarta · Geométrica</option>
              <option value="Georgia, 'Times New Roman', serif">Editorial · Clásica</option>
            </select>
          </div>
        </AccordionGroup>

        <AccordionGroup title="SEO y alcance global" defaultOpen={false}>
          <div className="studio-field">
            <label className="studio-field-label">Título en buscadores</label>
            <input
              type="text"
              className="studio-input"
              value={brand.seoTitle}
              onChange={(e) => onChangeBrand({ seoTitle: e.target.value })}
            />
          </div>
          <div className="studio-field">
            <label className="studio-field-label">Descripción global</label>
            <textarea
              className="studio-textarea"
              value={brand.seoDescription}
              onChange={(e) => onChangeBrand({ seoDescription: e.target.value })}
            />
          </div>
        </AccordionGroup>
      </div>
    </>
  );
}

export default function Studio() {
  const navigate = useNavigate();
  const user = useMemo(() => readStoredUser(), []);

  const workspaceStorageKey = useMemo(() => {
    const identifier = user?.comercio_id || user?.id || user?.email || 'default';
    return `${STORAGE_PREFIX}${identifier}`;
  }, [user]);

  const [workspace, setWorkspace] = useState(() => {
    try {
      const saved = localStorage.getItem(workspaceStorageKey);
      if (saved) {
        return migrateEditorialSections(migrateLegacyWorkspace(JSON.parse(saved)));
      }
    } catch {
      // Fallback to initial template if stored JSON is corrupted
    }
    return createInitialWorkspace({ nombre: user?.name });
  });

  const [history, setHistory] = useState(() => [workspace]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [activePageId, setActivePageId] = useState('inicio');
  const [selectedBlockId, setSelectedBlockId] = useState(() => {
    const firstPage = workspace.pages?.[0];
    return firstPage?.blocks?.[0]?.id || null;
  });
  const [inspectorMode, setInspectorMode] = useState('block'); // 'block' | 'brand'
  const [viewportMode, setViewportMode] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [isPreviewExpanded, setIsPreviewExpanded] = useState(false);
  const [showAddBlockMenu, setShowAddBlockMenu] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, variant = 'default') => {
    setToast({ message, variant });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Protect route if session token is missing
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/InicioSesion/');
    }
  }, [navigate]);

  // Persist admin workspace automatically
  useEffect(() => {
    try {
      localStorage.setItem(workspaceStorageKey, JSON.stringify(workspace));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [workspace, workspaceStorageKey]);

  // Hydrate authentic company info from backend if this is a fresh workspace
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const alreadyCustomized = Boolean(localStorage.getItem(workspaceStorageKey));
    let cancelled = false;

    const fetchCompanyProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/api/perfil`, { headers: getAuthHeaders() });
        if (!res.ok) return;
        const payload = await res.json();
        if (cancelled || !payload?.empresa) return;

        if (!alreadyCustomized) {
          const seeded = createInitialWorkspace(payload.empresa);
          setWorkspace(seeded);
          setHistory([seeded]);
          setHistoryIndex(0);
          setSelectedBlockId(seeded.pages[0]?.blocks[0]?.id || null);
        }
      } catch {
        // Offline / backend unreachable fallback keeps default template active
      }
    };

    fetchCompanyProfile();
    return () => {
      cancelled = true;
    };
  }, [workspaceStorageKey]);

  const commitWorkspaceChange = useCallback(
    (updater) => {
      setWorkspace((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        setHistory((prevHist) => {
          const sliced = prevHist.slice(0, historyIndex + 1);
          const updated = [...sliced, next].slice(-MAX_HISTORY_ENTRIES);
          setHistoryIndex(updated.length - 1);
          return updated;
        });
        return next;
      });
    },
    [historyIndex]
  );

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prevSnapshot = history[historyIndex - 1];
    setHistoryIndex(historyIndex - 1);
    setWorkspace(prevSnapshot);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextSnapshot = history[historyIndex + 1];
    setHistoryIndex(historyIndex + 1);
    setWorkspace(nextSnapshot);
  };

  const activePage = useMemo(
    () => workspace.pages.find((p) => p.id === activePageId) || workspace.pages[0],
    [workspace.pages, activePageId]
  );

  const selectedBlockIndex = useMemo(
    () => activePage?.blocks.findIndex((b) => b.id === selectedBlockId) ?? -1,
    [activePage, selectedBlockId]
  );

  const selectedBlock =
    selectedBlockIndex >= 0 ? activePage.blocks[selectedBlockIndex] : activePage?.blocks[0] || null;

  const handleSelectPage = (pageId) => {
    const targetPage = workspace.pages.find((p) => p.id === pageId);
    setActivePageId(pageId);
    setSelectedBlockId(targetPage?.blocks?.[0]?.id || null);
    setInspectorMode('block');
    setShowAddBlockMenu(false);
  };

  const handleSelectBlock = (blockId) => {
    setSelectedBlockId(blockId);
    setInspectorMode('block');
  };

  const handleToggleBlockVisibility = (blockId) => {
    commitWorkspaceChange((prev) => ({
      ...prev,
      pages: prev.pages.map((page) =>
        page.id !== activePage.id
          ? page
          : {
              ...page,
              blocks: page.blocks.map((block) =>
                block.id === blockId ? { ...block, visible: !block.visible } : block
              ),
            }
      ),
    }));
  };

  const handleUpdateBlockData = (patch) => {
    if (!selectedBlock) return;
    commitWorkspaceChange((prev) => ({
      ...prev,
      pages: prev.pages.map((page) =>
        page.id !== activePage.id
          ? page
          : {
              ...page,
              blocks: page.blocks.map((block) =>
                block.id === selectedBlock.id
                  ? { ...block, data: { ...block.data, ...patch } }
                  : block
              ),
            }
      ),
    }));
  };

  const handleRenameBlockLabel = (label) => {
    if (!selectedBlock) return;
    commitWorkspaceChange((prev) => ({
      ...prev,
      pages: prev.pages.map((page) =>
        page.id !== activePage.id
          ? page
          : {
              ...page,
              blocks: page.blocks.map((block) =>
                block.id === selectedBlock.id ? { ...block, label } : block
              ),
            }
      ),
    }));
  };

  const handleMoveBlock = (direction) => {
    if (selectedBlockIndex < 0) return;
    const targetIndex = selectedBlockIndex + direction;
    if (targetIndex < 0 || targetIndex >= activePage.blocks.length) return;

    commitWorkspaceChange((prev) => ({
      ...prev,
      pages: prev.pages.map((page) => {
        if (page.id !== activePage.id) return page;
        const reordered = [...page.blocks];
        const [moved] = reordered.splice(selectedBlockIndex, 1);
        reordered.splice(targetIndex, 0, moved);
        return { ...page, blocks: reordered };
      }),
    }));
  };

  const handleDeleteBlock = () => {
    if (!selectedBlock) return;
    const remaining = activePage.blocks.filter((b) => b.id !== selectedBlock.id);
    commitWorkspaceChange((prev) => ({
      ...prev,
      pages: prev.pages.map((page) =>
        page.id !== activePage.id ? page : { ...page, blocks: remaining }
      ),
    }));
    setSelectedBlockId(remaining[0]?.id || null);
    showToast('Bloque eliminado de esta página');
  };

  const handleAddBlock = (type) => {
    const newBlock = createBlockTemplate(type, workspace.brand.companyName);
    commitWorkspaceChange((prev) => ({
      ...prev,
      pages: prev.pages.map((page) =>
        page.id !== activePage.id
          ? page
          : { ...page, blocks: [...page.blocks, newBlock] }
      ),
    }));
    setSelectedBlockId(newBlock.id);
    setInspectorMode('block');
    setShowAddBlockMenu(false);
    showToast(`Bloque "${newBlock.label}" agregado`);
  };

  const handleUpdateBrand = (patch) => {
    commitWorkspaceChange((prev) => ({
      ...prev,
      brand: { ...prev.brand, ...patch },
    }));
  };

  const syncCompanyWithBackend = async (nextStatus) => {
    setIsSaving(true);
    const updatedAt = new Date().toISOString();

    setWorkspace((prev) => ({
      ...prev,
      status: nextStatus || prev.status,
      lastSavedAt: updatedAt,
    }));

    try {
      const token = localStorage.getItem('token');
      if (token) {
        await fetch(`${API_URL}/api/perfil/empresa`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            nombre: workspace.brand.companyName,
            descripcion: workspace.brand.seoDescription,
            sitio_web: `https://${workspace.brand.domain}`,
          }),
        });
      }
    } catch {
      // Local workspace save remains intact even if backend sync is unavailable
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    await syncCompanyWithBackend('draft');
    showToast('Borrador guardado en tu espacio de trabajo');
  };

  const handlePublishGlobal = async () => {
    await syncCompanyWithBackend('published');
    showToast(`Sitio publicado para todo el mundo en ${workspace.brand.domain}`, 'success');
  };

  const visibleBlocks = (activePage?.blocks || []).filter((block) => block.visible);
  const fullUrlDisplay = `${workspace.brand.domain}${activePage?.path || ''}`;
  const isPublished = workspace.status === 'published';

  const siteCssVars = {
    '--site-primary': workspace.brand.primaryColor,
    '--site-dark': workspace.brand.darkBg,
    '--site-dark-accent': workspace.brand.darkAccent,
    '--site-font': workspace.brand.fontFamily,
  };

  const deviceLabel =
    viewportMode === 'desktop'
      ? 'Escritorio'
      : viewportMode === 'tablet'
        ? 'Tablet · 768px'
        : 'Móvil · 400px';

  return (
    <div className="studio-shell">
      {/* Top Workspace Bar */}
      <header className="studio-topbar">
        <div className="studio-topbar-left">
          <button
            type="button"
            className="studio-back-btn"
            onClick={() => navigate('/panel.admin/')}
            title="Regresar al Panel de Administración"
          >
            <ArrowLeft size={15} />
            <span>Panel</span>
          </button>

          <span className="studio-topbar-divider" aria-hidden="true" />

          <div className="studio-breadcrumb">
            <span className="studio-breadcrumb-root">
              <Layers size={16} />
              <span>Editor</span>
            </span>
            <ChevronRight size={15} className="studio-breadcrumb-sep" />
            <span className="studio-breadcrumb-page">{activePage?.name || 'Inicio'}</span>
          </div>

          <span className="studio-company-chip" title={workspace.brand.companyName}>
            <Globe size={12} />
            {workspace.brand.companyName}
          </span>
        </div>

        {/* Device Viewport Switcher */}
        <div className="studio-viewport-group" role="group" aria-label="Vista por dispositivo">
          <button
            type="button"
            className={`studio-viewport-btn ${viewportMode === 'desktop' ? 'is-active' : ''}`}
            onClick={() => setViewportMode('desktop')}
            title="Vista escritorio"
          >
            <Monitor size={17} />
          </button>
          <button
            type="button"
            className={`studio-viewport-btn ${viewportMode === 'tablet' ? 'is-active' : ''}`}
            onClick={() => setViewportMode('tablet')}
            title="Vista tablet"
          >
            <Tablet size={17} />
          </button>
          <button
            type="button"
            className={`studio-viewport-btn ${viewportMode === 'mobile' ? 'is-active' : ''}`}
            onClick={() => setViewportMode('mobile')}
            title="Vista móvil"
          >
            <Smartphone size={17} />
          </button>
        </div>

        {/* Topbar Actions */}
        <div className="studio-topbar-right">
          <button
            type="button"
            className="studio-icon-btn"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            title="Deshacer"
          >
            <Undo2 size={17} />
          </button>
          <button
            type="button"
            className="studio-icon-btn"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            title="Rehacer"
          >
            <Redo2 size={17} />
          </button>
          <button
            type="button"
            className={`studio-icon-btn ${isPreviewExpanded ? 'is-active' : ''}`}
            onClick={() => setIsPreviewExpanded((prev) => !prev)}
            title={isPreviewExpanded ? 'Mostrar paneles de edición' : 'Expandir vista previa'}
          >
            {isPreviewExpanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>

          <button
            type="button"
            className="studio-save-btn"
            onClick={handleSaveDraft}
            disabled={isSaving}
          >
            <Save size={15} />
            <span>Guardar</span>
          </button>

          <button
            type="button"
            className={`studio-publish-btn ${isPublished ? 'is-published' : ''}`}
            onClick={handlePublishGlobal}
            disabled={isSaving}
          >
            {isPublished ? <Check size={15} /> : <Globe size={15} />}
            <span>{isPublished ? 'Publicado' : 'Publicar'}</span>
          </button>
        </div>
      </header>

      {/* Main 3-Column Studio Workspace */}
      <div className={`studio-workspace ${isPreviewExpanded ? 'is-preview-expanded' : ''}`}>
        {/* Left Sidebar: Pages & Structure */}
        <aside className="studio-sidebar-left" aria-label="Páginas y estructura">
          <div className="studio-sidebar-scroll">
            <div>
              <div className="studio-sidebar-section-header">
                <span className="studio-sidebar-label">Páginas</span>
              </div>
              <div className="studio-pages-list">
                {workspace.pages.map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    className={`studio-page-item ${activePageId === page.id ? 'is-active' : ''}`}
                    onClick={() => handleSelectPage(page.id)}
                  >
                    <FileText size={16} />
                    <span>{page.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="studio-sidebar-divider" />

            <div>
              <div className="studio-sidebar-section-header">
                <span className="studio-sidebar-label">Estructura de página</span>
                <span className="studio-count-pill">{activePage?.blocks.length || 0}</span>
              </div>

              <div className="studio-blocks-list">
                {(activePage?.blocks || []).map((block) => {
                  const isSelected =
                    inspectorMode === 'block' && selectedBlock?.id === block.id;

                  return (
                    <div
                      key={block.id}
                      className={`studio-block-row ${isSelected ? 'is-active' : ''} ${
                        !block.visible ? 'is-hidden-block' : ''
                      }`}
                    >
                      <button
                        type="button"
                        className="studio-block-select-btn"
                        onClick={() => handleSelectBlock(block.id)}
                      >
                        <BlockIcon type={block.type} size={16} />
                        <span>{block.label}</span>
                      </button>

                      <button
                        type="button"
                        className="studio-block-visibility-btn"
                        onClick={() => handleToggleBlockVisibility(block.id)}
                        title={block.visible ? 'Ocultar bloque' : 'Mostrar bloque'}
                      >
                        {block.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="studio-add-block-wrapper">
                <button
                  type="button"
                  className="studio-add-block-btn"
                  onClick={() => setShowAddBlockMenu((prev) => !prev)}
                >
                  <Plus size={15} />
                  <span>Agregar bloque</span>
                </button>

                {showAddBlockMenu && (
                  <div className="studio-block-catalog" role="menu">
                    <div className="studio-catalog-title">Secciones disponibles</div>
                    {BLOCK_CATALOG.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        className="studio-catalog-item"
                        onClick={() => handleAddBlock(item.type)}
                      >
                        <BlockIcon type={item.type} size={15} />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="studio-sidebar-footer">
            <button
              type="button"
              className={`studio-brand-trigger ${inspectorMode === 'brand' ? 'is-active' : ''}`}
              onClick={() => setInspectorMode('brand')}
            >
              <span className="studio-brand-trigger-left">
                <SlidersHorizontal size={16} />
                <span>Identidad de marca</span>
              </span>
              <ChevronRight size={16} />
            </button>
          </div>
        </aside>

        {/* Center Canvas */}
        <main className="studio-canvas-area">
          <div className="studio-canvas-meta">
            <div className="studio-canvas-label-group">
              <span className="studio-canvas-label">Lienzo del sitio</span>
              <span className="studio-device-badge">{deviceLabel}</span>
            </div>
            <span className={`studio-status-pill ${isPublished ? 'is-published' : ''}`}>
              <span className="studio-status-dot" />
              {isPublished ? 'Publicado · En línea mundial' : 'Borrador'}
            </span>
          </div>

          <div className="studio-browser-wrapper">
            <div className={`studio-browser-frame is-${viewportMode}`}>
              {/* Browser Window Chrome */}
              <div className="studio-browser-chrome">
                <div className="studio-traffic-lights" aria-hidden="true">
                  <span className="studio-traffic-dot red" />
                  <span className="studio-traffic-dot yellow" />
                  <span className="studio-traffic-dot green" />
                </div>

                <div className="studio-address-bar" title={`https://${fullUrlDisplay}`}>
                  <Globe size={12} className="studio-address-globe" />
                  <span>{fullUrlDisplay}</span>
                </div>

                <div />
              </div>

              {/* Live Public Website Preview */}
              <div
                className={`studio-site-viewport ${
                  workspace.brand.storefrontTheme === 'editorial' ? 'is-editorial' : ''
                }`}
                style={siteCssVars}
              >
                <nav className="site-navbar">
                  <div className="site-brand">
                    {workspace.brand.logoDataUrl ? (
                      <img
                        src={workspace.brand.logoDataUrl}
                        alt={workspace.brand.companyName}
                        className="site-brand-logo-img"
                      />
                    ) : workspace.brand.storefrontTheme !== 'editorial' ? (
                      <span className="site-brand-mark">
                        <Sparkles size={15} />
                      </span>
                    ) : null}
                    <span>{workspace.brand.companyName}</span>
                  </div>

                  <div className="site-nav-links">
                    {workspace.pages.map((page) => (
                      <button
                        key={page.id}
                        type="button"
                        className={`site-nav-link ${activePageId === page.id ? 'is-active' : ''}`}
                        onClick={() => handleSelectPage(page.id)}
                      >
                        {page.name}
                      </button>
                    ))}
                  </div>

                  {workspace.brand.storefrontTheme === 'editorial' ? (
                    <div className="site-nav-icons" role="group" aria-label="Accesos rápidos">
                      <button type="button" aria-label="Buscar"><Search size={19} /></button>
                      <button type="button" aria-label="Mi cuenta"><UserRound size={19} /></button>
                      <button type="button" aria-label="Bolsa de compras"><ShoppingBag size={19} /></button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="site-nav-cta"
                      onClick={() => handleSelectPage('contacto')}
                    >
                      <span>{workspace.brand.navCtaText}</span>
                      <ChevronRight size={14} />
                    </button>
                  )}
                </nav>

                {visibleBlocks.length === 0 ? (
                  <div className="site-empty-page">
                    <p>No hay bloques visibles en esta página. Activa o agrega un bloque desde el panel izquierdo.</p>
                  </div>
                ) : (
                  visibleBlocks.map((block) => (
                    <CanvasBlockPreview
                      key={block.id}
                      block={block}
                      brand={workspace.brand}
                      isSelected={
                        !isPreviewExpanded &&
                        inspectorMode === 'block' &&
                        selectedBlock?.id === block.id
                      }
                      onSelect={handleSelectBlock}
                      onNavigatePage={handleSelectPage}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Right Inspector Panel */}
        <aside className="studio-inspector" aria-label="Inspector de propiedades">
          {inspectorMode === 'brand' || !selectedBlock ? (
            <BrandInspector
              brand={workspace.brand}
              onChangeBrand={handleUpdateBrand}
            />
          ) : (
            <BlockInspector
              block={selectedBlock}
              blockIndex={selectedBlockIndex}
              totalBlocks={activePage.blocks.length}
              onChangeData={handleUpdateBlockData}
              onRenameLabel={handleRenameBlockLabel}
              onMoveBlock={handleMoveBlock}
              onDeleteBlock={handleDeleteBlock}
            />
          )}
        </aside>
      </div>

      {toast && (
        <div className={`studio-toast ${toast.variant === 'success' ? 'is-success' : ''}`} role="status">
          <Check size={15} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
