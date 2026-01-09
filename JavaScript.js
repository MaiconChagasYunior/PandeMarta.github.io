let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
let total = 0;

/* =========================
   UTILIDADES
========================= */

function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

function calcularTotal() {
  total = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  document.getElementById("total").textContent = total;
}

/* =========================
   CARRITO
========================= */

function agregarProducto(nombre, precio) {
  const producto = carrito.find(p => p.nombre === nombre);

  if (producto) {
    producto.cantidad++;
  } else {
    carrito.push({ nombre, precio, cantidad: 1 });
  }

  guardarCarrito();
  actualizarCarrito();
  mostrarToast(`${nombre} agregado al carrito ✅`);

  /* Scroll suave al carrito */
  setTimeout(() => {
    irAlCarrito();
  }, 300);
}


function actualizarCarrito() {
  const lista = document.getElementById("carrito");
  lista.innerHTML = "";

  carrito.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${item.nombre} ($${item.precio})
      <div class="cantidad">
        <button onclick="cambiarCantidad(${index}, -1)">➖</button>
        <span>${item.cantidad}</span>
        <button onclick="cambiarCantidad(${index}, 1)">➕</button>
        <button onclick="eliminarProducto(${index})">❌</button>
      </div>
    `;
    lista.appendChild(li);
  });

  calcularTotal();
  actualizarContador();
}

function cambiarCantidad(index, cambio) {
  carrito[index].cantidad += cambio;
  if (carrito[index].cantidad <= 0) carrito.splice(index, 1);
  guardarCarrito();
  actualizarCarrito();
}

function eliminarProducto(index) {
  carrito.splice(index, 1);
  guardarCarrito();
  actualizarCarrito();
}

function vaciarCarrito() {
  if (carrito.length === 0) {
    alert("🛒 El carrito ya está vacío");
    return;
  }

  const confirmar = confirm("⚠️ ¿Seguro que querés vaciar el carrito?");
  if (!confirmar) return;

  carrito = [];
  guardarCarrito();
  actualizarCarrito();
  mostrarToast("🗑️ Carrito vaciado");
}

/* =========================
   CONTADOR + CARRITO FLOTANTE
========================= */

function actualizarContador() {
  const contador = document.getElementById("contadorCarrito");
  const badge = document.getElementById("badgeCarrito");

  const totalItems = carrito.reduce((acc, p) => acc + p.cantidad, 0);

  if (contador) contador.textContent = totalItems;

  if (badge) {
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? "block" : "none";
  }
}

function irAlCarrito() {
  document.getElementById("carritoSeccion").scrollIntoView({
    behavior: "smooth"
  });
}

/* =========================
   MODALES
========================= */

function abrirModalBudin() {
  document.getElementById("modalBudin").style.display = "flex";
}
function cerrarModal() {
  document.getElementById("modalBudin").style.display = "none";
}
function elegirSabor(sabor) {
  cerrarModal();
  agregarProducto(`Budín – ${sabor}`, 9000);
}

function abrirModalPan() {
  document.getElementById("modalPan").style.display = "flex";
}
function cerrarModalPan() {
  document.getElementById("modalPan").style.display = "none";
}
function elegirTipoPan(tipo) {
  cerrarModalPan();
  agregarProducto(`Pan – ${tipo}`, 4000);
}

function abrirModalAlfajor() {
  document.getElementById("modalAlfajor").style.display = "flex";
}
function cerrarModalAlfajor() {
  document.getElementById("modalAlfajor").style.display = "none";
}
function elegirAlfajor(cantidad, precioTotal) {
  cerrarModalAlfajor();
  agregarProducto(`Alfajores de maicena x${cantidad}`, precioTotal);
}

/* =========================
   TOAST
========================= */

function mostrarToast(texto) {
  const toast = document.getElementById("toast");
  toast.textContent = texto;
  toast.classList.add("mostrar");

  setTimeout(() => {
    toast.classList.remove("mostrar");
  }, 2000);
}

/* =========================
   RESUMEN PEDIDO
========================= */

let mensajeFinal = "";

function mostrarResumenPedido(mensaje) {
  const lista = document.getElementById("resumenLista");
  const totalSpan = document.getElementById("resumenTotal");

  lista.innerHTML = "";

  carrito.forEach(p => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${p.nombre} x${p.cantidad}</span>
      <span>$${p.precio * p.cantidad}</span>
    `;
    lista.appendChild(li);
  });

  totalSpan.textContent = `$${total}`;
  mensajeFinal = mensaje;

  document.getElementById("modalResumen").style.display = "flex";
}

function cerrarResumen() {
  document.getElementById("modalResumen").style.display = "none";
}

function confirmarPedido() {
  window.open(`https://wa.me/5491141902958?text=${encodeURIComponent(mensajeFinal)}`);
  cerrarResumen();
}

/* =========================
   DOM READY
========================= */

document.addEventListener("DOMContentLoaded", () => {
  const botonModo = document.getElementById("modoOscuro");

  botonModo.addEventListener("click", () => {
    document.body.classList.toggle("oscuro");
    botonModo.textContent = document.body.classList.contains("oscuro")
      ? "☀️ Modo claro"
      : "🌙 Modo oscuro";
  });

  /* 👉 CARGAR DATOS DEL CLIENTE */
  const datosCliente = JSON.parse(localStorage.getItem("cliente"));
  if (datosCliente) {
    const form = document.getElementById("pedidoForm");
    form[0].value = datosCliente.nombre || "";
    form[1].value = datosCliente.direccion || "";
    form[2].value = datosCliente.telefono || "";
  }

  document.getElementById("pedidoForm").addEventListener("submit", function(e) {
    e.preventDefault();

    if (carrito.length === 0) {
      alert("El carrito está vacío");
      return;
    }

    const nombre = this[0].value;
    const direccion = this[1].value;
    const telefono = this[2].value;
    const fecha = this[3].value;

    /* 👉 GUARDAR DATOS DEL CLIENTE */
    localStorage.setItem("cliente", JSON.stringify({
      nombre,
      direccion,
      telefono
    }));

    let pedido = "";
    carrito.forEach(p => pedido += `- ${p.nombre} x${p.cantidad}\n`);

    const mensaje =
`Hola, soy ${nombre}
Dirección: ${direccion}
Teléfono: ${telefono}
Fecha: ${fecha}

Pedido:
${pedido}
Total: $${total}`;

    mostrarResumenPedido(mensaje);
  });

  actualizarCarrito();
});
