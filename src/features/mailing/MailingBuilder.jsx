/**
 * COMPONENTE: MailingBuilder (Mailing Lab)
 * ---------------------------------------
 * Un constructor visual de correos electrónicos basado en bloques modulares.
 * Permite diseñar piezas de comunicación complejas sin escribir HTML manualmente,
 * garantizando compatibilidad con clientes de correo (Gmail, Outlook).
 * 
 * LÓGICA DE CONSTRUCCIÓN:
 * 1. DRAG & DROP: Utiliza @hello-pangea/dnd para permitir el reordenamiento vertical
 *    de piezas (Hero, Artículos, Grilla, etc.).
 * 2. RENDERIZER HTML: Transforma el estado JSON de bloques en una estructura de tablas
 *    HTML anidadas (Email-Safe) para máxima compatibilidad.
 * 3. MULTIMEDIA: Integración con Supabase Storage para alojar imágenes de los boletines.
 * 
 * ARQUITECTURA:
 * - Panel Izquierdo: Configuración granular de cada bloque.
 * - Panel Derecho: Vista previa en tiempo real (Desktop/Mobile).
 * - Portapapeles: Función 'Copiar para Gmail' que inyecta los estilos inline.
 */
import { useState, useRef, useEffect } from "react";
import { supabase } from "../../app/supabase";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
  EDITORIAL_TEMPLATE,
  MONTHLY_TEMPLATE,
  QUARTERLY_TEMPLATE,
  DEFAULT_EDITORIAL_SOCIALS,
} from "./editorialTemplates";
import {
  Monitor,
  Smartphone,
  Code,
  Copy,
  UploadCloud,
  ImageIcon,
  Loader2,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  FileText,
  Video,
  Calendar,
  Grid,
  Mail,
  Check,
  Bold,
  Italic,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Layout,
  Type,
  X,
  Link as LinkIcon,
  Palette,
  ChevronDown,
  Send,
  GripVertical,
  BarChart3,
  ListChecks,
} from "lucide-react";

// --- PALETA CORPORATIVA ---
// Colores compartidos por los controles del editor y el HTML exportado.
const COLORS = {
  primary: "#005E31",
  secondary: "#004B27",
  accent: "#D23F2E",
  text: "#374151",
  bg: "#F3F4F6",
};

// Tipos de bloque disponibles en el menú de inserción y sus etiquetas/iconos.
const BLOCK_TYPES = [
  { id: "header", label: "Cabecera", icon: Layout, desc: "Logos y Fondo" },
  {
    id: "hero",
    label: "Imagen Hero",
    icon: ImageIcon,
    desc: "Foto grande + Título",
  },
  {
    id: "hero_bg",
    label: "Banner Fondo",
    icon: ImageIcon,
    desc: "Imagen Fondo + Título Encima",
  },
  { id: "text", label: "Texto Simple", icon: Type, desc: "Párrafo libre" },
  {
    id: "article",
    label: "Artículo",
    icon: FileText,
    desc: "Foto izq + Texto der",
  },
  {
    id: "grid_2",
    label: "2 Columnas",
    icon: Grid,
    desc: "Dos tarjetas lado a lado",
  },
  { id: "video", label: "Video", icon: Video, desc: "Preview Youtube/Vimeo/Enlace" },
  { id: "button", label: "Botón Solo", icon: LinkIcon, desc: "Call to Action" },
  {
    id: "section_banner",
    label: "Divisor Editorial",
    icon: AlignCenter,
    desc: "Cintillo separador de sección",
  },
  {
    id: "editorial_postal",
    label: "Postal Editorial",
    icon: ImageIcon,
    desc: "Foto + relato + galería + cita",
  },
  {
    id: "photo_grid_4",
    label: "Cuadrícula 2×2",
    icon: Grid,
    desc: "4 fotos con leyendas",
  },
  {
    id: "metrics_strip",
    label: "Indicadores",
    icon: BarChart3,
    desc: "3 cifras de impacto",
  },
  {
    id: "agenda_list",
    label: "Hitos / Agenda",
    icon: ListChecks,
    desc: "Lista editorial hasta 4 ítems",
  },
  {
    id: "video_showcase",
    label: "Especial Videos",
    icon: Video,
    desc: "Bloque verde con 3 videos YT",
  },
  {
    id: "footer",
    label: "Pie de Página",
    icon: Layout,
    desc: "Firma y Enlaces",
  },
];

// Clona plantillas JSON para que editar una copia no altere las constantes originales.
const cloneTemplate = (tpl) => JSON.parse(JSON.stringify(tpl));

// Estructura inicial del correo modular: cabecera y pie permanecen en los extremos.
const INITIAL_BLOCKS = [
  {
    id: "header_1",
    type: "header",
    data: { logo: "", align: "left", bgColor: "green" },
  },
  {
    id: "text_intro",
    type: "text",
    data: {
      text: '<div style="text-align:center"><b>¡Hola equipo!</b><br>Escribe aquí tu introducción...</div>',
    },
  },
  {
    id: "footer_1",
    type: "footer",
    data: {
      address: "Acción Andina",
      text: "Restaurando los bosques.",
      link1: "Darse de baja",
      link1Url: "#",
      bgColor: "green",
    },
  },
];

// --- LOGOS DE MARCA ---
// Variantes de logotipos claros/oscuros usadas por los bloques de cabecera y pie.
const BRAND_LOGOS = {
  white: {
    aa: "https://accion-andina.org/wp-content/uploads/2025/12/accion-andina-blanco-scaled.png",
    ecoan: "https://accion-andina.org/wp-content/uploads/2025/12/ECOAN-blanco.png",
    fgfg: "https://accion-andina.org/wp-content/uploads/2025/12/GFG-wht_logo.png"
  },
  color: {
    aa: "https://accion-andina.org/wp-content/uploads/2025/12/accion-andina-color.png",
    ecoan: "https://accion-andina.org/wp-content/uploads/2025/12/ECOAN-color.png",
    fgfg: "https://accion-andina.org/wp-content/uploads/2025/12/GFG-2clr_logo.png"
  }
};

// Dimensiones recomendadas que orientan la carga de cada recurso visual.
const RECOMMENDED_SIZES = {
  hero: "600x350px",
  hero_bg: "600x400px",
  article: "250x250px",
  video: "600x350px",
  grid_2: "280x200px",
  editorial_postal: "600x350px",
  photo_grid_4: "600x400px",
  video_showcase: "640x360px",
};

// Valores iniciales para bloques que necesitan varios campos antes de editarse.
const BLOCK_DEFAULTS = {
  section_banner: { text: "Sección destacada", accentColor: "#005E31" },
  metrics_strip: {
    theme: "light",
    eyebrow: "Indicadores de Impacto",
    title: "Resultados del periodo",
    m1Value: "0+",
    m1Label: "Indicador 1",
    m1Sub: "Descripción breve",
    m2Value: "0",
    m2Label: "Indicador 2",
    m2Sub: "Descripción breve",
    m3Value: "0",
    m3Label: "Indicador 3",
    m3Sub: "Descripción breve",
    footnote: "",
  },
  agenda_list: {
    eyebrow: "Hitos y Agenda",
    title: "Próximos pasos",
    intro: "",
    item1Tag: "HITO 1",
    item1Title: "Título del primer hito",
    item1Text: "Resumen breve del avance o próximo paso.",
    item1LinkText: "",
    item1LinkUrl: "",
    item2Tag: "HITO 2",
    item2Title: "Título del segundo hito",
    item2Text: "Resumen breve del avance o próximo paso.",
    item2LinkText: "",
    item2LinkUrl: "",
    item3Tag: "",
    item3Title: "",
    item3Text: "",
    item3LinkText: "",
    item3LinkUrl: "",
    item4Tag: "",
    item4Title: "",
    item4Text: "",
    item4LinkText: "",
    item4LinkUrl: "",
  },
  editorial_postal: {
    eyebrow: "Postal · Región",
    title: "Título de la postal",
    image: "",
    text: "Escribe aquí el relato de la historia...",
    subImg1: "",
    subCap1: "",
    subImg2: "",
    subCap2: "",
    quote: "",
    linkText: "",
    linkUrl: "",
    hideDivider: false,
  },
  photo_grid_4: {
    eyebrow: "Crónica Visual",
    title: "Galería 2×2",
    img1: "",
    cap1: "",
    img2: "",
    cap2: "",
    img3: "",
    cap3: "",
    img4: "",
    cap4: "",
    text: "",
    hideDivider: false,
  },
  video_showcase: {
    eyebrow: "Especial Audiovisual",
    title: "Historias en video",
    intro: "",
    ctaLabel: "Ver en YouTube",
    v1Eyebrow: "",
    v1Title: "Video 1",
    v1Desc: "",
    v1Thumb: "",
    v1Url: "",
    v2Eyebrow: "",
    v2Title: "Video 2",
    v2Desc: "",
    v2Thumb: "",
    v2Url: "",
    v3Eyebrow: "",
    v3Title: "Video 3",
    v3Desc: "",
    v3Thumb: "",
    v3Url: "",
  },
};

const COLOR_SWATCHES = ["#C9A227", "#D23F2E", "#005E31", "#0D3320"];

// --- COMPONENTE EDITOR DE TEXTO RICO ---
// Proporciona formato HTML básico insertando etiquetas alrededor de la selección.
const RichTextEditor = ({ label, value, onChange, placeholder, rows = 3 }) => {
  const textareaRef = useRef(null);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const applyFormat = (tagStart, tagEnd) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const newText =
      text.substring(0, start) +
      tagStart +
      text.substring(start, end) +
      tagEnd +
      text.substring(end);
    const event = { target: { value: newText } };
    onChange(event);
  };

  const applyColor = (color) => {
    applyFormat(`<span style="color:${color}">`, "</span>");
    setShowColorPicker(false);
  };

  return (
    <div className="space-y-1.5 group relative">
      <div className="flex justify-between items-end">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
          {label}
        </label>
        <div className="flex bg-gray-100 rounded p-0.5 opacity-50 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => applyFormat("<b>", "</b>")}
            className="p-1 hover:bg-white rounded"
          >
            <Bold size={10} />
          </button>
          <button
            onClick={() => applyFormat("<i>", "</i>")}
            className="p-1 hover:bg-white rounded"
          >
            <Italic size={10} />
          </button>
          <div className="w-px bg-gray-300 mx-1"></div>
          <button
            onClick={() =>
              applyFormat('<div style="text-align:center">', "</div>")
            }
            className="p-1 hover:bg-white rounded"
          >
            <AlignCenter size={10} />
          </button>
          <button
            onClick={() => applyFormat("<br>", "")}
            className="p-1 hover:bg-white rounded text-[8px] font-bold"
          >
            BR
          </button>

          <div className="relative ml-1">
            <button
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="p-1 hover:bg-white rounded flex items-center"
            >
              <Palette size={10} /> <ChevronDown size={8} />
            </button>
            {showColorPicker && (
              <div className="absolute right-0 top-6 bg-white border border-gray-200 shadow-xl rounded p-2 z-50 w-32 grid grid-cols-4 gap-1">
                {[
                  COLORS.primary,
                  COLORS.secondary,
                  COLORS.accent,
                  "#000",
                  "#555",
                  "#999",
                ].map((c) => (
                  <button
                    key={c}
                    onClick={() => applyColor(c)}
                    className="w-5 h-5 rounded-full border"
                    style={{ background: c }}
                  />
                ))}
                {/* Overlay para cerrar */}
                <div
                  className="fixed inset-0 z-[-1]"
                  onClick={() => setShowColorPicker(false)}
                ></div>
              </div>
            )}
          </div>
        </div>
      </div>
      <textarea
        ref={textareaRef}
        value={value || ""}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:bg-white transition-all resize-none"
      />
    </div>
  );
};

export default function MailingBuilder() {
  // blocks es el modelo editable que alimenta tanto el panel como el preview final.
  const [blocks, setBlocks] = useState(INITIAL_BLOCKS);
  // La plantilla indica qué estructura cargar; modular es el diseño base del editor.
  const [activeTemplate, setActiveTemplate] = useState("modular");
  // Estado local de vista previa y controles de carga/copia/menú.
  const [previewMode, setPreviewMode] = useState("desktop");
  const [loadingUpload, setLoadingUpload] = useState({});
  const [isCopied, setIsCopied] = useState(false);
  const [showBlockMenu, setShowBlockMenu] = useState(false);
  const [enabled, setEnabled] = useState(false);

  // Reemplaza el diseño completo por una copia limpia de la plantilla elegida.
  const loadTemplate = (templateId) => {
    if (templateId === activeTemplate) return;
    if (templateId === "modular") {
      setBlocks(cloneTemplate(INITIAL_BLOCKS));
    } else if (templateId === "editorial") {
      setBlocks(cloneTemplate(EDITORIAL_TEMPLATE));
    } else if (templateId === "monthly") {
      setBlocks(cloneTemplate(MONTHLY_TEMPLATE));
    } else if (templateId === "quarterly") {
      setBlocks(cloneTemplate(QUARTERLY_TEMPLATE));
    }
    setActiveTemplate(templateId);
  };

  useEffect(() => {
    // Activa la transición de entrada tras el primer frame y la cancela al desmontar.
    const animation = requestAnimationFrame(() => setEnabled(true));
    return () => {
      cancelAnimationFrame(animation);
      setEnabled(false);
    };
  }, []);

  // --- GESTIÓN DE BLOQUES ---
  // Inserta un bloque antes del pie, manteniendo cabecera y pie como límites.
  const addBlock = (type) => {
    const defaultData = BLOCK_DEFAULTS[type] ? { ...BLOCK_DEFAULTS[type] } : {};
    const newBlock = { id: `${type}_${Date.now()}`, type: type, data: defaultData };
    const newBlocks = [...blocks];
    const insertIndex = Math.max(1, newBlocks.length - 1);
    newBlocks.splice(insertIndex, 0, newBlock);
    setBlocks(newBlocks);
    setShowBlockMenu(false);
  };

  // Solicita confirmación antes de quitar un bloque del diseño actual.
  const removeBlock = (index) => {
    if (confirm("¿Eliminar esta sección?")) {
      const newBlocks = blocks.filter((_, i) => i !== index);
      setBlocks(newBlocks);
    }
  };

  // Reordena con drag-and-drop, pero protege la cabecera y el pie de página.
  const onDragEnd = (result) => {
    if (!result.destination) return;

    const sourceIndex = result.source.index;
    const destIndex = result.destination.index;

    // Evitar mover los bloques estáticos (header, footer) 
    const sourceBlock = blocks[sourceIndex];
    if (sourceBlock.type === "header" || sourceBlock.type === "footer") return;

    // Evitar que otros bloques se pongan por encima del header o debajo del footer
    if (destIndex === 0 || destIndex === blocks.length - 1) return;

    const items = Array.from(blocks);
    const [reorderedItem] = items.splice(sourceIndex, 1);
    items.splice(destIndex, 0, reorderedItem);

    setBlocks(items);
  };

  // Cambia una propiedad del bloque manteniendo el resto de datos del bloque intactos.
  const updateBlockData = (index, field, value) => {
    const newBlocks = [...blocks];
    newBlocks[index] = {
      ...newBlocks[index],
      data: { ...newBlocks[index].data, [field]: value },
    };
    setBlocks(newBlocks);
  };

  // --- IMÁGENES ---
  // Carga una imagen al Storage y escribe su URL pública en el campo del bloque.
  const handleFileUpload = async (e, index, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const loadKey = `${index}_${field}`;
    setLoadingUpload((prev) => ({ ...prev, [loadKey]: true }));

    try {
      const fileExt = file.type.split("/")[1];
      const fileName = `${Date.now()}_${Math.random()
        .toString(36)
        .substring(7)}.${fileExt}`;
      const { error } = await supabase.storage
        .from("story-attachments")
        .upload(fileName, file);
      if (error) throw error;
      const { data } = supabase.storage
        .from("story-attachments")
        .getPublicUrl(fileName);
      updateBlockData(index, field, data.publicUrl);
    } catch {
      alert("Error subiendo imagen");
    } finally {
      setLoadingUpload((prev) => ({ ...prev, [loadKey]: false }));
    }
  };

  // --- RENDERIZADORES HTML ---
  // Estilos inline compartidos: muchos clientes de correo no respetan hojas CSS externas.
  const S = {
    body: "margin:0;padding:0;background-color:#f4f7f6;font-family:Helvetica,Arial,sans-serif;",
    container: "max-width:600px;margin:0 auto;background-color:#ffffff;",
    content: "padding:30px 30px;",
    h1: `color:${COLORS.primary};font-size:24px;margin:0 0 15px 0;font-weight:bold;line-height:1.2;`,
    h2: `color:${COLORS.primary};font-size:18px;margin:0 0 10px 0;font-weight:bold;`,
    p: `color:${COLORS.text};font-size:15px;line-height:1.6;margin:0 0 15px 0;`,
    btn: `display:inline-block;padding:12px 24px;background-color:${COLORS.accent};color:#ffffff;text-decoration:none;font-weight:bold;border-radius:4px;font-size:13px;`,
    img: "width:100%;height:auto;display:block;border:0;",
    // Estilo para el Placeholder (Wireframe)
    placeholder:
      "background-color:#F3F4F6;border:2px dashed #E5E7EB;color:#9CA3AF;text-align:center;font-weight:bold;font-size:12px;text-transform:uppercase;letter-spacing:1px;",
  };

  // Renderiza la imagen cargada o un wireframe que señala el espacio pendiente.
  const renderImageOrPlaceholder = (
    src,
    height = "200px",
    label = "IMAGEN"
  ) => {
    if (src) {
      return `<img src="${src}" style="${S.img}" alt="${label}">`;
    }
    return `
        <table width="100%" height="${height}" cellpadding="0" cellspacing="0" style="${S.placeholder}">
            <tr><td vertical-align="middle">[ SUBIR ${label} ]</td></tr>
        </table>
      `;
  };

  // Convierte cada tipo de bloque del modelo en HTML de tablas compatible con correo.
  const renderBlockHTML = (block) => {
    const d = block.data;
    switch (block.type) {
      // Cabecera con variantes de marca, logotipo y enlaces sociales.
      case "header": {
        if (d.variant === "editorial") {
          const bg = d.bgColor === "white" ? "#ffffff" : COLORS.primary;
          const accent = d.accentColor || "#C9A227";
          const logo =
            d.logoUrl ||
            (d.bgColor === "white" ? BRAND_LOGOS.color.aa : BRAND_LOGOS.white.aa);
          const tagBg = d.bgColor === "white" ? "#F4F5EC" : COLORS.secondary;
          const tagColor = d.bgColor === "white" ? COLORS.primary : "#E7E8D7";
          return `<tr><td style="background-color:${accent};height:4px;font-size:0;line-height:0;">&nbsp;</td></tr>
            <tr><td style="background-color:${bg};padding:22px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <a href="${d.logoLink || "https://accion-andina.org/"}" target="_blank" style="text-decoration:none;">
                      <img src="${logo}" alt="Acción Andina" width="155" style="display:block;border:0;max-width:155px;height:auto;" />
                    </a>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background-color:${tagBg};color:${tagColor};font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;padding:6px 12px;border-radius:20px;border:1px solid ${accent};">
                      ${d.editionTag || "Edición Especial"}
                    </span>
                  </td>
                </tr>
              </table>
            </td></tr>`;
        }
        const bg = d.bgColor === "white" ? "#ffffff" : COLORS.primary;
        const logos = d.bgColor === "white" ? BRAND_LOGOS.color : BRAND_LOGOS.white;

        return `<tr><td style="background-color:${bg};padding:30px 20px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="left" valign="middle">
                        <img src="${logos.aa}" style="height:55px;width:auto;display:block;max-width:180px;" alt="Acción Andina">
                    </td>
                    <td align="right" valign="middle">
                        <img src="${logos.ecoan}" style="height:38px;width:auto;display:inline-block;vertical-align:middle;margin-right:12px;max-width:100%;" alt="ECOAN">
                        <img src="${logos.fgfg}" style="height:28px;width:auto;display:inline-block;vertical-align:middle;max-width:100%;" alt="FGFG">
                    </td>
                  </tr>
                </table>
            </td></tr>`;
      }

      // Imagen principal con título, texto introductorio y llamada a la acción opcional.
      case "hero":
        return `<tr><td style="padding:0;background-color:#0D3320;">${renderImageOrPlaceholder(
          d.image,
          "350px",
          "HERO"
        )}</td></tr>
            ${
              d.caption
                ? `<tr><td style="background-color:${COLORS.secondary};padding:8px 28px;text-align:right;"><p style="margin:0;font-size:11px;color:#E7E8D7;letter-spacing:0.4px;">${d.caption}</p></td></tr>`
                : ""
            }
            <tr><td style="padding:36px 36px 26px 36px;">
                ${
                  d.eyebrow
                    ? `<p style="margin:0 0 10px 0;font-size:12px;font-weight:bold;color:${d.eyebrowColor || COLORS.accent};letter-spacing:1.2px;text-transform:uppercase;">${d.eyebrow}</p>`
                    : ""
                }
                <h1 style="margin:0 0 18px 0;font-size:26px;line-height:1.25;color:#0D3320;font-weight:800;">${d.title || "Título Principal"}</h1>
                <div style="margin:0;font-size:15px;line-height:1.65;color:${COLORS.text};">${d.text || "Escribe tu texto introductorio aquí..."
          }</div>
                ${d.btnUrl
            ? `<div style="margin-top:20px;"><a href="${d.btnUrl
            }" style="${S.btn}">${d.btnText || "Ver Más"}</a></div>`
            : ""
          }
            </td></tr>`;

      // Banner con texto superpuesto sobre una imagen de fondo.
      case "hero_bg": {
        const bgImg = d.image || "";
        const bgStyle = bgImg
          ? `background-color:#0D3320;background-image:linear-gradient(180deg,rgba(9,42,25,0.58) 0%,rgba(9,42,25,0.88) 100%),url('${bgImg}');background-size:cover;background-position:center;`
          : "background-color:#0D3320;";
        return `<tr><td style="${bgStyle}padding:56px 36px;text-align:center;color:#FFFFFF;">
            ${d.eyebrow ? `<p style="margin:0 0 10px 0;font-size:11px;font-weight:bold;color:#C9A227;letter-spacing:1.4px;text-transform:uppercase;">${d.eyebrow}</p>` : ""}
            <h1 style="margin:0 0 14px 0;font-size:28px;line-height:1.2;color:#FFFFFF;font-weight:800;">${d.title || "Título Principal"}</h1>
            ${d.text ? `<div style="margin:0 auto;max-width:480px;font-size:15px;line-height:1.6;color:#E7E8D7;">${d.text}</div>` : ""}
            ${d.btnUrl ? `<div style="margin-top:22px;"><a href="${d.btnUrl}" target="_blank" style="${S.btn}">${d.btnText || "Ver Más"}</a></div>` : ""}
          </td></tr>`;
      }

      // Separador visual que introduce una nueva sección editorial.
      case "section_banner": {
        const bannerColor = d.accentColor || COLORS.primary;
        return `<tr><td style="padding:0 36px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:2px solid ${bannerColor};border-bottom:1px solid #E2E5D8;">
              <tr>
                <td style="padding:12px 0;text-align:center;">
                  <p style="margin:0;font-size:11px;font-weight:bold;color:${bannerColor};letter-spacing:1.5px;text-transform:uppercase;">
                    ${d.text || "Sección destacada"}
                  </p>
                </td>
              </tr>
            </table>
          </td></tr>`;
      }

      // Tres indicadores numéricos presentados en una franja de impacto.
      case "metrics_strip": {
        const isDark = d.theme === "dark";
        const bg = isDark ? "#092A19" : "#F4F5EC";
        const border = isDark ? "#1F5C3B" : "#E2E5D8";
        const eyebrowColor = isDark ? "#C9A227" : COLORS.primary;
        const titleColor = isDark ? "#FFFFFF" : "#0D3320";
        const numColor = isDark ? "#C9A227" : COLORS.primary;
        const labelColor = isDark ? "#FFFFFF" : "#0D3320";
        const subColor = isDark ? "#D6E2D9" : "#4B5563";
        const cardBg = isDark ? "#103D25" : "#FFFFFF";
        const cols = [1, 2, 3].map((n) => ({
          val: d[`m${n}Value`] || "",
          label: d[`m${n}Label`] || "",
          sub: d[`m${n}Sub`] || "",
        }));
        return `<tr><td style="background-color:${bg};padding:30px 36px;border-top:1px solid ${border};border-bottom:1px solid ${border};">
            ${d.eyebrow ? `<p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;color:${eyebrowColor};letter-spacing:1.2px;text-transform:uppercase;text-align:center;">${d.eyebrow}</p>` : ""}
            ${d.title ? `<h2 style="margin:0 0 18px 0;font-size:20px;line-height:1.3;color:${titleColor};font-weight:800;text-align:center;">${d.title}</h2>` : ""}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                ${cols
                  .map(
                    (c, i) => `
                  ${i > 0 ? `<td width="2%" style="font-size:0;line-height:0;">&nbsp;</td>` : ""}
                  <td width="32%" valign="top" style="background-color:${cardBg};border:1px solid ${border};border-radius:8px;padding:16px 10px;text-align:center;">
                    <p style="margin:0 0 4px 0;font-size:22px;line-height:1.15;font-weight:800;color:${numColor};">${c.val || "—"}</p>
                    <p style="margin:0 0 3px 0;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:0.6px;color:${labelColor};">${c.label}</p>
                    ${c.sub ? `<p style="margin:0;font-size:11px;line-height:1.35;color:${subColor};">${c.sub}</p>` : ""}
                  </td>`
                  )
                  .join("")}
              </tr>
            </table>
            ${d.footnote ? `<p style="margin:14px 0 0 0;font-size:11px;line-height:1.4;color:${subColor};text-align:center;">${d.footnote}</p>` : ""}
          </td></tr>`;
      }

      // Lista compacta de hitos con etiquetas, textos y enlaces opcionales.
      case "agenda_list": {
        const items = [1, 2, 3, 4]
          .map((n) => ({
            tag: d[`item${n}Tag`] || "",
            title: d[`item${n}Title`] || "",
            text: d[`item${n}Text`] || "",
            linkText: d[`item${n}LinkText`] || "",
            linkUrl: d[`item${n}LinkUrl`] || "",
          }))
          .filter((item) => item.title.trim() || item.text.trim());
        return `<tr><td style="padding:28px 36px 26px 36px;">
            ${d.eyebrow ? `<p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;color:${COLORS.primary};letter-spacing:1.1px;text-transform:uppercase;">${d.eyebrow}</p>` : ""}
            ${d.title ? `<h2 style="margin:0 0 10px 0;font-size:20px;line-height:1.3;color:#0D3320;font-weight:800;">${d.title}</h2>` : ""}
            ${d.intro ? `<p style="margin:0 0 18px 0;font-size:14.5px;line-height:1.6;color:${COLORS.text};">${d.intro}</p>` : ""}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              ${items
                .map(
                  (item, i) => `
                <tr>
                  <td style="padding:${i === 0 ? "0" : "14px"} 0 ${i === items.length - 1 ? "0" : "14px"} 0;${i === items.length - 1 ? "" : "border-bottom:1px solid #E5E7EB;"}">
                    ${item.tag ? `<p style="margin:0 0 4px 0;font-size:10px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${COLORS.primary};">${item.tag}</p>` : ""}
                    ${item.title ? `<h3 style="margin:0 0 4px 0;font-size:15.5px;line-height:1.3;color:#0D3320;font-weight:700;">${item.title}</h3>` : ""}
                    ${item.text ? `<p style="margin:0;font-size:13.5px;line-height:1.55;color:${COLORS.text};">${item.text}</p>` : ""}
                    ${item.linkUrl ? `<p style="margin:6px 0 0 0;"><a href="${item.linkUrl}" target="_blank" style="color:${COLORS.primary};font-size:12.5px;font-weight:bold;text-decoration:underline;">${item.linkText || "Ver más →"}</a></p>` : ""}
                  </td>
                </tr>`
                )
                .join("")}
            </table>
          </td></tr>
          <tr><td style="padding:0 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #E5E7EB;height:1px;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>`;
      }

      // Postal narrativa con imagen, relato, fotos secundarias y cita destacada.
      case "editorial_postal":
        return `<tr><td style="padding:26px 36px 24px 36px;">
            ${d.eyebrow ? `<p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;color:${COLORS.primary};letter-spacing:1px;text-transform:uppercase;">${d.eyebrow}</p>` : ""}
            <h2 style="margin:0 0 14px 0;font-size:20px;line-height:1.3;color:#0D3320;font-weight:700;">${d.title || "Título Postal"}</h2>
            <div style="margin-bottom:16px;border-radius:8px;overflow:hidden;">${renderImageOrPlaceholder(d.image, "260px", "FOTO POSTAL")}</div>
            <div style="margin:0 0 ${d.subImg1 || d.subImg2 || d.quote || d.linkUrl ? "16px" : "0"} 0;font-size:14.5px;line-height:1.65;color:${COLORS.text};">${d.text || ""}</div>
            ${
              d.subImg1 || d.subImg2
                ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:${d.quote ? "16px" : "0"};">
                    <tr>
                      <td width="49%" valign="top">
                        ${d.subImg1 ? `<img src="${d.subImg1}" alt="${d.subCap1 || "Foto 1"}" width="258" style="display:block;width:100%;max-width:258px;height:auto;border:0;border-radius:6px;" />` : ""}
                        ${d.subCap1 ? `<p style="margin:5px 0 0 0;font-size:11px;line-height:1.35;color:#4B5563;">${d.subCap1}</p>` : ""}
                      </td>
                      <td width="2%" style="font-size:0;line-height:0;">&nbsp;</td>
                      <td width="49%" valign="top">
                        ${d.subImg2 ? `<img src="${d.subImg2}" alt="${d.subCap2 || "Foto 2"}" width="258" style="display:block;width:100%;max-width:258px;height:auto;border:0;border-radius:6px;" />` : ""}
                        ${d.subCap2 ? `<p style="margin:5px 0 0 0;font-size:11px;line-height:1.35;color:#4B5563;">${d.subCap2}</p>` : ""}
                      </td>
                    </tr>
                  </table>`
                : ""
            }
            ${
              d.quote
                ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F4F5EC;border-left:4px solid ${COLORS.primary};border-radius:0 8px 8px 0;">
                    <tr><td style="padding:14px 18px;"><p style="margin:0;font-size:14px;line-height:1.55;color:#0D3320;font-style:italic;">${d.quote}</p></td></tr>
                  </table>`
                : ""
            }
            ${
              d.linkUrl
                ? `<p style="margin:12px 0 0 0;"><a href="${d.linkUrl}" target="_blank" style="color:${COLORS.primary};font-weight:bold;text-decoration:underline;font-size:14px;">${d.linkText || "Leer más →"}</a></p>`
                : ""
            }
          </td></tr>
          ${
            !d.hideDivider
              ? `<tr><td style="padding:0 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #E5E7EB;height:1px;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>`
              : ""
          }`;

      // Cuadrícula fija de cuatro imágenes con leyendas.
      case "photo_grid_4":
        return `<tr><td style="padding:26px 36px 24px 36px;">
            ${d.eyebrow ? `<p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;color:${COLORS.primary};letter-spacing:1px;text-transform:uppercase;">${d.eyebrow}</p>` : ""}
            <h2 style="margin:0 0 14px 0;font-size:20px;line-height:1.3;color:#0D3320;font-weight:700;">${d.title || "Galería 2×2"}</h2>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:16px;">
              <tr>
                <td width="49%" valign="top">
                  ${renderImageOrPlaceholder(d.img1, "130px", "FOTO 1")}
                  ${d.cap1 ? `<p style="margin:5px 0 0 0;font-size:11px;line-height:1.35;color:#4B5563;">${d.cap1}</p>` : ""}
                </td>
                <td width="2%" style="font-size:0;line-height:0;">&nbsp;</td>
                <td width="49%" valign="top">
                  ${renderImageOrPlaceholder(d.img2, "130px", "FOTO 2")}
                  ${d.cap2 ? `<p style="margin:5px 0 0 0;font-size:11px;line-height:1.35;color:#4B5563;">${d.cap2}</p>` : ""}
                </td>
              </tr>
              <tr><td colspan="3" height="10" style="font-size:0;line-height:0;">&nbsp;</td></tr>
              <tr>
                <td width="49%" valign="top">
                  ${renderImageOrPlaceholder(d.img3, "130px", "FOTO 3")}
                  ${d.cap3 ? `<p style="margin:5px 0 0 0;font-size:11px;line-height:1.35;color:#4B5563;">${d.cap3}</p>` : ""}
                </td>
                <td width="2%" style="font-size:0;line-height:0;">&nbsp;</td>
                <td width="49%" valign="top">
                  ${renderImageOrPlaceholder(d.img4, "130px", "FOTO 4")}
                  ${d.cap4 ? `<p style="margin:5px 0 0 0;font-size:11px;line-height:1.35;color:#4B5563;">${d.cap4}</p>` : ""}
                </td>
              </tr>
            </table>
            ${d.text ? `<div style="margin:0;font-size:14.5px;line-height:1.65;color:${COLORS.text};">${d.text}</div>` : ""}
          </td></tr>
          ${
            !d.hideDivider
              ? `<tr><td style="padding:0 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #E5E7EB;height:1px;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>`
              : ""
          }`;

      // Bloque de hasta tres videos con miniatura, descripción y enlace de salida.
      case "video_showcase":
        return `<tr><td style="background-color:#092A19;padding:36px 36px 34px 36px;">
            ${d.eyebrow ? `<p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;color:#C9A227;letter-spacing:1.2px;text-transform:uppercase;text-align:center;">${d.eyebrow}</p>` : ""}
            <h2 style="margin:0 0 10px 0;font-size:22px;line-height:1.3;color:#FFFFFF;font-weight:700;text-align:center;">${d.title || "Especial Audiovisual"}</h2>
            ${d.intro ? `<p style="margin:0 0 24px 0;font-size:14px;line-height:1.55;color:#D6E2D9;text-align:center;">${d.intro}</p>` : ""}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#103D25;border-radius:10px;overflow:hidden;border:1px solid #1F5C3B;margin-bottom:20px;">
              <tr><td style="padding:0;">
                <a href="${d.v1Url || "#"}" target="_blank" style="text-decoration:none;display:block;">
                  ${renderImageOrPlaceholder(d.v1Thumb, "220px", "VIDEO 1")}
                </a>
              </td></tr>
              <tr><td style="padding:18px 20px 20px 20px;">
                ${d.v1Eyebrow ? `<p style="margin:0 0 4px 0;font-size:10.5px;font-weight:bold;color:#C9A227;letter-spacing:1px;text-transform:uppercase;">${d.v1Eyebrow}</p>` : ""}
                <h3 style="margin:0 0 8px 0;font-size:17px;line-height:1.3;color:#FFFFFF;font-weight:700;">${d.v1Title || "Video Destacado"}</h3>
                <p style="margin:0 0 14px 0;font-size:13.5px;line-height:1.55;color:#D6E2D9;">${d.v1Desc || ""}</p>
                <a href="${d.v1Url || "#"}" target="_blank" style="display:inline-block;background-color:${COLORS.accent};padding:10px 20px;border-radius:6px;font-size:13px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${d.ctaLabel || "Ver en YouTube"}</a>
              </td></tr>
            </table>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td width="48%" valign="top" style="background-color:#103D25;border-radius:10px;overflow:hidden;border:1px solid #1F5C3B;">
                  <a href="${d.v2Url || "#"}" target="_blank" style="text-decoration:none;display:block;">
                    ${renderImageOrPlaceholder(d.v2Thumb, "120px", "VIDEO 2")}
                  </a>
                  <div style="padding:14px 16px 16px 16px;">
                    ${d.v2Eyebrow ? `<p style="margin:0 0 4px 0;font-size:10px;font-weight:bold;color:#C9A227;letter-spacing:0.8px;text-transform:uppercase;">${d.v2Eyebrow}</p>` : ""}
                    <h3 style="margin:0 0 6px 0;font-size:15px;line-height:1.3;color:#FFFFFF;font-weight:700;">${d.v2Title || "Video 2"}</h3>
                    <p style="margin:0 0 14px 0;font-size:12.5px;line-height:1.5;color:#D6E2D9;">${d.v2Desc || ""}</p>
                    <a href="${d.v2Url || "#"}" target="_blank" style="display:inline-block;background-color:${COLORS.accent};padding:8px 14px;border-radius:6px;font-size:12px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${d.ctaLabel || "Ver en YouTube"}</a>
                  </div>
                </td>
                <td width="4%" style="font-size:0;line-height:0;">&nbsp;</td>
                <td width="48%" valign="top" style="background-color:#103D25;border-radius:10px;overflow:hidden;border:1px solid #1F5C3B;">
                  <a href="${d.v3Url || "#"}" target="_blank" style="text-decoration:none;display:block;">
                    ${renderImageOrPlaceholder(d.v3Thumb, "120px", "VIDEO 3")}
                  </a>
                  <div style="padding:14px 16px 16px 16px;">
                    ${d.v3Eyebrow ? `<p style="margin:0 0 4px 0;font-size:10px;font-weight:bold;color:#C9A227;letter-spacing:0.8px;text-transform:uppercase;">${d.v3Eyebrow}</p>` : ""}
                    <h3 style="margin:0 0 6px 0;font-size:15px;line-height:1.3;color:#FFFFFF;font-weight:700;">${d.v3Title || "Video 3"}</h3>
                    <p style="margin:0 0 14px 0;font-size:12.5px;line-height:1.5;color:#D6E2D9;">${d.v3Desc || ""}</p>
                    <a href="${d.v3Url || "#"}" target="_blank" style="display:inline-block;background-color:${COLORS.accent};padding:8px 14px;border-radius:6px;font-size:12px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${d.ctaLabel || "Ver en YouTube"}</a>
                  </div>
                </td>
              </tr>
            </table>
          </td></tr>`;

      // Bloques modulares simples: texto, artículo, dos columnas y video enlazado.
      case "text":
        return `<tr><td style="${S.content
          };padding-top:10px;padding-bottom:10px;">
                <div style="${S.p}">${d.text || "Añade tu contenido de texto aquí..."
          }</div>
            </td></tr>`;

      case "article":
        return `<tr><td style="padding:20px 30px;">
                <table width="100%" cellpadding="0" cellspacing="0"><tr>
                    <td width="40%" valign="top">${renderImageOrPlaceholder(
          d.image,
          "150px",
          "FOTO"
        )}</td>
                    <td width="5%"></td>
                    <td width="55%" valign="top">
                        <h3 style="${S.h2};font-size:16px;">${d.title || "Título Artículo"
          }</h3>
                        <div style="font-size:13px;color:#555;line-height:1.5;">${d.text || "Descripción corta..."
          }</div>
                        ${d.link
            ? `<a href="${d.link}" target="_blank" style="color:${COLORS.primary};font-size:13px;font-weight:bold;text-decoration:none;display:block;margin-top:8px;">${d.btnText || "Leer más →"}</a>`
            : ""
          }
                    </td>
                </tr></table>
            </td></tr>`;

      case "grid_2":
        return `<tr><td style="padding:20px 36px 26px 36px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
                    <td width="48%" valign="top">
                        <div style="margin-bottom:10px;border-radius:6px;overflow:hidden;">${renderImageOrPlaceholder(
          d.img1,
          "130px",
          "IMG 1"
        )}</div>
                        ${d.eyebrow1 ? `<p style="margin:0 0 4px 0;font-size:10px;font-weight:bold;letter-spacing:0.8px;text-transform:uppercase;color:${COLORS.primary};">${d.eyebrow1}</p>` : ""}
                        <h4 style="margin:0 0 6px 0;color:#0D3320;font-size:15px;line-height:1.3;font-weight:700;">${d.title1 || "Título 1"}</h4>
                        <div style="font-size:13px;line-height:1.5;color:${COLORS.text};">${d.text1 || "..."}</div>
                        ${d.link1Url ? `<p style="margin:8px 0 0 0;"><a href="${d.link1Url}" target="_blank" style="color:${COLORS.primary};font-size:12.5px;font-weight:bold;text-decoration:underline;">${d.link1Text || "Ver más →"}</a></p>` : ""}
                    </td>
                    <td width="4%"></td>
                    <td width="48%" valign="top">
                        <div style="margin-bottom:10px;border-radius:6px;overflow:hidden;">${renderImageOrPlaceholder(
            d.img2,
            "130px",
            "IMG 2"
          )}</div>
                        ${d.eyebrow2 ? `<p style="margin:0 0 4px 0;font-size:10px;font-weight:bold;letter-spacing:0.8px;text-transform:uppercase;color:${COLORS.primary};">${d.eyebrow2}</p>` : ""}
                        <h4 style="margin:0 0 6px 0;color:#0D3320;font-size:15px;line-height:1.3;font-weight:700;">${d.title2 || "Título 2"}</h4>
                        <div style="font-size:13px;line-height:1.5;color:${COLORS.text};">${d.text2 || "..."}</div>
                        ${d.link2Url ? `<p style="margin:8px 0 0 0;"><a href="${d.link2Url}" target="_blank" style="color:${COLORS.primary};font-size:12.5px;font-weight:bold;text-decoration:underline;">${d.link2Text || "Ver más →"}</a></p>` : ""}
                    </td>
                </tr></table>
            </td></tr>
            <tr><td style="padding:0 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #E5E7EB;height:1px;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>`;

      case "video":
        return `<tr><td style="${S.content}">
                <h2 style="${S.h2}">${d.title || "Video Destacado"}</h2>
                ${d.image
            ? `<a href="${d.url || "#"
            }" style="display:block;position:relative;margin:15px 0;">
                        <img src="${d.image}" style="${S.img
            };border-radius:8px;">
                        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:60px;height:60px;background:rgba(0,0,0,0.6);border-radius:50%;border:3px solid #fff;text-align:center;line-height:54px;color:#fff;font-size:24px;">▶</div>
                    </a>`
            : `<div style="margin:15px 0;">${renderImageOrPlaceholder(
              null,
              "250px",
              "PORTADA VIDEO"
            )}</div>`
          }
                <div style="${S.p}">${d.desc || ""}</div>
            </td></tr>`;

      case "button":
        if (d.variant === "closing") {
          return `<tr><td style="padding:36px 36px 32px 36px;text-align:center;background-color:#FFFFFF;">
              ${d.eyebrow ? `<p style="margin:0 0 8px 0;font-size:12px;font-weight:bold;color:${COLORS.primary};letter-spacing:1.2px;text-transform:uppercase;">${d.eyebrow}</p>` : ""}
              ${d.title ? `<h2 style="margin:0 0 14px 0;font-size:23px;line-height:1.25;color:#0D3320;font-weight:800;">${d.title}</h2>` : ""}
              ${d.desc ? `<p style="margin:0 0 22px 0;font-size:15px;line-height:1.65;color:${COLORS.text};">${d.desc}</p>` : ""}
              <a href="${d.url || "https://accion-andina.org/"}" target="_blank" style="display:inline-block;background-color:${COLORS.primary};padding:13px 28px;border-radius:6px;font-size:14px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${d.text || "Conoce más"}</a>
            </td></tr>`;
        }
        return `<tr><td style="padding:20px 30px;text-align:center;">
                <a href="${d.url || "#"}" style="${S.btn
          };padding:16px 40px;font-size:16px;">${d.text || "Botón de Acción"}</a>
            </td></tr>`;

      // Pie de marca con firma, enlaces configurables y redes sociales.
      case "footer": {
        if (d.variant === "editorial") {
          const hasAnySocialKey = [1, 2, 3, 4, 5].some(
            (n) => d[`social${n}Label`] !== undefined || d[`social${n}Url`] !== undefined
          );
          const source = hasAnySocialKey ? d : { ...DEFAULT_EDITORIAL_SOCIALS, ...d };
          const socials = [1, 2, 3, 4, 5]
            .map((n) => ({
              label: (source[`social${n}Label`] || "").trim(),
              url: (source[`social${n}Url`] || "").trim(),
            }))
            .filter((s) => s.label && s.url);
          const fBg = d.bgColor === "white" ? "#FFFFFF" : COLORS.secondary;
          const fText = d.bgColor === "white" ? "#4B5563" : "#E7E8D7";
          const fLink = d.bgColor === "white" ? COLORS.primary : "#FFFFFF";
          const fSub = d.bgColor === "white" ? "#6B7280" : "#D6E2D9";
          return `<tr><td style="background-color:${fBg};padding:24px 30px;text-align:center;color:${fText};${d.bgColor === "white" ? "border-top:1px solid #E5E7EB;" : ""}">
              <p style="margin:0 0 12px 0;font-size:12px;color:${fText};">${d.address || "Iniciativa impulsada por <strong>ECOAN</strong> y <strong>Global Forest Generation</strong>"}</p>
              ${
                socials.length
                  ? `<p style="margin:0 0 14px 0;font-size:12px;">${socials
                      .map(
                        (s) =>
                          `<a href="${s.url}" target="_blank" style="color:${fLink};text-decoration:underline;margin:0 7px;">${s.label}</a>`
                      )
                      .join(" &middot; ")}</p>`
                  : ""
              }
              <p style="margin:0;font-size:11px;color:${fSub};">${d.text || "UN World Restoration Flagship · The Earthshot Prize Winner 2023"}</p>
              ${
                d.link1 && d.link1Url
                  ? `<p style="margin:12px 0 0 0;font-size:11px;opacity:0.85;"><a href="${d.link1Url}" target="_blank" style="color:${fLink};text-decoration:underline;">${d.link1}</a></p>`
                  : ""
              }
            </td></tr>`;
        }
        const fBg = d.bgColor === "white" ? "#ffffff" : COLORS.primary;
        const fText = d.bgColor === "white" ? "#666666" : "#ffffff";
        return `<tr><td style="background-color:${fBg};color:${fText};padding:40px 30px;text-align:center;font-size:12px;">
                <p style="margin:0 0 10px 0;font-weight:bold;font-size:14px;text-transform:uppercase;letter-spacing:1px;">${d.address || "Acción Andina"
          }</p>
                <p style="margin:0;opacity:0.8;">${d.text || "Restaurando ecosistemas."
          }</p>
                ${
                  d.link1 || d.link1Url
                    ? `<div style="margin-top:20px;opacity:0.7;"><a href="${d.link1Url || "#"}" target="_blank" style="color:inherit;text-decoration:underline;">${d.link1 || "Unsubscribe"}</a></div>`
                    : ""
                }
            </td></tr>`;
      }

      default:
        return "";
    }
  };

  // Envuelve los bloques renderizados en un documento HTML completo para copiar.
  const generateFullHTML = () => {
    const bodyContent = blocks.map(renderBlockHTML).join("");
    const isEditorial = activeTemplate !== "modular";
    const outerBg = isEditorial ? "#F4F5EC" : "#f4f7f6";
    const tableStyle = isEditorial
      ? "max-width:600px;width:100%;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E2E5D8;"
      : S.container;
    return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head><body style="margin:0;padding:0;background-color:${outerBg};font-family:'Lato',Arial,Helvetica,sans-serif;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${outerBg};padding:24px 12px;"><tr><td align="center"><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="600" style="${tableStyle}">${bodyContent}</table></td></tr></table></body></html>`;
  };

  // Copia el HTML en formato compatible para pegarlo conservando el diseño visual.
  const copyVisual = () => {
    const html = generateFullHTML();
    const tempDiv = document.createElement("div");
    tempDiv.style.position = "absolute";
    tempDiv.style.left = "-9999px";
    tempDiv.innerHTML = html;
    document.body.appendChild(tempDiv);
    const range = document.createRange();
    range.selectNodeContents(tempDiv);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      document.execCommand("copy");
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      alert("Error copiando. Usa el botón HTML.");
    }
    document.body.removeChild(tempDiv);
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50/30 overflow-hidden font-sans min-h-0">
      {/* HEADER APP: ESTILO UNIFICADO (DASHBOARD MATCH) */}
      <div className="px-4 sm:px-8 py-3 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-end bg-white/80 backdrop-blur-sm border-b border-gray-100 shrink-0 gap-4 z-20">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none flex items-center gap-3">
            <Mail className="text-brand" size={28} /> Mailing Lab
          </h1>
          <p className="text-gray-500 font-bold text-xs sm:text-sm mt-1 ml-1">
            Constructor Modular de Correos
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-white border border-gray-200 rounded-xl p-1 shadow-xs">
            <button
              onClick={() => setPreviewMode("desktop")}
              className={`p-2 rounded-lg transition-all ${previewMode === "desktop"
                ? "bg-gray-900 text-white shadow-xs"
                : "text-gray-400 hover:text-gray-600"
                }`}
              title="Vista Escritorio"
            >
              <Monitor size={16} />
            </button>
            <button
              onClick={() => setPreviewMode("mobile")}
              className={`p-2 rounded-lg transition-all ${previewMode === "mobile"
                ? "bg-gray-900 text-white shadow-xs"
                : "text-gray-400 hover:text-gray-600"
                }`}
              title="Vista Móvil"
            >
              <Smartphone size={16} />
            </button>
          </div>
          <button
            onClick={copyVisual}
            className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-black uppercase tracking-[0.15em] rounded-xl hover:brightness-110 shadow-md active:scale-95 transition-all ${isCopied ? "bg-emerald-600 text-white" : "bg-brand text-white"
              }`}
          >
            {isCopied ? <Check size={14} /> : <Mail size={14} />}{" "}
            {isCopied ? "¡Listo!" : "Copiar para Gmail"}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden min-h-0">
        {/* PANEL IZQUIERDO: CONSTRUCTOR DE BLOQUES */}
        <aside className="w-full lg:w-[420px] bg-white border-r border-gray-100 flex flex-col h-auto lg:h-full z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)] relative shrink-0">
          {/* Cambiar de plantilla reemplaza el diseño actual por una copia prearmada. */}
          <div className="px-4 pt-4 pb-3 border-b border-gray-100 bg-gray-50/70 shrink-0">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
              Plantillas editables
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: "modular", label: "Modular" },
                { id: "editorial", label: "Editorial" },
                { id: "monthly", label: "Mensual" },
                { id: "quarterly", label: "Trimestral" },
              ].map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => loadTemplate(tpl.id)}
                  className={`py-2 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border ${
                    activeTemplate === tpl.id
                      ? "bg-brand text-white border-brand shadow-xs"
                      : "bg-white text-gray-600 border-gray-200 hover:border-brand/50"
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>
          {/* El orden de esta lista es el mismo que se renderiza en el correo final. */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 pb-24">
            {enabled && (
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="mailing-blocks">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                      {blocks.map((block, idx) => {
                        const BlockIcon = BLOCK_TYPES.find((t) => t.id === block.type)?.icon;
                        const isFixed = block.type === "header" || block.type === "footer";

                        return (
                          <Draggable key={block.id} draggableId={block.id} index={idx} isDragDisabled={isFixed}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className={`border ${snapshot.isDragging ? "border-brand shadow-xl scale-[1.02]" : "border-gray-200 shadow-sm"} rounded-xl bg-white overflow-hidden group hover:border-brand/30 transition-all animate-in slide-in-from-left-2 duration-300 relative`}
                                style={provided.draggableProps.style}
                              >
                                {/* Identifica el bloque y ofrece arrastre/eliminación si no es fijo. */}
                                <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex justify-between items-center cursor-default">
                                  <div className="flex items-center gap-3">
                                    {!isFixed && (
                                      <div
                                        {...provided.dragHandleProps}
                                        className="text-gray-400 hover:text-brand cursor-grab p-1 -ml-2 rounded"
                                      >
                                        <GripVertical size={14} />
                                      </div>
                                    )}
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2">
                                      {BlockIcon && <BlockIcon size={12} />}
                                      {BLOCK_TYPES.find((t) => t.id === block.type)?.label || block.type}
                                    </span>
                                  </div>
                                  {!isFixed && (
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button
                                        onClick={() => removeBlock(idx)}
                                        className="p-1 hover:bg-red-50 rounded text-gray-400 hover:text-red-500"
                                        title="Eliminar Sección"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {/* Cada rama muestra solo los controles aplicables al tipo de bloque. */}
                                <div className="p-4 space-y-4">
                                {/* Configuración compartida de fondo y variante de cabecera/pie. */}
                                  {["header", "footer"].includes(block.type) && (
                                    <div className="space-y-2 mb-2">
                                      <div className="flex gap-2">
                                        <button
                                          onClick={() => updateBlockData(idx, "bgColor", "green")}
                                          className={`flex-1 py-2 text-xs font-bold uppercase rounded ${block.data.bgColor !== "white" ? "bg-brand text-white" : "bg-gray-100 text-gray-400"}`}
                                        >
                                          Fondo Verde
                                        </button>
                                        <button
                                          onClick={() => updateBlockData(idx, "bgColor", "white")}
                                          className={`flex-1 py-2 text-xs font-bold uppercase rounded ${block.data.bgColor === "white" ? "bg-gray-200 text-gray-800" : "bg-gray-100 text-gray-400"}`}
                                        >
                                          Fondo Blanco
                                        </button>
                                      </div>
                                      <div className="flex gap-2">
                                        <button
                                          onClick={() => updateBlockData(idx, "variant", "editorial")}
                                          className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded border ${block.data.variant === "editorial" ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-500 border-gray-200"}`}
                                        >
                                          Editorial
                                        </button>
                                        <button
                                          onClick={() => updateBlockData(idx, "variant", "")}
                                          className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded border ${block.data.variant !== "editorial" ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-500 border-gray-200"}`}
                                        >
                                          {block.type === "header" ? "3 Logos" : "Simple"}
                                        </button>
                                      </div>
                                    </div>
                                  )}

                                  {/* Carga reutilizable para bloques con una imagen o la primera columna. */}
                                  {["hero", "hero_bg", "video", "article", "grid_2"].includes(block.type) && (
                                    <div className="space-y-2">
                                      {block.type === "grid_2" && (
                                        <p className="text-xs font-bold text-brand uppercase">
                                          Columna 1
                                        </p>
                                      )}
                                      <div className="flex gap-2 items-center">
                                        <div className="flex-1 space-y-1">
                                          <label className="cursor-pointer bg-gray-50 border border-dashed border-gray-300 rounded-lg h-10 flex items-center justify-center text-gray-400 hover:bg-white hover:border-brand transition-colors relative">
                                            {loadingUpload[`${idx}_${block.type === "grid_2" ? "img1" : "image"}`] ? (
                                              <Loader2 className="animate-spin" size={16} />
                                            ) : (
                                              <div className="flex items-center gap-2">
                                                <UploadCloud size={16} />
                                                <span className="text-xs uppercase font-bold">
                                                  Subir Imagen
                                                </span>
                                              </div>
                                            )}
                                            <input
                                              type="file"
                                              className="hidden"
                                              accept="image/*"
                                              onChange={(e) =>
                                                handleFileUpload(
                                                  e,
                                                  idx,
                                                  block.type === "grid_2"
                                                    ? "img1"
                                                    : "image"
                                                )
                                              }
                                            />
                                          </label>
                                          {RECOMMENDED_SIZES[block.type] && (
                                            <p className="text-[10px] text-gray-400 text-center font-medium">Recomendado: {RECOMMENDED_SIZES[block.type]}</p>
                                          )}
                                        </div>
                                        {/* Preview Mini */}
                                        {(block.data.image || block.data.img1) && (
                                          <img
                                            src={
                                              block.type === "grid_2"
                                                ? block.data.img1
                                                : block.data.image
                                            }
                                            className="h-10 w-10 object-cover rounded border"
                                            alt="Preview"
                                          />
                                        )}
                                      </div>
                                      {["hero_bg", "video", "article"].includes(block.type) && (
                                        <input
                                          type="text"
                                          placeholder="URL imagen (opcional, o usa Subir Imagen)"
                                          value={block.data.image || ""}
                                          onChange={(e) => updateBlockData(idx, "image", e.target.value)}
                                          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px] text-blue-600"
                                        />
                                      )}
                                    </div>
                                  )}

                                  {/* Campos comunes para título y texto enriquecido de bloques narrativos. */}
                                  {(block.type === "hero" ||
                                    block.type === "hero_bg" ||
                                    block.type === "article" ||
                                    block.type === "video") && (
                                      <>
                                        {block.type === "hero_bg" && (
                                          <input
                                            type="text"
                                            placeholder="Subtítulo superior (eyebrow)"
                                            value={block.data.eyebrow || ""}
                                            onChange={(e) =>
                                              updateBlockData(idx, "eyebrow", e.target.value)
                                            }
                                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-bold"
                                          />
                                        )}
                                        <input
                                          type="text"
                                          placeholder="Título Principal"
                                          value={block.data.title || ""}
                                          onChange={(e) =>
                                            updateBlockData(idx, "title", e.target.value)
                                          }
                                          className="w-full bg-gray-50 border-gray-200 rounded-lg px-3 py-2.5 text-sm font-bold outline-none focus:bg-white"
                                        />
                                        <RichTextEditor
                                          placeholder="Descripción / Texto principal..."
                                          value={block.data.text || block.data.desc}
                                          onChange={(e) =>
                                            updateBlockData(
                                              idx,
                                              block.type === "video" ? "desc" : "text",
                                              e.target.value
                                            )
                                          }
                                        />
                                      </>
                                    )}

                                  {block.type === "text" && (
                                    <RichTextEditor
                                      placeholder="Escribe aquí..."
                                      value={block.data.text}
                                      onChange={(e) =>
                                        updateBlockData(idx, "text", e.target.value)
                                      }
                                      rows={6}
                                    />
                                  )}

                                  {/* La cuadrícula de dos columnas mantiene campos independientes por lado. */}
                                  {block.type === "grid_2" && (
                                    <>
                                      <input
                                        type="text"
                                        placeholder="URL imagen 1 (opcional, o usa Subir)"
                                        value={block.data.img1 || ""}
                                        onChange={(e) => updateBlockData(idx, "img1", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-1.5 text-[11px] text-blue-600"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Etiqueta superior 1 (ej. Perú · Cuencas)"
                                        value={block.data.eyebrow1 || ""}
                                        onChange={(e) => updateBlockData(idx, "eyebrow1", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-1.5 text-[11px] font-bold uppercase"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Título 1"
                                        value={block.data.title1 || ""}
                                        onChange={(e) =>
                                          updateBlockData(idx, "title1", e.target.value)
                                        }
                                        className="w-full bg-gray-50 border-gray-200 rounded px-3 py-2 text-sm font-bold"
                                      />
                                      <textarea
                                        placeholder="Texto 1"
                                        value={block.data.text1 || ""}
                                        onChange={(e) =>
                                          updateBlockData(idx, "text1", e.target.value)
                                        }
                                        rows={3}
                                        className="w-full bg-gray-50 border-gray-200 rounded px-3 py-2 text-sm resize-none"
                                      />
                                      <div className="grid grid-cols-2 gap-1.5">
                                        <input
                                          type="text"
                                          placeholder="Texto enlace 1 (opc.)"
                                          value={block.data.link1Text || ""}
                                          onChange={(e) => updateBlockData(idx, "link1Text", e.target.value)}
                                          className="bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-[11px]"
                                        />
                                        <input
                                          type="text"
                                          placeholder="URL enlace 1 (opc.)"
                                          value={block.data.link1Url || ""}
                                          onChange={(e) => updateBlockData(idx, "link1Url", e.target.value)}
                                          className="bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-[11px] text-blue-600"
                                        />
                                      </div>

                                      <div className="pt-2 border-t border-gray-100 space-y-2">
                                        <p className="text-xs font-bold text-brand uppercase">
                                          Columna 2
                                        </p>
                                        <div className="flex gap-2 items-center">
                                          <label className="cursor-pointer bg-gray-50 border border-dashed border-gray-300 rounded-lg h-10 px-3 flex items-center justify-center gap-1.5 text-gray-500 hover:border-brand hover:bg-white shrink-0">
                                            {loadingUpload[`${idx}_img2`] ? (
                                              <Loader2 className="animate-spin" size={14} />
                                            ) : (
                                              <>
                                                <UploadCloud size={14} />
                                                <span className="text-[10px] font-bold uppercase">Subir</span>
                                              </>
                                            )}
                                            <input
                                              type="file"
                                              className="hidden"
                                              accept="image/*"
                                              onChange={(e) => handleFileUpload(e, idx, "img2")}
                                            />
                                          </label>
                                          <input
                                            type="text"
                                            placeholder="URL imagen 2"
                                            value={block.data.img2 || ""}
                                            onChange={(e) => updateBlockData(idx, "img2", e.target.value)}
                                            className="flex-1 bg-gray-50 border border-gray-200 rounded px-2.5 py-2 text-[11px] text-blue-600"
                                          />
                                          {block.data.img2 && (
                                            <img
                                              src={block.data.img2}
                                              className="h-10 w-10 object-cover rounded border shrink-0"
                                              alt="Preview 2"
                                            />
                                          )}
                                        </div>
                                        <input
                                          type="text"
                                          placeholder="Etiqueta superior 2 (ej. Bolivia · Tunari)"
                                          value={block.data.eyebrow2 || ""}
                                          onChange={(e) => updateBlockData(idx, "eyebrow2", e.target.value)}
                                          className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-1.5 text-[11px] font-bold uppercase"
                                        />
                                        <input
                                          type="text"
                                          placeholder="Título 2"
                                          value={block.data.title2 || ""}
                                          onChange={(e) =>
                                            updateBlockData(idx, "title2", e.target.value)
                                          }
                                          className="w-full bg-gray-50 border-gray-200 rounded px-3 py-2 text-sm font-bold"
                                        />
                                        <textarea
                                          placeholder="Texto 2"
                                          value={block.data.text2 || ""}
                                          onChange={(e) =>
                                            updateBlockData(idx, "text2", e.target.value)
                                          }
                                          rows={3}
                                          className="w-full bg-gray-50 border-gray-200 rounded px-3 py-2 text-sm resize-none"
                                        />
                                        <div className="grid grid-cols-2 gap-1.5">
                                          <input
                                            type="text"
                                            placeholder="Texto enlace 2 (opc.)"
                                            value={block.data.link2Text || ""}
                                            onChange={(e) => updateBlockData(idx, "link2Text", e.target.value)}
                                            className="bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-[11px]"
                                          />
                                          <input
                                            type="text"
                                            placeholder="URL enlace 2 (opc.)"
                                            value={block.data.link2Url || ""}
                                            onChange={(e) => updateBlockData(idx, "link2Url", e.target.value)}
                                            className="bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-[11px] text-blue-600"
                                          />
                                        </div>
                                      </div>
                                    </>
                                  )}

                                  {/* La variante editorial permite personalizar edición, marca y enlace del logo. */}
                                  {block.type === "header" && block.data.variant === "editorial" && (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        placeholder="Etiqueta de edición (ej. Actualización Mensual · Ene 2027)"
                                        value={block.data.editionTag || ""}
                                        onChange={(e) => updateBlockData(idx, "editionTag", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs font-bold"
                                      />
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase mr-1">Acento:</span>
                                        {COLOR_SWATCHES.map((c) => (
                                          <button
                                            key={c}
                                            onClick={() => updateBlockData(idx, "accentColor", c)}
                                            className={`w-5 h-5 rounded-full border ${block.data.accentColor === c ? "ring-2 ring-gray-800" : "border-gray-200"}`}
                                            style={{ backgroundColor: c }}
                                            title={c}
                                          />
                                        ))}
                                        <input
                                          type="text"
                                          placeholder="#C9A227"
                                          value={block.data.accentColor || ""}
                                          onChange={(e) => updateBlockData(idx, "accentColor", e.target.value)}
                                          className="flex-1 bg-gray-50 border border-gray-200 rounded px-2 py-1 text-[10px] font-mono"
                                        />
                                      </div>
                                      <div className="flex gap-1.5 items-center">
                                        <label className="cursor-pointer bg-gray-50 border border-dashed border-gray-300 rounded px-2.5 py-1.5 text-[10px] font-bold uppercase text-gray-500 hover:border-brand flex items-center gap-1 shrink-0">
                                          {loadingUpload[`${idx}_logoUrl`] ? (
                                            <Loader2 className="animate-spin" size={12} />
                                          ) : (
                                            <>
                                              <UploadCloud size={12} /> Subir
                                            </>
                                          )}
                                          <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => handleFileUpload(e, idx, "logoUrl")}
                                          />
                                        </label>
                                        <input
                                          type="text"
                                          placeholder="URL logo blanco/color"
                                          value={block.data.logoUrl || ""}
                                          onChange={(e) => updateBlockData(idx, "logoUrl", e.target.value)}
                                          className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-[11px] text-blue-600"
                                        />
                                      </div>
                                      <input
                                        type="text"
                                        placeholder="URL destino del logo (ej. https://accion-andina.org/)"
                                        value={block.data.logoLink || ""}
                                        onChange={(e) => updateBlockData(idx, "logoLink", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px] text-blue-600"
                                      />
                                    </div>
                                  )}

                                  {/* El hero añade pie de foto y color de su etiqueta superior. */}
                                  {block.type === "hero" && (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        placeholder="URL imagen Hero (opcional, o usa Subir Imagen)"
                                        value={block.data.image || ""}
                                        onChange={(e) => updateBlockData(idx, "image", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px] text-blue-600"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Pie de foto Hero (ej. Abra Málaga, Cusco)"
                                        value={block.data.caption || ""}
                                        onChange={(e) => updateBlockData(idx, "caption", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Subtítulo superior (eyebrow)"
                                        value={block.data.eyebrow || ""}
                                        onChange={(e) => updateBlockData(idx, "eyebrow", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-bold"
                                      />
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase mr-1">Color eyebrow:</span>
                                        {COLOR_SWATCHES.map((c) => (
                                          <button
                                            key={c}
                                            onClick={() => updateBlockData(idx, "eyebrowColor", c)}
                                            className={`w-5 h-5 rounded-full border ${block.data.eyebrowColor === c ? "ring-2 ring-gray-800" : "border-gray-200"}`}
                                            style={{ backgroundColor: c }}
                                            title={c}
                                          />
                                        ))}
                                        <input
                                          type="text"
                                          placeholder="#D23F2E"
                                          value={block.data.eyebrowColor || ""}
                                          onChange={(e) => updateBlockData(idx, "eyebrowColor", e.target.value)}
                                          className="flex-1 bg-gray-50 border border-gray-200 rounded px-2 py-1 text-[10px] font-mono"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* El divisor solo necesita texto y color de acento. */}
                                  {block.type === "section_banner" && (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        placeholder="Texto divisor (ej. Postales de Campo)"
                                        value={block.data.text || ""}
                                        onChange={(e) => updateBlockData(idx, "text", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs font-bold uppercase"
                                      />
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase mr-1">Color:</span>
                                        {COLOR_SWATCHES.map((c) => (
                                          <button
                                            key={c}
                                            onClick={() => updateBlockData(idx, "accentColor", c)}
                                            className={`w-5 h-5 rounded-full border ${block.data.accentColor === c ? "ring-2 ring-gray-800" : "border-gray-200"}`}
                                            style={{ backgroundColor: c }}
                                            title={c}
                                          />
                                        ))}
                                        <input
                                          type="text"
                                          placeholder="#005E31"
                                          value={block.data.accentColor || ""}
                                          onChange={(e) => updateBlockData(idx, "accentColor", e.target.value)}
                                          className="flex-1 bg-gray-50 border border-gray-200 rounded px-2 py-1 text-[10px] font-mono"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* Los tres indicadores comparten tema visual y campos de cifra/etiqueta. */}
                                  {block.type === "metrics_strip" && (
                                    <div className="space-y-2">
                                      <div className="flex gap-2">
                                        <button
                                          onClick={() => updateBlockData(idx, "theme", "light")}
                                          className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded border ${block.data.theme !== "dark" ? "bg-brand text-white border-brand" : "bg-white text-gray-500 border-gray-200"}`}
                                        >
                                          Claro
                                        </button>
                                        <button
                                          onClick={() => updateBlockData(idx, "theme", "dark")}
                                          className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded border ${block.data.theme === "dark" ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-500 border-gray-200"}`}
                                        >
                                          Oscuro
                                        </button>
                                      </div>
                                      <input
                                        type="text"
                                        placeholder="Eyebrow (ej. Pulso del Mes)"
                                        value={block.data.eyebrow || ""}
                                        onChange={(e) => updateBlockData(idx, "eyebrow", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Título del tablero"
                                        value={block.data.title || ""}
                                        onChange={(e) => updateBlockData(idx, "title", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold"
                                      />
                                      {[1, 2, 3].map((n) => (
                                        <div key={n} className="p-2 bg-gray-50 rounded-lg border border-gray-100 space-y-1">
                                          <p className="text-[10px] font-black text-brand uppercase">Indicador {n}</p>
                                          <div className="grid grid-cols-2 gap-1.5">
                                            <input
                                              type="text"
                                              placeholder="Cifra (ej. 140,000+)"
                                              value={block.data[`m${n}Value`] || ""}
                                              onChange={(e) => updateBlockData(idx, `m${n}Value`, e.target.value)}
                                              className="bg-white border border-gray-200 rounded px-2 py-1 text-xs font-bold"
                                            />
                                            <input
                                              type="text"
                                              placeholder="Etiqueta"
                                              value={block.data[`m${n}Label`] || ""}
                                              onChange={(e) => updateBlockData(idx, `m${n}Label`, e.target.value)}
                                              className="bg-white border border-gray-200 rounded px-2 py-1 text-xs"
                                            />
                                          </div>
                                          <input
                                            type="text"
                                            placeholder="Subtítulo breve"
                                            value={block.data[`m${n}Sub`] || ""}
                                            onChange={(e) => updateBlockData(idx, `m${n}Sub`, e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-[10px]"
                                          />
                                        </div>
                                      ))}
                                      <input
                                        type="text"
                                        placeholder="Nota al pie (opcional)"
                                        value={block.data.footnote || ""}
                                        onChange={(e) => updateBlockData(idx, "footnote", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px]"
                                      />
                                    </div>
                                  )}

                                  {/* La agenda contiene hasta cuatro hitos con título, resumen y enlace. */}
                                  {block.type === "agenda_list" && (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        placeholder="Eyebrow (ej. Panorama Regional)"
                                        value={block.data.eyebrow || ""}
                                        onChange={(e) => updateBlockData(idx, "eyebrow", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Título de la lista"
                                        value={block.data.title || ""}
                                        onChange={(e) => updateBlockData(idx, "title", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold"
                                      />
                                      <textarea
                                        placeholder="Introducción breve (opcional)"
                                        value={block.data.intro || ""}
                                        onChange={(e) => updateBlockData(idx, "intro", e.target.value)}
                                        rows={2}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs resize-none"
                                      />
                                      {[1, 2, 3, 4].map((n) => (
                                        <div key={n} className="p-2 bg-gray-50 rounded-lg border border-gray-100 space-y-1.5">
                                          <p className="text-[10px] font-black text-brand uppercase">Ítem {n} (dejar vacío para ocultar)</p>
                                          <input
                                            type="text"
                                            placeholder="Etiqueta (ej. PERÚ / CAMPAÑA)"
                                            value={block.data[`item${n}Tag`] || ""}
                                            onChange={(e) => updateBlockData(idx, `item${n}Tag`, e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-[10px] font-bold uppercase"
                                          />
                                          <input
                                            type="text"
                                            placeholder="Título del ítem"
                                            value={block.data[`item${n}Title`] || ""}
                                            onChange={(e) => updateBlockData(idx, `item${n}Title`, e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-xs font-bold"
                                          />
                                          <textarea
                                            placeholder="Descripción"
                                            value={block.data[`item${n}Text`] || ""}
                                            onChange={(e) => updateBlockData(idx, `item${n}Text`, e.target.value)}
                                            rows={2}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-[10px] resize-none"
                                          />
                                          <div className="grid grid-cols-2 gap-1.5">
                                            <input
                                              type="text"
                                              placeholder="Texto enlace (opc.)"
                                              value={block.data[`item${n}LinkText`] || ""}
                                              onChange={(e) => updateBlockData(idx, `item${n}LinkText`, e.target.value)}
                                              className="bg-white border border-gray-200 rounded px-2 py-1 text-[10px]"
                                            />
                                            <input
                                              type="text"
                                              placeholder="URL enlace (opc.)"
                                              value={block.data[`item${n}LinkUrl`] || ""}
                                              onChange={(e) => updateBlockData(idx, `item${n}LinkUrl`, e.target.value)}
                                              className="bg-white border border-gray-200 rounded px-2 py-1 text-[10px] text-blue-600"
                                            />
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {/* La postal reúne relato principal, cita, dos fotos secundarias y enlace. */}
                                  {block.type === "editorial_postal" && (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        placeholder="Eyebrow (ej. Postal 01 · Bolivia)"
                                        value={block.data.eyebrow || ""}
                                        onChange={(e) => updateBlockData(idx, "eyebrow", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Título Postal"
                                        value={block.data.title || ""}
                                        onChange={(e) => updateBlockData(idx, "title", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold"
                                      />
                                      <div className="flex gap-1.5 items-center">
                                        <label className="cursor-pointer bg-gray-50 border border-dashed border-gray-300 rounded px-2.5 py-1.5 text-[10px] font-bold uppercase text-gray-500 hover:border-brand flex items-center gap-1 shrink-0">
                                          {loadingUpload[`${idx}_image`] ? (
                                            <Loader2 className="animate-spin" size={12} />
                                          ) : (
                                            <>
                                              <UploadCloud size={12} /> Subir
                                            </>
                                          )}
                                          <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => handleFileUpload(e, idx, "image")}
                                          />
                                        </label>
                                        <input
                                          type="text"
                                          placeholder="URL imagen principal"
                                          value={block.data.image || ""}
                                          onChange={(e) => updateBlockData(idx, "image", e.target.value)}
                                          className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-[11px] text-blue-600"
                                        />
                                        {block.data.image && (
                                          <img
                                            src={block.data.image}
                                            className="h-8 w-8 object-cover rounded border shrink-0"
                                            alt="Postal"
                                          />
                                        )}
                                      </div>
                                      <RichTextEditor
                                        label="Relato"
                                        placeholder="Texto de la postal..."
                                        value={block.data.text || ""}
                                        onChange={(e) => updateBlockData(idx, "text", e.target.value)}
                                        rows={4}
                                      />
                                      <input
                                        type="text"
                                        placeholder="Cita destacada (pull-quote, opcional)"
                                        value={block.data.quote || ""}
                                        onChange={(e) => updateBlockData(idx, "quote", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs italic"
                                      />
                                      {[1, 2].map((n) => (
                                        <div key={n} className="space-y-1 p-2 bg-gray-50/80 rounded border border-gray-100">
                                          <div className="flex gap-1.5 items-center">
                                            <label className="cursor-pointer bg-white border border-dashed border-gray-300 rounded px-2 py-1 text-[10px] font-bold uppercase text-gray-500 hover:border-brand flex items-center gap-1 shrink-0">
                                              {loadingUpload[`${idx}_subImg${n}`] ? (
                                                <Loader2 className="animate-spin" size={11} />
                                              ) : (
                                                <>
                                                  <UploadCloud size={11} /> Subir
                                                </>
                                              )}
                                              <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleFileUpload(e, idx, `subImg${n}`)}
                                              />
                                            </label>
                                            <input
                                              type="text"
                                              placeholder={`Sub-foto ${n} URL (opc.)`}
                                              value={block.data[`subImg${n}`] || ""}
                                              onChange={(e) => updateBlockData(idx, `subImg${n}`, e.target.value)}
                                              className="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-[10px] text-blue-600"
                                            />
                                            {block.data[`subImg${n}`] && (
                                              <img
                                                src={block.data[`subImg${n}`]}
                                                className="h-7 w-7 object-cover rounded border shrink-0"
                                                alt={`Sub ${n}`}
                                              />
                                            )}
                                          </div>
                                          <input
                                            type="text"
                                            placeholder={`Leyenda sub-foto ${n}`}
                                            value={block.data[`subCap${n}`] || ""}
                                            onChange={(e) => updateBlockData(idx, `subCap${n}`, e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-[10px]"
                                          />
                                        </div>
                                      ))}
                                      <div className="grid grid-cols-2 gap-2 pt-1">
                                        <input
                                          type="text"
                                          placeholder="Texto enlace (opc.)"
                                          value={block.data.linkText || ""}
                                          onChange={(e) => updateBlockData(idx, "linkText", e.target.value)}
                                          className="bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-[11px]"
                                        />
                                        <input
                                          type="text"
                                          placeholder="URL enlace (opc.)"
                                          value={block.data.linkUrl || ""}
                                          onChange={(e) => updateBlockData(idx, "linkUrl", e.target.value)}
                                          className="bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-[11px] text-blue-600"
                                        />
                                      </div>
                                      <label className="flex items-center gap-2 text-[11px] text-gray-500 pt-1 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={!!block.data.hideDivider}
                                          onChange={(e) => updateBlockData(idx, "hideDivider", e.target.checked)}
                                        />
                                        Ocultar línea separadora inferior
                                      </label>
                                    </div>
                                  )}

                                  {/* Cuatro imágenes con leyendas editables forman la crónica visual. */}
                                  {block.type === "photo_grid_4" && (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        placeholder="Eyebrow"
                                        value={block.data.eyebrow || ""}
                                        onChange={(e) => updateBlockData(idx, "eyebrow", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Título cuadrícula"
                                        value={block.data.title || ""}
                                        onChange={(e) => updateBlockData(idx, "title", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold"
                                      />
                                      {[1, 2, 3, 4].map((n) => (
                                        <div key={n} className="space-y-1 p-2 bg-gray-50/80 rounded border border-gray-100">
                                          <div className="flex gap-1.5 items-center">
                                            <label className="cursor-pointer bg-white border border-dashed border-gray-300 rounded px-2 py-1 text-[10px] font-bold uppercase text-gray-500 hover:border-brand flex items-center gap-1 shrink-0">
                                              {loadingUpload[`${idx}_img${n}`] ? (
                                                <Loader2 className="animate-spin" size={11} />
                                              ) : (
                                                <>
                                                  <UploadCloud size={11} /> Subir
                                                </>
                                              )}
                                              <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleFileUpload(e, idx, `img${n}`)}
                                              />
                                            </label>
                                            <input
                                              type="text"
                                              placeholder={`Foto ${n} URL`}
                                              value={block.data[`img${n}`] || ""}
                                              onChange={(e) => updateBlockData(idx, `img${n}`, e.target.value)}
                                              className="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-[10px] text-blue-600"
                                            />
                                            {block.data[`img${n}`] && (
                                              <img
                                                src={block.data[`img${n}`]}
                                                className="h-7 w-7 object-cover rounded border shrink-0"
                                                alt={`Foto ${n}`}
                                              />
                                            )}
                                          </div>
                                          <input
                                            type="text"
                                            placeholder={`Leyenda ${n}`}
                                            value={block.data[`cap${n}`] || ""}
                                            onChange={(e) => updateBlockData(idx, `cap${n}`, e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-[10px]"
                                          />
                                        </div>
                                      ))}
                                      <RichTextEditor
                                        label="Texto de cierre"
                                        value={block.data.text || ""}
                                        onChange={(e) => updateBlockData(idx, "text", e.target.value)}
                                        rows={3}
                                      />
                                      <label className="flex items-center gap-2 text-[11px] text-gray-500 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={!!block.data.hideDivider}
                                          onChange={(e) => updateBlockData(idx, "hideDivider", e.target.checked)}
                                        />
                                        Ocultar línea separadora inferior
                                      </label>
                                    </div>
                                  )}

                                  {/* El especial audiovisual configura una pieza principal y dos secundarias. */}
                                  {block.type === "video_showcase" && (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        placeholder="Eyebrow bloque videos"
                                        value={block.data.eyebrow || ""}
                                        onChange={(e) => updateBlockData(idx, "eyebrow", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Título bloque videos"
                                        value={block.data.title || ""}
                                        onChange={(e) => updateBlockData(idx, "title", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold"
                                      />
                                      <textarea
                                        placeholder="Introducción"
                                        value={block.data.intro || ""}
                                        onChange={(e) => updateBlockData(idx, "intro", e.target.value)}
                                        rows={2}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs resize-none"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Texto botón (ej. Ver en YouTube)"
                                        value={block.data.ctaLabel || ""}
                                        onChange={(e) => updateBlockData(idx, "ctaLabel", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-bold"
                                      />
                                      {[1, 2, 3].map((n) => (
                                        <div key={n} className="p-2 bg-gray-50 rounded-lg border border-gray-100 space-y-1.5">
                                          <p className="text-[10px] font-black text-brand uppercase">Video {n}</p>
                                          <input
                                            type="text"
                                            placeholder="Etiqueta / socio (eyebrow)"
                                            value={block.data[`v${n}Eyebrow`] || ""}
                                            onChange={(e) => updateBlockData(idx, `v${n}Eyebrow`, e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-[10px] font-bold uppercase"
                                          />
                                          <input
                                            type="text"
                                            placeholder="Título video"
                                            value={block.data[`v${n}Title`] || ""}
                                            onChange={(e) => updateBlockData(idx, `v${n}Title`, e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-xs font-bold"
                                          />
                                          <input
                                            type="text"
                                            placeholder="URL YouTube"
                                            value={block.data[`v${n}Url`] || ""}
                                            onChange={(e) => updateBlockData(idx, `v${n}Url`, e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-[10px] text-blue-600"
                                          />
                                          <div className="flex gap-1.5 items-center">
                                            <label className="cursor-pointer bg-white border border-dashed border-gray-300 rounded px-2 py-1 text-[10px] font-bold uppercase text-gray-500 hover:border-brand flex items-center gap-1 shrink-0">
                                              {loadingUpload[`${idx}_v${n}Thumb`] ? (
                                                <Loader2 className="animate-spin" size={11} />
                                              ) : (
                                                <>
                                                  <UploadCloud size={11} /> Subir
                                                </>
                                              )}
                                              <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleFileUpload(e, idx, `v${n}Thumb`)}
                                              />
                                            </label>
                                            <input
                                              type="text"
                                              placeholder="URL miniatura"
                                              value={block.data[`v${n}Thumb`] || ""}
                                              onChange={(e) => updateBlockData(idx, `v${n}Thumb`, e.target.value)}
                                              className="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-[10px] text-blue-600"
                                            />
                                          </div>
                                          <textarea
                                            placeholder="Descripción"
                                            value={block.data[`v${n}Desc`] || ""}
                                            onChange={(e) => updateBlockData(idx, `v${n}Desc`, e.target.value)}
                                            rows={2}
                                            className="w-full bg-white border border-gray-200 rounded px-2 py-1 text-[10px] resize-none"
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {/* El botón puede ser una llamada simple o un cierre editorial extendido. */}
                                  {block.type === "button" && (
                                    <div className="space-y-2">
                                      <div className="flex gap-2">
                                        <button
                                          onClick={() => updateBlockData(idx, "variant", "")}
                                          className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded border ${block.data.variant !== "closing" ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-500 border-gray-200"}`}
                                        >
                                          Solo botón
                                        </button>
                                        <button
                                          onClick={() => updateBlockData(idx, "variant", "closing")}
                                          className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded border ${block.data.variant === "closing" ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-500 border-gray-200"}`}
                                        >
                                          Cierre editorial
                                        </button>
                                      </div>
                                      {block.data.variant === "closing" && (
                                        <>
                                          <input
                                            type="text"
                                            placeholder="Eyebrow cierre"
                                            value={block.data.eyebrow || ""}
                                            onChange={(e) => updateBlockData(idx, "eyebrow", e.target.value)}
                                            className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-1.5 text-xs font-bold"
                                          />
                                          <input
                                            type="text"
                                            placeholder="Título cierre"
                                            value={block.data.title || ""}
                                            onChange={(e) => updateBlockData(idx, "title", e.target.value)}
                                            className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm font-bold"
                                          />
                                          <textarea
                                            placeholder="Mensaje de cierre"
                                            value={block.data.desc || ""}
                                            onChange={(e) => updateBlockData(idx, "desc", e.target.value)}
                                            rows={3}
                                            className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-1.5 text-xs resize-none"
                                          />
                                        </>
                                      )}
                                    </div>
                                  )}

                                  {/* El pie configura firma, redes, enlaces y créditos de la organización. */}
                                  {block.type === "footer" && (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        placeholder="Línea principal / iniciativa"
                                        value={block.data.address || ""}
                                        onChange={(e) =>
                                          updateBlockData(idx, "address", e.target.value)
                                        }
                                        className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-2 text-xs font-bold"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Línea secundaria / créditos"
                                        value={block.data.text || ""}
                                        onChange={(e) =>
                                          updateBlockData(idx, "text", e.target.value)
                                        }
                                        className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-2 text-xs"
                                      />
                                      {block.data.variant === "editorial" && (
                                        <div className="p-2 bg-gray-50 rounded-lg border border-gray-100 space-y-1.5">
                                          <p className="text-[10px] font-black text-brand uppercase">
                                            Redes y enlaces (dejar vacío para ocultar)
                                          </p>
                                          {[1, 2, 3, 4, 5].map((n) => (
                                            <div key={n} className="grid grid-cols-3 gap-1.5">
                                              <input
                                                type="text"
                                                placeholder={`Etiqueta ${n}`}
                                                value={block.data[`social${n}Label`] || ""}
                                                onChange={(e) =>
                                                  updateBlockData(idx, `social${n}Label`, e.target.value)
                                                }
                                                className="bg-white border border-gray-200 rounded px-2 py-1 text-[10px] font-bold"
                                              />
                                              <input
                                                type="text"
                                                placeholder={`URL ${n}`}
                                                value={block.data[`social${n}Url`] || ""}
                                                onChange={(e) =>
                                                  updateBlockData(idx, `social${n}Url`, e.target.value)
                                                }
                                                className="col-span-2 bg-white border border-gray-200 rounded px-2 py-1 text-[10px] text-blue-600"
                                              />
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                      <div className="flex gap-2">
                                        <input
                                          type="text"
                                          value={block.data.link1 || ""}
                                          onChange={(e) =>
                                            updateBlockData(idx, "link1", e.target.value)
                                          }
                                          className="flex-1 bg-gray-50 border border-gray-200 rounded px-3 py-1.5 text-xs"
                                          placeholder="Enlace extra (ej. Darse de baja)"
                                        />
                                        <input
                                          type="text"
                                          value={block.data.link1Url || ""}
                                          onChange={(e) =>
                                            updateBlockData(idx, "link1Url", e.target.value)
                                          }
                                          className="flex-1 bg-gray-50 border border-gray-200 rounded px-3 py-1.5 text-xs text-blue-600"
                                          placeholder="URL extra"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* Campos de llamada a la acción compartidos por bloques con enlace. */}
                                  {/* Botones Extra  */}
                                  {(block.type === "hero" ||
                                    block.type === "hero_bg" ||
                                    block.type === "video" ||
                                    block.type === "article" ||
                                    block.type === "button") && (
                                      <div className="flex gap-2 pt-2 border-t border-gray-100">
                                        <input
                                          type="text"
                                          placeholder={
                                            block.type === "button"
                                              ? "Texto Botón"
                                              : "Texto del Enlace"
                                          }
                                          value={
                                            block.data.btnText ||
                                            (block.type === "button" ? block.data.text : "")
                                          }
                                          onChange={(e) =>
                                            updateBlockData(
                                              idx,
                                              block.type === "button" ? "text" : "btnText",
                                              e.target.value
                                            )
                                          }
                                          className="flex-1 bg-white border border-gray-200 rounded px-3 py-2 text-sm"
                                        />
                                        <input
                                          type="text"
                                          placeholder={block.type === "video" ? "Link YouTube/Vimeo" : "https://..."}
                                          value={
                                            block.data.btnUrl ||
                                            block.data.url ||
                                            block.data.link ||
                                            ""
                                          }
                                          onChange={(e) =>
                                            updateBlockData(
                                              idx,
                                              block.type === "button"
                                                ? "url"
                                                : block.type === "article"
                                                  ? "link"
                                                  : block.type === "video"
                                                    ? "url"
                                                    : "btnUrl",
                                              e.target.value
                                            )
                                          }
                                          className="flex-[2] bg-white border border-gray-200 rounded px-3 py-2 text-sm text-blue-600"
                                        />
                                      </div>
                                    )}           </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </div>

          {/* BOTÓN FLOTANTE AÑADIR */}
          <div className="absolute bottom-0 left-0 w-full p-4 bg-white/90 backdrop-blur border-t border-gray-200">
            <button
              onClick={() => setShowBlockMenu(!showBlockMenu)}
              className="w-full bg-gray-900 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-black transition-all shadow-lg"
            >
              {showBlockMenu ? <X size={16} /> : <Plus size={16} />}{" "}
              {showBlockMenu ? "Cancelar" : "Añadir Sección"}
            </button>
          </div>

          {/* MENÚ DE BLOQUES */}
          {showBlockMenu && (
            <div className="absolute bottom-20 left-4 right-4 bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 animate-in slide-in-from-bottom-4 z-20">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 text-center">
                Elige un bloque
              </p>
              <div className="grid grid-cols-2 gap-2">
                {BLOCK_TYPES.filter(
                  (t) => t.id !== "header" && t.id !== "footer"
                ).map((type) => (
                  <button
                    key={type.id}
                    onClick={() => addBlock(type.id)}
                    className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-100 hover:border-brand hover:bg-brand/5 transition-all group text-center"
                  >
                    <type.icon
                      size={20}
                      className="text-gray-400 group-hover:text-brand mb-2"
                    />
                    <span className="text-[10px] font-bold text-gray-700 group-hover:text-brand uppercase">
                      {type.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Preview del HTML generado; el ancho cambia para simular escritorio o móvil. */}
        <main className="flex-1 bg-gray-200/80 flex justify-center items-start pt-10 overflow-y-auto custom-scrollbar relative">
          <div
            className={`transition-all duration-500 bg-white shadow-2xl overflow-hidden mb-20 ${previewMode === "mobile"
              ? "w-[375px] min-h-[667px] rounded-[30px] border-[8px] border-gray-800"
              : "w-[650px] min-h-[800px] rounded-lg"
              }`}
          >
            <iframe
              title="Preview"
              srcDoc={generateFullHTML()}
              className="w-full h-full min-h-[800px] border-none"
              sandbox="allow-same-origin"
            />
          </div>
        </main>
      </div>
    </div>
  );
}
