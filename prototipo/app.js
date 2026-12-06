const TARIFA_POR_KG = 1200;

//const DATOS_BASE_RECOLECTORES = [
 // {
   // id: "rec-1",
   // nombre: "Carlos Mario Pérez",
  //  cedula: "1098452310",
  ///  lote: "Lote 1 - San Isidro",
  ///  peso: 320,
  //  consumo: 45000,
   // estado: "Activo",
 // },
//  {
   // id: "rec-2",
  //  nombre: "Ana María Gómez",
    //cedula: "1032456789",
   // lote: "Lote 2 - La Esperanza",
   // peso: 480,
   // consumo: 12000,
   // estado: "Activo",
  //},
 // {
   // id: "rec-3",
  //  nombre: "José Luis Rincón",
   // cedula: "79542310",
   // lote: "Lote 3 - El Progreso",
   // peso: 290,
   // consumo: 30000,
   // estado: "Activo",
 // },
//];

//const DATOS_BASE_LOTES = [
//  {
  //  id: "lot-1",
   // nombre: "Lote 1 - San Isidro",
   // variedad: "Café Castillo",
   // hectareas: 3.5,
   //// estado: "En Cosecha",
//  },
//  {
  //  id: "lot-2",
  //  nombre: "Lote 2 - La Esperanza",
 //   variedad: "Café Caturra",
  //  hectareas: 2.8,
   // estado: "En Cosecha",
 // },
  //{
  ////  id: "lot-3",
   // nombre: "Lote 3 - El Progreso",
   // variedad: "Café Borbón",
  //  hectareas: 4.2,
   // estado: "Maduración",
 // },
//];

let listaRecolectores = cargarArrayLocal("recolectores_db", DATOS_BASE_RECOLECTORES);
let listaLotes = cargarArrayLocal("lotes_db", DATOS_BASE_LOTES);
let listaMovimientos = cargarArrayLocal("movimientos_db", []);

function cargarArrayLocal(clave, respaldo) {
  try {
    const raw = localStorage.getItem(clave);
    if (!raw) return structuredClone(respaldo);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : structuredClone(respaldo);
  } catch (error) {
    console.warn(`Error leyendo ${clave} en localStorage:`, error);
    return structuredClone(respaldo);
  }
}

function escaparHTML(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function generarIdUnico(prefijo = "id") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefijo}-${crypto.randomUUID()}`;
  }
  return `${prefijo}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function fechaActual() {
  return new Date().toLocaleDateString("es-CO");
}

window.onload = function () {
  actualizarTodaLaVista();
};

function actualizarTodaLaVista() {
  sincronizarSelectorLotesModal();
  renderizarRecolectores();
  actualizarSelectoresRecolectores();
  renderizarMovimientos();
  renderizarLiquidaciones();
  renderizarLotes();
  actualizarEstadisticasDashboard();
  generarReportesAnaliticos();
  renderizarGraficaProduccion();
  guardarEnMemoriaLocal();
}

function guardarEnMemoriaLocal() {
  try {
    localStorage.setItem("recolectores_db", JSON.stringify(listaRecolectores));
    localStorage.setItem("lotes_db", JSON.stringify(listaLotes));
    localStorage.setItem("movimientos_db", JSON.stringify(listaMovimientos));
  } catch (error) {
    console.warn("No se pudo guardar en localStorage:", error);
  }
}

function cambiarPestana(nombrePestana) {
  document.querySelectorAll(".tab-content").forEach((el) => {
    el.classList.remove("active");
    el.style.display = "none";
  });

  const pestanaActiva = document.getElementById("tab-" + nombrePestana);
  if (pestanaActiva) {
    pestanaActiva.style.display = "block";
    pestanaActiva.classList.add("active");
  }

  const botonesMenu = [
    "dashboard",
    "collectors",
    "weighing",
    "liquidation",
    "lots",
    "reports",
  ];
  botonesMenu.forEach((nombre) => {
    const btn = document.getElementById("nav-" + nombre);
    if (btn) {
      btn.classList.toggle("active", nombre === nombrePestana);
    }
  });

  const titulosSeccion = {
    dashboard: {
      titulo: "Módulo 1: Panel Principal",
      subtitulo: "Resumen general de cosecha cafetera y control productivo.",
    },
    collectors: {
      titulo: "Módulo 2: Gestión de Recolectores",
      subtitulo: "Administración, bajas y control de personal de campo.",
    },
    weighing: {
      titulo: "Módulo 3: Pesajes y Consumos",
      subtitulo: "Registro diario de kilogramos y deducciones por tienda.",
    },
    liquidation: {
      titulo: "Módulo 4: Liquidación Sabatina",
      subtitulo: "Consolidado, autorización de pagos netos y cierre de ciclo.",
    },
    lots: {
      titulo: "Módulo 5: Gestión de Lotes Agrícolas",
      subtitulo: "Control de hectáreas, variedades y producción.",
    },
    reports: {
      titulo: "Módulo 6: Reportes y Consultas",
      subtitulo: "Centro de analítica, gráficas, respaldo JSON y exportación PDF.",
    },
  };

  if (titulosSeccion[nombrePestana]) {
    document.getElementById("titulo-seccion").innerText =
      titulosSeccion[nombrePestana].titulo;
    document.getElementById("subtitulo-seccion").innerText =
      titulosSeccion[nombrePestana].subtitulo;
  }
}

function actualizarEstadisticasDashboard() {
  const totalActivos = listaRecolectores.filter((r) => r.estado === "Activo").length;
  document.getElementById("stat-collectors").innerText = totalActivos;

  const pesoTotal = listaRecolectores.reduce(
    (acc, r) => acc + (Number(r.peso) || 0),
    0
  );
  document.getElementById("stat-weight").innerText =
    pesoTotal.toLocaleString("es-CO") + " kg";

  const deduccionesTotales = listaRecolectores.reduce(
    (acc, r) => acc + (Number(r.consumo) || 0),
    0
  );
  document.getElementById("stat-deductions").innerText =
    "$ " + deduccionesTotales.toLocaleString("es-CO");

  const lotesProduccion = listaLotes.filter(
    (l) => l.estado === "En Cosecha"
  ).length;
  document.getElementById("stat-lots").innerText = lotesProduccion;
}

function renderizarRecolectores() {
  const tabla = document.getElementById("tabla-recolectores");
  if (!tabla) return;

  if (!listaRecolectores.length) {
    tabla.innerHTML = `<tr><td colspan="6" class="td_text" style="text-align:center;">No hay recolectores registrados.</td></tr>`;
    return;
  }

  tabla.innerHTML = listaRecolectores
    .map((rec) => {
      const esActivo = rec.estado === "Activo";
      const claseBadge = esActivo ? "badge_active" : "badge_inactive";

      return `
        <tr>
          <td class="td_bold">${escaparHTML(rec.nombre)}</td>
          <td class="td_mono">${escaparHTML(rec.cedula)}</td>
          <td class="td_text">${escaparHTML(rec.lote)}</td>
          <td class="td_bold">${Number(rec.peso) || 0} kg</td>
          <td><span class="${claseBadge}">${escaparHTML(rec.estado)}</span></td>
          <td style="text-align: right; white-space: nowrap;">
            ${
              esActivo
                ? `<button onclick="darDeBajaRecolector('${rec.id}')" class="btn_warning" style="margin-right: 0.5rem;">Dar de baja</button>`
                : `<button onclick="reactivarRecolector('${rec.id}')" class="btn_warning" style="margin-right: 0.5rem;">Reactivar</button>`
            }
            <button onclick="eliminarRecolector('${rec.id}')" class="btn_danger">Eliminar</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function sincronizarSelectorLotesModal() {
  const select = document.getElementById("select-modal-lote");
  if (!select) return;

  const valorPrevio = select.value;
  const opciones = listaLotes.length
    ? listaLotes
    : [{ nombre: "Lote 1 - San Isidro", variedad: "Café Castillo" }];

  select.innerHTML = opciones
    .map(
      (l) =>
        `<option value="${escaparHTML(l.nombre)}">${escaparHTML(l.nombre)} (${escaparHTML(l.variedad)})</option>`
    )
    .join("");

  if (valorPrevio && opciones.some((o) => o.nombre === valorPrevio)) {
    select.value = valorPrevio;
  }
}

function abrirModalRecolector() {
  sincronizarSelectorLotesModal();
  document.getElementById("modal-recolector").classList.remove("hidden");
  document.getElementById("input-nombre-recolector").focus();
}

function cerrarModalRecolector() {
  document.getElementById("modal-recolector").classList.add("hidden");
}

function guardarRecolector(evento) {
  evento.preventDefault();
  const nombre = document.getElementById("input-nombre-recolector").value.trim();
  const cedula = document.getElementById("input-cedula-recolector").value.trim();
  const lote = document.getElementById("select-modal-lote").value.trim();

  if (!nombre || !cedula || !lote) {
    mostrarToast("Error", "Complete todos los campos del recolector.", "error");
    return;
  }

  listaRecolectores.unshift({
    id: generarIdUnico("rec"),
    nombre,
    cedula,
    lote,
    peso: 0,
    consumo: 0,
    estado: "Activo",
  });

  evento.target.reset();
  cerrarModalRecolector();
  actualizarTodaLaVista();
  mostrarToast("Éxito", `Recolector ${nombre} registrado correctamente.`);
}

function darDeBajaRecolector(id) {
  const recolector = listaRecolectores.find((r) => String(r.id) === String(id));
  if (recolector) {
    recolector.estado = "Dado de Baja";
    actualizarTodaLaVista();
    mostrarToast("Estado Actualizado", `${recolector.nombre} ha sido dado de baja.`);
  }
}

function reactivarRecolector(id) {
  const recolector = listaRecolectores.find((r) => String(r.id) === String(id));
  if (recolector) {
    recolector.estado = "Activo";
    actualizarTodaLaVista();
    mostrarToast("Estado Actualizado", `${recolector.nombre} está nuevamente Activo.`);
  }
}

function eliminarRecolector(id) {
  listaRecolectores = listaRecolectores.filter((r) => String(r.id) !== String(id));
  actualizarTodaLaVista();
  mostrarToast("Eliminado", "El registro del recolector fue borrado.");
}

function actualizarSelectoresRecolectores() {
  const selectPesaje = document.getElementById("select-pesaje-recolector");
  const selectConsumo = document.getElementById("select-consumo-recolector");
  const activos = listaRecolectores.filter((r) => r.estado === "Activo");

  const opcionesHTML = activos.length
    ? activos
        .map(
          (r) =>
            `<option value="${escaparHTML(r.id)}">${escaparHTML(r.nombre)} (${escaparHTML(r.cedula)})</option>`
        )
        .join("")
    : `<option value="">No hay recolectores activos</option>`;

  if (selectPesaje) selectPesaje.innerHTML = opcionesHTML;
  if (selectConsumo) selectConsumo.innerHTML = opcionesHTML;
}

function registrarPesaje(evento) {
  evento.preventDefault();
  const idRecolector = document.getElementById("select-pesaje-recolector").value;
  const kilos = parseFloat(document.getElementById("input-pesaje-kg").value);
  const recolector = listaRecolectores.find(
    (r) => String(r.id) === String(idRecolector) && r.estado === "Activo"
  );

  if (!recolector || Number.isNaN(kilos) || kilos <= 0) {
    mostrarToast("Error", "Seleccione un recolector activo y un pesaje mayor a 0 kg.", "error");
    return;
  }

  recolector.peso = Number(((Number(recolector.peso) || 0) + kilos).toFixed(2));
  listaMovimientos.unshift({
    id: generarIdUnico("mov"),
    fecha: fechaActual(),
    recolector: recolector.nombre,
    lote: recolector.lote,
    tipo: "Pesaje Diario",
    valor: `+ ${kilos} kg`,
  });

  evento.target.reset();
  actualizarTodaLaVista();
  mostrarToast("Pesaje Guardado", `Se sumaron ${kilos} kg a ${recolector.nombre}.`);
}

function registrarConsumo(evento) {
  evento.preventDefault();
  const idRecolector = document.getElementById("select-consumo-recolector").value;
  const valor = parseFloat(document.getElementById("input-consumo-valor").value);
  const recolector = listaRecolectores.find(
    (r) => String(r.id) === String(idRecolector) && r.estado === "Activo"
  );

  if (!recolector || Number.isNaN(valor) || valor <= 0) {
    mostrarToast("Error", "Seleccione un recolector activo y un valor válido.", "error");
    return;
  }

  recolector.consumo = (Number(recolector.consumo) || 0) + valor;
  listaMovimientos.unshift({
    id: generarIdUnico("mov"),
    fecha: fechaActual(),
    recolector: recolector.nombre,
    lote: recolector.lote,
    tipo: "Consumo Tienda",
    valor: `- $ ${valor.toLocaleString("es-CO")}`,
  });

  evento.target.reset();
  actualizarTodaLaVista();
  mostrarToast(
    "Consumo Registrado",
    `Descuento de $ ${valor.toLocaleString("es-CO")} aplicado.`
  );
}

function renderizarMovimientos() {
  const tabla = document.getElementById("tabla-movimientos");
  if (!tabla) return;

  if (!listaMovimientos.length) {
    tabla.innerHTML = `<tr><td colspan="5" class="td_text" style="text-align:center;">Sin movimientos registrados aún.</td></tr>`;
    return;
  }

  tabla.innerHTML = listaMovimientos
    .slice(0, 12)
    .map(
      (m) => `
      <tr>
        <td class="td_mono">${escaparHTML(m.fecha || fechaActual())}</td>
        <td class="td_bold">${escaparHTML(m.recolector)}</td>
        <td class="td_text">${escaparHTML(m.lote || "General")}</td>
        <td class="td_text">${escaparHTML(m.tipo)}</td>
        <td class="td_bold" style="text-align: right;">${escaparHTML(m.valor)}</td>
      </tr>
    `
    )
    .join("");
}

function renderizarLiquidaciones() {
  const tabla = document.getElementById("tabla-liquidaciones");
  if (!tabla) return;

  if (!listaRecolectores.length) {
    tabla.innerHTML = `<tr><td colspan="6" class="td_text" style="text-align:center;">No hay recolectores para liquidar.</td></tr>`;
    return;
  }

  tabla.innerHTML = listaRecolectores
    .map((rec) => {
      const peso = Number(rec.peso) || 0;
      const consumo = Number(rec.consumo) || 0;
      const bruto = peso * TARIFA_POR_KG;
      const neto = Math.max(0, bruto - consumo);
      const tieneSaldo = peso > 0 || consumo > 0;
      const claseBadge = tieneSaldo ? "badge_pending" : "badge_active";
      const textoEstado = tieneSaldo ? "Pendiente" : "Liquidado";

      return `
        <tr>
          <td class="td_bold">${escaparHTML(rec.nombre)}</td>
          <td style="color: #334155;">${peso} kg <span style="font-size: 0.75rem; color: #94a3b8;">($ ${bruto.toLocaleString("es-CO")})</span></td>
          <td style="color: #dc2626; font-weight: 500;">- $ ${consumo.toLocaleString("es-CO")}</td>
          <td style="font-weight: 700; color: #15803d;">$ ${neto.toLocaleString("es-CO")}</td>
          <td><span class="${claseBadge}">${textoEstado}</span></td>
          <td style="text-align: right;">
            <button
              onclick="autorizarPago('${rec.id}')"
              class="btn_primary"
              ${!tieneSaldo ? "disabled" : ""}
            >
              Autorizar Pago
            </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function autorizarPago(idRecolector) {
  const rec = listaRecolectores.find((r) => String(r.id) === String(idRecolector));
  if (!rec) return;

  const peso = Number(rec.peso) || 0;
  const consumo = Number(rec.consumo) || 0;
  const bruto = peso * TARIFA_POR_KG;
  const neto = Math.max(0, bruto - consumo);

  if (peso <= 0 && consumo <= 0) {
    mostrarToast("Aviso", `${rec.nombre} no tiene saldos pendientes por liquidar.`, "error");
    return;
  }

  listaMovimientos.unshift({
    id: generarIdUnico("mov"),
    fecha: fechaActual(),
    recolector: rec.nombre,
    lote: rec.lote,
    tipo: "Liquidación Pagada",
    valor: `$ ${neto.toLocaleString("es-CO")}`,
  });

  rec.peso = 0;
  rec.consumo = 0;

  actualizarTodaLaVista();
  mostrarToast(
    "Pago Autorizado",
    `Liquidado $ ${neto.toLocaleString("es-CO")} a ${rec.nombre}. Ciclo reiniciado.`
  );
}

function renderizarLotes() {
  const contenedor = document.getElementById("contenedor-tarjetas-lotes");
  if (!contenedor) return;

  if (!listaLotes.length) {
    contenedor.innerHTML = `<div class="card_box"><p class="section_desc">No hay lotes agrícolas registrados.</p></div>`;
    return;
  }

  contenedor.innerHTML = listaLotes
    .map((lote) => {
      const enCosecha = lote.estado === "En Cosecha";
      return `
        <div class="card_box" style="display: flex; flex-direction: column; gap: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <h4 style="font-weight: 700; color: #0f172a; font-size: 1rem; margin: 0;">${escaparHTML(lote.nombre)}</h4>
            <span class="${enCosecha ? "badge_active" : "badge_pending"}">${escaparHTML(lote.estado)}</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 0.25rem;">
            <p style="font-size: 0.75rem; color: #64748b; margin: 0;">Variedad: <span style="font-weight: 500; color: #334155;">${escaparHTML(lote.variedad)}</span></p>
            <p style="font-size: 0.75rem; color: #64748b; margin: 0;">Extensión: <span style="font-weight: 500; color: #334155;">${Number(lote.hectareas) || 0} Hectáreas</span></p>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; padding-top: 0.75rem; border-top: 1px solid #f1f5f9;">
            <button onclick="cambiarEstadoLote('${lote.id}')" class="btn_warning">Cambiar Estado</button>
            <button onclick="eliminarLote('${lote.id}')" class="btn_danger">Eliminar Lote</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function abrirModalLote() {
  document.getElementById("modal-lote").classList.remove("hidden");
  document.getElementById("input-nombre-lote").focus();
}

function cerrarModalLote() {
  document.getElementById("modal-lote").classList.add("hidden");
}

function guardarLote(evento) {
  evento.preventDefault();
  const nombre = document.getElementById("input-nombre-lote").value.trim();
  const variedad = document.getElementById("input-variedad-lote").value.trim();
  const hectareas = parseFloat(document.getElementById("input-hectareas-lote").value);

  if (!nombre || !variedad || Number.isNaN(hectareas) || hectareas <= 0) {
    mostrarToast("Error", "Complete todos los campos del lote con valores válidos.", "error");
    return;
  }

  listaLotes.push({
    id: generarIdUnico("lot"),
    nombre,
    variedad,
    hectareas,
    estado: "En Cosecha",
  });

  evento.target.reset();
  cerrarModalLote();
  actualizarTodaLaVista();
  mostrarToast("Lote Creado", `El lote ${nombre} fue registrado con éxito.`);
}

function cambiarEstadoLote(id) {
  const lote = listaLotes.find((l) => String(l.id) === String(id));
  if (lote) {
    lote.estado = lote.estado === "En Cosecha" ? "Maduración" : "En Cosecha";
    actualizarTodaLaVista();
    mostrarToast("Estado Actualizado", `El lote ${lote.nombre} ahora está en: ${lote.estado}.`);
  }
}

function eliminarLote(id) {
  listaLotes = listaLotes.filter((l) => String(l.id) !== String(id));
  actualizarTodaLaVista();
  mostrarToast("Lote Eliminado", "El lote agrícola fue borrado del sistema.");
}

function generarReportesAnaliticos() {
  const activos = listaRecolectores.filter((r) => r.estado === "Activo").length;
  const totalKg = listaRecolectores.reduce(
    (acc, r) => acc + (Number(r.peso) || 0),
    0
  );
  const promedio = activos > 0 ? Math.round(totalKg / activos) : 0;
  const totalConsumos = listaRecolectores.reduce(
    (acc, r) => acc + (Number(r.consumo) || 0),
    0
  );

  document.getElementById("reporte-promedio").innerText = promedio + " kg";
  document.getElementById("reporte-consumos").innerText =
    "$ " + totalConsumos.toLocaleString("es-CO");
}

function renderizarGraficaProduccion() {
  const contenedor = document.getElementById("contenedor-grafica");
  if (!contenedor) return;

  const totalesPorLote = {};
  listaLotes.forEach((l) => {
    totalesPorLote[l.nombre] = 0;
  });
  listaRecolectores.forEach((r) => {
    const peso = Number(r.peso) || 0;
    totalesPorLote[r.lote] = (totalesPorLote[r.lote] || 0) + peso;
  });

  const maxKilos = Math.max(...Object.values(totalesPorLote), 100);

  contenedor.innerHTML = Object.entries(totalesPorLote)
    .map(([nombreLote, kilos]) => {
      const porcentaje = Math.round((kilos / maxKilos) * 100);
      return `
        <div>
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; font-weight: 600; color: #334155; margin-bottom: 0.25rem;">
            <span>${escaparHTML(nombreLote)}</span>
            <span style="color: #16a34a; font-weight: 700;">${kilos} kg</span>
          </div>
          <div style="width: 100%; background: #e2e8f0; height: 0.75rem; border-radius: 9999px; overflow: hidden; box-shadow: inset 0 1px 3px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(90deg, #16a34a, #00ff66); height: 100%; border-radius: 9999px; width: ${porcentaje}%; transition: width 0.5s ease; box-shadow: 0 0 10px rgba(0,255,102,0.6);"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function exportarDatosJSON() {
  const payload = {
    exportadoEn: new Date().toISOString(),
    finca: "Finca El Porvenir - Socorro, Santander",
    tarifaPorKg: TARIFA_POR_KG,
    recolectores: listaRecolectores,
    lotes: listaLotes,
    movimientos: listaMovimientos,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `finca_el_porvenir_respaldo_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);

  mostrarToast("Respaldo Exportado", "Se descargó el archivo JSON con los datos actuales.");
}

function restablecerDatosDemo() {
  listaRecolectores = structuredClone(DATOS_BASE_RECOLECTORES);
  listaLotes = structuredClone(DATOS_BASE_LOTES);
  listaMovimientos = [];
  guardarEnMemoriaLocal();
  actualizarTodaLaVista();
  mostrarToast("Datos Restaurados", "Se cargaron nuevamente los datos iniciales de prueba.");
}

function exportarReportePDF() {
  window.print();
}

function mostrarToast(titulo, mensaje, tipo = "success") {
  const toast = document.getElementById("toast");
  const icon = document.getElementById("toast-icon");
  if (!toast) return;

  document.getElementById("toast-title").innerText = titulo;
  document.getElementById("toast-msg").innerText = mensaje;

  if (tipo === "error") {
    icon.className = "fa-solid fa-circle-exclamation toast_icon";
    icon.style.color = "#ff0055";
    toast.style.borderColor = "#ff0055";
    toast.style.boxShadow = "0 0 20px rgba(255, 0, 85, 0.4)";
  } else {
    icon.className = "fa-solid fa-circle-check toast_icon";
    icon.style.color = "#00ff66";
    toast.style.borderColor = "#00f0ff";
    toast.style.boxShadow = "0 0 20px rgba(0, 240, 255, 0.4)";
  }

  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3500);
}