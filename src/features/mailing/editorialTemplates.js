/**
 * Plantillas prehechas 100% editables para MailingBuilder (Mailing Lab)
 * ---------------------------------------------------------------------
 * Todos los textos, etiquetas, cifras, imágenes, leyendas, botones y enlaces
 * (incluidas redes sociales) son completamente editables desde el panel izquierdo.
 *
 * Plantillas incluidas:
 *  - EDITORIAL_TEMPLATE: Boletín narrativo con postales, cuadrícula 2×2 y especial audiovisual.
 *  - MONTHLY_TEMPLATE:   Actualización Mensual para ONG de conservación (KPIs, historia de campo, breves de socios y agenda).
 *  - QUARTERLY_TEMPLATE: Reporte Trimestral de Impacto para socios/donantes (tablero oscuro, avances regionales, crónica visual y videos).
 */

// Valores comunes del pie editorial; cada plantilla puede sobrescribirlos al expandirlos.
export const DEFAULT_EDITORIAL_SOCIALS = {
  social1Label: "Instagram",
  social1Url: "https://www.instagram.com/accionandina/",
  social2Label: "Facebook",
  social2Url: "https://www.facebook.com/Acci%C3%B3n-Andina-103419935681601",
  social3Label: "LinkedIn",
  social3Url: "https://www.linkedin.com/company/acci%C3%B3n-andina/",
  social4Label: "YouTube",
  social4Url: "https://www.youtube.com/@accionandina",
  social5Label: "Web",
  social5Url: "https://accion-andina.org/",
  link1: "",
  link1Url: "",
};

// Boletín narrativo: abre con una historia, intercala postales e imágenes y cierra con videos.
export const EDITORIAL_TEMPLATE = [
  {
    id: "header_ed",
    type: "header",
    data: {
      variant: "editorial",
      bgColor: "green",
      accentColor: "#C9A227",
      editionTag: "Edición Especial · 2026–2027",
      logoUrl:
        "https://accion-andina.org/wp-content/uploads/2025/12/accion-andina-blanco-scaled.png",
      logoLink: "https://accion-andina.org/",
    },
  },
  {
    id: "hero_ed",
    type: "hero",
    data: {
      image: "https://lh3.googleusercontent.com/d/1Ej1nvQaAXkPlnD4bQrpRIhMd_--n4h8t=w1200",
      caption: "Taller de Fortalecimiento en Monitoreo · Abra Málaga, Cusco — Perú",
      eyebrow: "✦ Desde los Andes",
      eyebrowColor: "#D23F2E",
      title: "Gracias por mantener vivas nuestras montañas",
      text: "Querida familia de <strong>Acción Andina</strong> —socios, equipos en campo, comunidades, viveristas, aliados y donantes—:<br><br>Compartimos contigo un recorrido visual por el trabajo colectivo en lo alto de la cordillera: cada semilla recolectada, cada vivero cuidado bajo heladas y cada jornada de <em>ayni</em> y <em>minga</em> que devuelve el agua y el bosque a los Andes.",
      btnText: "",
      btnUrl: "",
    },
  },
  {
    id: "banner_ed",
    type: "section_banner",
    data: {
      text: "Postales de Campo · Momentos que nos unen",
      accentColor: "#005E31",
    },
  },
  {
    id: "postal_1_ed",
    type: "editorial_postal",
    data: {
      eyebrow: "Postal 01 · Bolivia · Liderazgo Comunitario",
      title: "Comunidades que cuidan la cordillera desde adentro",
      image:
        "https://lh3.googleusercontent.com/pw/AP1GczOrUcifx0e4fRJyfIOYORs9cUHx9XlzeJ17HOCyLyW585uuqe-nRtV4PT4CAQ35xtpyCQJoOnlNthrYzikw2YtfhMaDRWUIbJ9EeSWny99wDveWjYPb=w1200",
      text: "En la alta montaña boliviana, el protagonismo comunitario y femenino marca el ritmo de la restauración —desde los viveros comunales hasta el fortalecimiento del <strong>Centro Integral Ecoturístico Warmi Kewiñas</strong> en Chiaraje junto a <strong>Faunagua</strong>.",
      subImg1: "https://lh3.googleusercontent.com/d/1MJQk0IR2so1kToA74VNcjYBqJSmNYqFG=w600",
      subCap1: "Inauguración Centro Warmi Kewiñas — Bolivia",
      subImg2: "https://lh3.googleusercontent.com/d/1XVdjKT7w0YTozQwUekLCwrSo9vfZ2b0z=w600",
      subCap2: "Vivero comunitario Warmi Kewiñas — Bolivia",
      quote:
        "“Cuando la comunidad se organiza alrededor del bosque, la montaña vuelve a florecer y el agua regresa para todos.”",
      linkText: "",
      linkUrl: "",
      hideDivider: false,
    },
  },
  {
    id: "postal_2_ed",
    type: "editorial_postal",
    data: {
      eyebrow: "Postal 02 · Q’ero, Perú · Agua y Saberes Ancestrales",
      title: "Cada río que baja de la altura nace en un ecosistema vivo",
      image:
        "https://lh3.googleusercontent.com/pw/AP1GczMTXoxyK-3yxx_uPxQHjNuaZDKz_3hWp_p7ANudW6RMLwOOpMjio4iPWsYChgenqU8b44qzn5VVuvunubIB09EJRcRJuRrYnJx9filrtFb0JGOHoHk1=w1200",
      text: "En <strong>Q’ero</strong> y a lo largo de los Andes, proteger los humedales, el musgo y los bosques nativos significa resguardar la esponja natural que alimenta los ríos y asegura el agua para millones de personas montaña abajo.",
      subImg1: "",
      subCap1: "",
      subImg2: "",
      subCap2: "",
      quote: "",
      linkText: "",
      linkUrl: "",
      hideDivider: false,
    },
  },
  {
    id: "grid4_ed",
    type: "photo_grid_4",
    data: {
      eyebrow: "Postal 03 · Reforestación Comunitaria · Los Andes",
      title: "Preparar la tierra hoy es sembrar esperanza para mañana",
      img1: "https://lh3.googleusercontent.com/pw/AP1GczPmpONoPu4yeOnfqW3mjRTGJKl1hYXPjgTTFr7Gy4vuJQGzoiTqxrsznFV8vmJN9hFsnvw2dK3k9S1vZk6jIJBBvAN5hbjtrqkS9ffKea0_kJiSCx8=w600-h400-c",
      cap1: "Patacancha, Cusco — Perú",
      img2: "https://lh3.googleusercontent.com/pw/AP1GczOnIvx6qINRam-Kp3nWSWmKGT_FTOGxlPYQmVbzQYmAG6shbjDU-dK3cB4v7RGVNoJLO1laQE3olSWLDSOZJVtdpeF_bTJ_Gsw-vCkkm4BZi8cfhHAx=w600-h400-c",
      cap2: "Chincha — Perú",
      img3: "https://lh3.googleusercontent.com/pw/AP1GczPzzc-2AgY4EyvgbPUNg8Lg21rw5qAvnqWdpHhSzKQiQExubqWSCqB3ZYkZs80RbXelgl-BK40V-8hqUFqdUOumYbmaQY8Uxm1C4m1pauN7x-0fbYkM=w600-h400-c",
      cap3: "Vinto, Cordillera del Tunari — Bolivia",
      img4: "https://lh3.googleusercontent.com/pw/AP1GczM-CHdPfGfOUxD-s10yfV01nvrtkLjrTuPdvtUEUIwYZD_BKp5_t3KV19aYjIRSjJ4MLnS6YZP98SdKYCm4oq0wArwyMOl1HNxQfJkK_nPrcjSkBu66=w600-h400-c",
      cap4: "Comunidades altoandinas — Bolivia",
      text: "Cada jornada de reforestación reúne manos de distintas generaciones bajo el cielo andino. Preparar el suelo, plantar árboles nativos y cuidar las cuencas hídricas es un compromiso compartido que trasciende temporadas.",
      hideDivider: false,
    },
  },
  {
    id: "postal_4_ed",
    type: "editorial_postal",
    data: {
      eyebrow: "Postal 04 · Cusco, Perú · Ciencia y Red Pan-Andina",
      title: "Midiendo el futuro de los Andes: Taller de Monitoreo",
      image:
        "https://lh3.googleusercontent.com/pw/AP1GczMn-rXiuxiZAJsUqS2kK5-bhWYYMPS9WgfNLin6gLIFPeCzA8VZ1yiQUxRx4wDCmuMJDb7Mi43Cv49Pp24g0aBa-TLMZ4dWNc4rrPeZwGCMLw81VVR_=w1200",
      text: "Más de <strong>50 líderes, especialistas y técnicos</strong> de la red panandina se reunieron en Urubamba y subieron a más de 4,500 metros en el <strong>Área de Conservación Privada Abra Málaga Thastayoc</strong> para unificar protocolos de monitoreo, cartografía y validación de datos en campo —demostrando que restaurar a gran escala une pasión comunitaria y rigor científico.",
      subImg1: "",
      subCap1: "",
      subImg2: "",
      subCap2: "",
      quote: "",
      linkText: "Leer la crónica completa del taller →",
      linkUrl:
        "https://accion-andina.org/midiendo-el-futuro-de-los-andes-asi-vivimos-el-taller-de-fortalecimiento-en-monitoreo-2026/",
      hideDivider: true,
    },
  },
  {
    id: "videos_ed",
    type: "video_showcase",
    data: {
      eyebrow: "Especial Audiovisual · Historias de la Cordillera",
      title: "Tres historias reales desde el corazón de los Andes",
      intro:
        "Te invitamos a ver y compartir tres historias en video filmadas junto a nuestras comunidades en Bolivia y Argentina.",
      ctaLabel: "Ver en YouTube",
      v1Eyebrow: "Video 01 · Acción Andina & Faunagua · Bolivia",
      v1Title: "Restauración y Futuro en Chiaraje: Mujeres que Transforman los Andes",
      v1Desc:
        "Más de 70,000 árboles nativos de queñua, agua potable, alfabetización y el primer Centro Comunitario Warmi Kewiña impulsados por mujeres en Bolivia.",
      v1Thumb: "https://i.ytimg.com/vi/gmMrG1uiHYM/maxresdefault.jpg",
      v1Url: "https://www.youtube.com/watch?v=gmMrG1uiHYM",
      v2Eyebrow: "Video 02 · Árbol y Vida · Argentina",
      v2Title: "La promesa de la Puna: Restaurando la vida, árbol por árbol",
      v2Desc:
        "En Yala y la Puna de Jujuy, viveros sustentables de altura y restauración comunitaria de queñua frente a la desertificación.",
      v2Thumb: "https://i.ytimg.com/vi/Lgf0ywYq5Pw/maxresdefault.jpg",
      v2Url: "https://www.youtube.com/watch?v=Lgf0ywYq5Pw",
      v3Eyebrow: "Video 03 · PROMETA · Bolivia",
      v3Title: "Guardianes del Bosque: Defendiendo la tierra en Bolivia",
      v3Desc:
        "En Papa Chacra, viveros de adobe, minga y apicultura sostenible como respuesta frente a la amenaza de la minería informal.",
      v3Thumb: "https://i.ytimg.com/vi/zsEEcYtc9Nk/maxresdefault.jpg",
      v3Url: "https://www.youtube.com/watch?v=zsEEcYtc9Nk",
    },
  },
  {
    id: "closing_ed",
    type: "button",
    data: {
      variant: "closing",
      eyebrow: "Seguimos Restaurando",
      title: "Juntos devolvemos vida a la cordillera",
      desc: "Gracias por acompañarnos en cada etapa de la restauración altoandina. Descubre más historias, cifras y proyectos en nuestra web oficial.",
      text: "Conoce más en accion-andina.org",
      url: "https://accion-andina.org/",
    },
  },
  {
    id: "footer_ed",
    type: "footer",
    data: {
      variant: "editorial",
      bgColor: "green",
      address:
        "Iniciativa impulsada por <strong>ECOAN</strong> y <strong>Global Forest Generation</strong>",
      text: "UN World Restoration Flagship · The Earthshot Prize Winner 2023",
      ...DEFAULT_EDITORIAL_SOCIALS,
    },
  },
];

// Plantilla mensual orientada a cifras del periodo, avances de campo y próximos hitos.
export const MONTHLY_TEMPLATE = [
  {
    id: "header_m",
    type: "header",
    data: {
      variant: "editorial",
      bgColor: "green",
      accentColor: "#C9A227",
      editionTag: "Actualización Mensual · Ene 2027",
      logoUrl:
        "https://accion-andina.org/wp-content/uploads/2025/12/accion-andina-blanco-scaled.png",
      logoLink: "https://accion-andina.org/",
    },
  },
  {
    id: "hero_m",
    type: "hero",
    data: {
      image:
        "https://lh3.googleusercontent.com/pw/AP1GczPmpONoPu4yeOnfqW3mjRTGJKl1hYXPjgTTFr7Gy4vuJQGzoiTqxrsznFV8vmJN9hFsnvw2dK3k9S1vZk6jIJBBvAN5hbjtrqkS9ffKea0_kJiSCx8=w1200",
      caption: "Temporada de Reforestación 2026–2027 · Comunidades Altoandinas",
      eyebrow: "✦ Boletín Mensual de Campo",
      eyebrowColor: "#005E31",
      title: "Lo que logramos juntos en los Andes este mes",
      text: "Hola,<br><br>Con el inicio de las lluvias en gran parte de la cordillera, los equipos locales, viveristas y comunidades socias ya están en plena jornada de plantación. Aquí te resumimos en 3 minutos las <strong>cifras del mes</strong>, una historia destacada de terreno y lo que viene en las próximas semanas.",
      btnText: "Explorar la campaña Raíces Vivas",
      btnUrl: "https://accion-andina.org/",
    },
  },
  {
    id: "metrics_m",
    type: "metrics_strip",
    data: {
      theme: "light",
      eyebrow: "Pulso del Mes · Indicadores en Terreno",
      title: "Avance mensual de la red",
      m1Value: "140,000+",
      m1Label: "Árboles plantados",
      m1Sub: "Especies nativas de altura",
      m2Value: "24",
      m2Label: "Proyectos activos",
      m2Sub: "En 6 países andinos",
      m3Value: "45+",
      m3Label: "Jornadas comunales",
      m3Sub: "Minga, ayni y viveros",
      footnote: "Cifras referenciales editables antes del envío mensual.",
    },
  },
  {
    id: "banner_m1",
    type: "section_banner",
    data: {
      text: "Historia del Mes · Rostros de la Restauración",
      accentColor: "#005E31",
    },
  },
  {
    id: "postal_m",
    type: "editorial_postal",
    data: {
      eyebrow: "En Terreno · Agua y Comunidad",
      title: "Del vivero a la montaña: cómo se prepara una jornada de plantación",
      image:
        "https://lh3.googleusercontent.com/pw/AP1GczMTXoxyK-3yxx_uPxQHjNuaZDKz_3hWp_p7ANudW6RMLwOOpMjio4iPWsYChgenqU8b44qzn5VVuvunubIB09EJRcRJuRrYnJx9filrtFb0JGOHoHk1=w1200",
      text: "Antes de que un plantón de <em>Polylepis</em> llegue a las laderas por encima de los 3,800 metros, pasa más de un año bajo cuidado constante en viveros comunales. Este mes, las familias organizaron traslados, apertura de hoyos y protección de humedales clave para la recarga hídrica.",
      subImg1: "",
      subCap1: "",
      subImg2: "",
      subCap2: "",
      quote:
        "“Plantar un bosque nativo no es solo sembrar árboles: es asegurar el agua que beberán nuestros hijos.”",
      linkText: "Leer historia completa →",
      linkUrl: "https://accion-andina.org/",
      hideDivider: false,
    },
  },
  {
    id: "banner_m2",
    type: "section_banner",
    data: {
      text: "Breves de la Red · Socios en Acción",
      accentColor: "#005E31",
    },
  },
  {
    id: "grid2_m",
    type: "grid_2",
    data: {
      img1: "https://lh3.googleusercontent.com/pw/AP1GczOnIvx6qINRam-Kp3nWSWmKGT_FTOGxlPYQmVbzQYmAG6shbjDU-dK3cB4v7RGVNoJLO1laQE3olSWLDSOZJVtdpeF_bTJ_Gsw-vCkkm4BZi8cfhHAx=w600-h400-c",
      eyebrow1: "Perú · Cuencas Hídricas",
      title1: "Avances comunitarios en Chincha",
      text1:
        "Familias y adultos mayores lideraron nuevas jornadas de preparación de suelo y cuidado de plantones nativos en zonas clave de recarga hídrica.",
      link1Text: "Ver más →",
      link1Url: "https://accion-andina.org/",
      img2: "https://lh3.googleusercontent.com/pw/AP1GczPzzc-2AgY4EyvgbPUNg8Lg21rw5qAvnqWdpHhSzKQiQExubqWSCqB3ZYkZs80RbXelgl-BK40V-8hqUFqdUOumYbmaQY8Uxm1C4m1pauN7x-0fbYkM=w600-h400-c",
      eyebrow2: "Bolivia · Cordillera del Tunari",
      title2: "Viveros y reforestación en Vinto",
      text2:
        "Equipos locales y voluntarios reforzaron la producción de kewiña y el monitoreo de supervivencia en parcelas restauradas.",
      link2Text: "Ver más →",
      link2Url: "https://accion-andina.org/",
    },
  },
  {
    id: "agenda_m",
    type: "agenda_list",
    data: {
      eyebrow: "Mirando Adelante · Próximo Mes",
      title: "Hitos y agenda de las próximas semanas",
      intro:
        "Tres momentos clave que marcarán nuestra ruta durante las siguientes semanas en la cordillera:",
      item1Tag: "CAMPAÑA",
      item1Title: "Lanzamiento de nuevos episodios de Raíces Vivas",
      item1Text:
        "Historias cortas desde Bolivia, Perú, Ecuador y Argentina sobre liderazgo femenino, agua y semillas nativas.",
      item1LinkText: "Seguir en Instagram →",
      item1LinkUrl: "https://www.instagram.com/accionandina/",
      item2Tag: "CAMPO",
      item2Title: "Pico de plantación estacional 2026–2027",
      item2Text:
        "Consolidación de jornadas masivas de reforestación junto a nuestros 16 socios locales aprovechando la temporada de lluvias.",
      item2LinkText: "",
      item2LinkUrl: "",
      item3Tag: "RED",
      item3Title: "Actualización mensual de monitoreo y reportes",
      item3Text:
        "Seguimiento técnico de supervivencia, mapeo de parcelas y sistematización de testimonios de campo.",
      item3LinkText: "",
      item3LinkUrl: "",
      item4Tag: "",
      item4Title: "",
      item4Text: "",
      item4LinkText: "",
      item4LinkUrl: "",
    },
  },
  {
    id: "closing_m",
    type: "button",
    data: {
      variant: "closing",
      eyebrow: "Sé Parte del Cambio",
      title: "Tu apoyo mantiene vivos los bosques altoandinos",
      desc: "Comparte este boletín con colegas y aliados, o conoce cómo apoyar directamente la restauración comunitaria en Sudamérica.",
      text: "Visitar accion-andina.org",
      url: "https://accion-andina.org/",
    },
  },
  {
    id: "footer_m",
    type: "footer",
    data: {
      variant: "editorial",
      bgColor: "green",
      address:
        "Iniciativa impulsada por <strong>ECOAN</strong> y <strong>Global Forest Generation</strong>",
      text: "UN World Restoration Flagship · The Earthshot Prize Winner 2023",
      ...DEFAULT_EDITORIAL_SOCIALS,
    },
  },
];

// Informe trimestral para presentar resultados consolidados a socios y donantes.
export const QUARTERLY_TEMPLATE = [
  {
    id: "header_q",
    type: "header",
    data: {
      variant: "editorial",
      bgColor: "green",
      accentColor: "#C9A227",
      editionTag: "Reporte Trimestral · Q1 2027",
      logoUrl:
        "https://accion-andina.org/wp-content/uploads/2025/12/accion-andina-blanco-scaled.png",
      logoLink: "https://accion-andina.org/",
    },
  },
  {
    id: "hero_q",
    type: "hero",
    data: {
      image:
        "https://lh3.googleusercontent.com/pw/AP1GczMn-rXiuxiZAJsUqS2kK5-bhWYYMPS9WgfNLin6gLIFPeCzA8VZ1yiQUxRx4wDCmuMJDb7Mi43Cv49Pp24g0aBa-TLMZ4dWNc4rrPeZwGCMLw81VVR_=w1200",
      caption: "Red Pan-Andina de Restauración · Socios, Ciencia y Comunidades",
      eyebrow: "✦ Informe Trimestral de Impacto",
      eyebrowColor: "#C9A227",
      title: "Balance del Trimestre: restauración a escala en los Andes",
      text: "Estimados aliados, donantes y socios de <strong>Acción Andina</strong>:<br><br>Cerramos este trimestre consolidando avances concretos en campo, fortalecimiento comunitario y monitoreo científico en toda la cordillera. A continuación encontrarás el <strong>resumen ejecutivo de impacto</strong>, hitos por país, nuestra crónica visual y tres historias audiovisuales destacadas.",
      btnText: "Descargar resumen de impacto",
      btnUrl: "https://accion-andina.org/",
    },
  },
  {
    id: "metrics_q",
    type: "metrics_strip",
    data: {
      theme: "dark",
      eyebrow: "Tablero de Impacto · Q1 2027",
      title: "Resultados acumulados del trimestre",
      m1Value: "520,000+",
      m1Label: "Árboles plantados",
      m1Sub: "Queñua y especies nativas",
      m2Value: "1,200 ha",
      m2Label: "En restauración",
      m2Sub: "Bosques y humedales de altura",
      m3Value: "16 Socios",
      m3Label: "Red Pan-Andina",
      m3Sub: "6 países · 24 proyectos activos",
      footnote:
        "Cifras editables: actualizar con el cierre verificado del trimestre antes de enviar.",
    },
  },
  {
    id: "agenda_q",
    type: "agenda_list",
    data: {
      eyebrow: "Panorama Regional · Avances por País",
      title: "Hitos destacados del trimestre en la cordillera",
      intro:
        "Un vistazo rápido al trabajo articulado junto a nuestras organizaciones socias locales:",
      item1Tag: "PERÚ",
      item1Title: "Monitoreo técnico, Q’ero, Patacancha y Chincha",
      item1Text:
        "Avance sostenido en plantación comunitaria, protección de bofedales y fortalecimiento de protocolos de validación en campo.",
      item1LinkText: "Ver crónica de monitoreo →",
      item1LinkUrl:
        "https://accion-andina.org/midiendo-el-futuro-de-los-andes-asi-vivimos-el-taller-de-fortalecimiento-en-monitoreo-2026/",
      item2Tag: "BOLIVIA",
      item2Title: "Liderazgo femenino en Chiaraje y Cordillera del Tunari",
      item2Text:
        "Consolidación de viveros comunales, gobernanza local del agua y espacios productivos encabezados por mujeres.",
      item2LinkText: "",
      item2LinkUrl: "",
      item3Tag: "ECUADOR",
      item3Title: "Protección de páramos y restauración de fuentes de agua",
      item3Text:
        "Trabajo articulado con fondos de agua y comunidades altoandinas para resguardar ecosistemas clave.",
      item3LinkText: "",
      item3LinkUrl: "",
      item4Tag: "ARGENTINA & CHILE",
      item4Title: "Viveros de altura en la Puna y bosques nativos del sur",
      item4Text:
        "Producción sostenible de plantones adaptados a condiciones extremas y campañas de educación ambiental.",
      item4LinkText: "",
      item4LinkUrl: "",
    },
  },
  {
    id: "banner_q1",
    type: "section_banner",
    data: {
      text: "Caso Destacado del Trimestre · Impacto Social y Ambiental",
      accentColor: "#005E31",
    },
  },
  {
    id: "postal_q",
    type: "editorial_postal",
    data: {
      eyebrow: "Enfoque Trimestral · Gobernanza y Comunidades",
      title: "Liderazgo local: la clave para bosques que perduran décadas",
      image:
        "https://lh3.googleusercontent.com/pw/AP1GczOrUcifx0e4fRJyfIOYORs9cUHx9XlzeJ17HOCyLyW585uuqe-nRtV4PT4CAQ35xtpyCQJoOnlNthrYzikw2YtfhMaDRWUIbJ9EeSWny99wDveWjYPb=w1200",
      text: "La restauración exitosa en alta montaña depende de quienes habitan el territorio todo el año. Durante este trimestre profundizamos la inversión en capacidades locales, infraestructura comunitaria y alianzas de largo plazo que unen conservación y bienestar familiar.",
      subImg1: "https://lh3.googleusercontent.com/d/1MJQk0IR2so1kToA74VNcjYBqJSmNYqFG=w600",
      subCap1: "Espacios comunitarios en Chiaraje — Bolivia",
      subImg2: "https://lh3.googleusercontent.com/d/1XVdjKT7w0YTozQwUekLCwrSo9vfZ2b0z=w600",
      subCap2: "Producción local de plantones nativos",
      quote:
        "“Combinar saberes ancestrales con rigor científico nos permite escalar la restauración con impacto real y medible.”",
      linkText: "Conoce nuestro modelo de impacto →",
      linkUrl: "https://accion-andina.org/",
      hideDivider: false,
    },
  },
  {
    id: "grid4_q",
    type: "photo_grid_4",
    data: {
      eyebrow: "Crónica Visual · El Trimestre en 4 Escenas",
      title: "Manos, montañas y bosques en crecimiento",
      img1: "https://lh3.googleusercontent.com/pw/AP1GczPmpONoPu4yeOnfqW3mjRTGJKl1hYXPjgTTFr7Gy4vuJQGzoiTqxrsznFV8vmJN9hFsnvw2dK3k9S1vZk6jIJBBvAN5hbjtrqkS9ffKea0_kJiSCx8=w600-h400-c",
      cap1: "Patacancha, Cusco — Perú",
      img2: "https://lh3.googleusercontent.com/pw/AP1GczOnIvx6qINRam-Kp3nWSWmKGT_FTOGxlPYQmVbzQYmAG6shbjDU-dK3cB4v7RGVNoJLO1laQE3olSWLDSOZJVtdpeF_bTJ_Gsw-vCkkm4BZi8cfhHAx=w600-h400-c",
      cap2: "Chincha — Perú",
      img3: "https://lh3.googleusercontent.com/pw/AP1GczPzzc-2AgY4EyvgbPUNg8Lg21rw5qAvnqWdpHhSzKQiQExubqWSCqB3ZYkZs80RbXelgl-BK40V-8hqUFqdUOumYbmaQY8Uxm1C4m1pauN7x-0fbYkM=w600-h400-c",
      cap3: "Vinto, Cordillera del Tunari — Bolivia",
      img4: "https://lh3.googleusercontent.com/pw/AP1GczM-CHdPfGfOUxD-s10yfV01nvrtkLjrTuPdvtUEUIwYZD_BKp5_t3KV19aYjIRSjJ4MLnS6YZP98SdKYCm4oq0wArwyMOl1HNxQfJkK_nPrcjSkBu66=w600-h400-c",
      cap4: "Comunidades altoandinas — Bolivia",
      text: "Cada fotografía documenta el avance tangible en viveros, parcelas restauradas y jornadas intergeneracionales que fortalecen las cuencas hídricas de Sudamérica.",
      hideDivider: true,
    },
  },
  {
    id: "videos_q",
    type: "video_showcase",
    data: {
      eyebrow: "Testimonios del Trimestre · YouTube",
      title: "El impacto contado por sus protagonistas",
      intro:
        "Tres piezas audiovisuales para compartir con equipos, juntas directivas y aliados estratégicos:",
      ctaLabel: "Ver en YouTube",
      v1Eyebrow: "Destacado · Acción Andina & Faunagua · Bolivia",
      v1Title: "Restauración y Futuro en Chiaraje: Mujeres que Transforman los Andes",
      v1Desc:
        "Más de 70,000 árboles nativos de queñua, agua potable y liderazgo femenino transformando la alta montaña.",
      v1Thumb: "https://i.ytimg.com/vi/gmMrG1uiHYM/maxresdefault.jpg",
      v1Url: "https://www.youtube.com/watch?v=gmMrG1uiHYM",
      v2Eyebrow: "Argentina · Árbol y Vida",
      v2Title: "La promesa de la Puna: Restaurando la vida, árbol por árbol",
      v2Desc:
        "Viveros sustentables de altura y restauración comunitaria de queñua frente a la desertificación en Jujuy.",
      v2Thumb: "https://i.ytimg.com/vi/Lgf0ywYq5Pw/maxresdefault.jpg",
      v2Url: "https://www.youtube.com/watch?v=Lgf0ywYq5Pw",
      v3Eyebrow: "Bolivia · PROMETA",
      v3Title: "Guardianes del Bosque: Defendiendo la tierra en Bolivia",
      v3Desc:
        "Viveros de adobe, minga y apicultura sostenible protegiendo bosques nativos en Tarija.",
      v3Thumb: "https://i.ytimg.com/vi/zsEEcYtc9Nk/maxresdefault.jpg",
      v3Url: "https://www.youtube.com/watch?v=zsEEcYtc9Nk",
    },
  },
  {
    id: "closing_q",
    type: "button",
    data: {
      variant: "closing",
      eyebrow: "Gracias por Hacerlo Posible",
      title: "Construyamos juntos el próximo trimestre",
      desc: "Cada alianza y contribución nos acerca a proteger y restaurar 1 millón de hectáreas de bosques altoandinos. ¿Quieres conocer más o sumarte como aliado?",
      text: "Explorar Reportes y Alianzas",
      url: "https://accion-andina.org/",
    },
  },
  {
    id: "footer_q",
    type: "footer",
    data: {
      variant: "editorial",
      bgColor: "green",
      address:
        "Iniciativa impulsada por <strong>ECOAN</strong> y <strong>Global Forest Generation</strong>",
      text: "UN World Restoration Flagship · The Earthshot Prize Winner 2023",
      ...DEFAULT_EDITORIAL_SOCIALS,
    },
  },
];
