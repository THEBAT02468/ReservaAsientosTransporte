// Mostrar alerta de bienvenida al cargar la página
window.addEventListener('load', async function () {
    alert('Bienvenido al Sistema de Transporte de la Ciudad Sorpresa');

    // Cargar rutas y ESPERAR antes de llenar el select
    await cargarRutas();

    // Ahora sí poblar el select
    cargarSelectRutas();

    // Cargar vehículos
    cargarEstadoVehiculos();
});

// Variables globales
let rutas = [];
let precios = {};

// Cargar rutas desde la API
async function cargarRutas() {
    try {
        const response = await fetch('/rutas');
        rutas = await response.json();
        mostrarRutas(rutas);
    } catch (error) {
        console.error('Error cargando rutas:', error);
    }
}

// Mostrar rutas en el grid
function mostrarRutas(rutas) {
    const container = document.getElementById('rutas-container');

    if (rutas.length === 0) {
        container.innerHTML = `
            <div class="no-rutas" 
                style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #666;">
                <i class="fas fa-route" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>No se encontraron rutas con los filtros seleccionados</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    rutas.forEach(ruta => {
        const rutaCard = document.createElement('div');
        rutaCard.className = 'ruta-card';

        rutaCard.innerHTML = `
            <div class="ruta-header">
                <div class="ruta-title">Ruta ${ruta.id}: ${ruta.origen} → ${ruta.destino}</div>
                <div class="ruta-precio">$${ruta.precio.toLocaleString()}</div>
            </div>
            <div class="ruta-content">
                <div class="ruta-info">
                    <p><i class="fas fa-clock"></i> <strong>Horario:</strong> ${ruta.horario}</p>
                    <p><i class="fas fa-hourglass-half"></i> <strong>Duración:</strong> ${ruta.duracion}</p>
                    <p><i class="fas fa-chair"></i> <strong>Asientos disponibles:</strong> ${ruta.asientos_disponibles}</p>
                </div>
                <p class="ruta-descripcion">${ruta.descripcion}</p>
                <button class="btn btn-success" onclick="seleccionarRuta(${ruta.id})">
                    <i class="fas fa-ticket-alt"></i> Seleccionar Ruta ${ruta.id}
                </button>
            </div>
        `;

        container.appendChild(rutaCard);
    });
}

// Filtro de rutas
function filtrarRutas() {
    const origen = document.getElementById('filtro-origen').value;
    const destino = document.getElementById('filtro-destino').value;
    const horario = document.getElementById('filtro-horario').value;

    let rutasFiltradas = rutas;

    if (origen) rutasFiltradas = rutasFiltradas.filter(r => r.origen === origen);
    if (destino) rutasFiltradas = rutasFiltradas.filter(r => r.destino === destino);
    if (horario) rutasFiltradas = rutasFiltradas.filter(r => r.horario === horario);

    mostrarRutas(rutasFiltradas);
}

// Cargar estado de vehículos (simulado)
async function cargarEstadoVehiculos() {
    const container = document.getElementById('vehiculos-container');

    container.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Cargando estado de vehículos...</p>
        </div>
    `;

    setTimeout(() => {
        const vehiculos = [
            { id: 'BUS-001', ruta: 'Bogotá - Medellín', estado: 'disponible', asientos: 8, conductor: 'Carlos Rodríguez' },
            { id: 'BUS-002', ruta: 'Cali - Pasto', estado: 'ocupado', asientos: 2, conductor: 'María González' },
            { id: 'BUS-003', ruta: 'Popayán - Ipiales', estado: 'disponible', asientos: 10, conductor: 'Juan Pérez' },
            { id: 'BUS-004', ruta: 'Armenia - Pereira', estado: 'mantenimiento', asientos: 0, conductor: 'Ana López' }
        ];

        mostrarVehiculos(vehiculos);
    }, 1000);
}

// Mostrar vehículos
function mostrarVehiculos(vehiculos) {
    const container = document.getElementById('vehiculos-container');
    container.innerHTML = '';

    vehiculos.forEach(vehiculo => {
        const card = document.createElement('div');
        card.className = `vehiculo-card ${vehiculo.estado}`;

        let estadoText = '';
        let estadoClass = vehiculo.estado;

        if (vehiculo.estado === 'disponible') estadoText = 'Disponible';
        if (vehiculo.estado === 'ocupado') estadoText = 'En ruta';
        if (vehiculo.estado === 'mantenimiento') estadoText = 'En mantenimiento';

        card.innerHTML = `
            <div class="vehiculo-info">
                <h4>${vehiculo.id} - ${vehiculo.ruta}</h4>
                <p><strong>Conductor:</strong> ${vehiculo.conductor}</p>
                <p><strong>Asientos libres:</strong> ${vehiculo.asientos}</p>
                <span class="estado ${estadoClass}">${estadoText}</span>
            </div>
        `;

        container.appendChild(card);
    });
}

// Cargar rutas en el select (corregido)
function cargarSelectRutas() {
    const select = document.getElementById('ruta');
    select.innerHTML = '<option value="">-- Selecciona ruta --</option>';

    rutas.forEach(ruta => {
        const option = document.createElement('option');
        option.value = ruta.id;
        option.textContent = `Ruta ${ruta.id}: ${ruta.origen} - ${ruta.destino} (${ruta.horario})`;
        select.appendChild(option);

        precios[ruta.id] = ruta.precio;
    });
}

// Selección desde cards
function seleccionarRuta(rutaId) {
    document.getElementById('ruta').value = rutaId;
    actualizarInfoRuta();

    document.querySelector('.reserva-form').scrollIntoView({ behavior: 'smooth' });
}

// Actualizar información de la ruta seleccionada
function actualizarInfoRuta() {
    const rutaId = document.getElementById('ruta').value;
    const asientos = parseInt(document.getElementById('asientos').value) || 1;
    const infoContainer = document.getElementById('info-ruta-container');

    if (rutaId) {
        const ruta = rutas.find(r => r.id == rutaId);
        const total = ruta.precio * asientos;

        document.getElementById('info-origen-destino').textContent =
            `Ruta ${ruta.id}: ${ruta.origen} - ${ruta.destino}`;

        document.getElementById('info-precio').textContent =
            `Precio por asiento: $${ruta.precio.toLocaleString()}`;

        document.getElementById('info-asientos').textContent =
            `Asientos disponibles: ${ruta.asientos_disponibles}`;

        document.getElementById('total-pago').textContent = total.toLocaleString();

        infoContainer.style.display = 'block';

        const inputAsientos = document.getElementById('asientos');
        inputAsientos.max = Math.min(10, ruta.asientos_disponibles);

        if (asientos > ruta.asientos_disponibles) {
            inputAsientos.value = ruta.asientos_disponibles;
            actualizarInfoRuta();
        }
    } else {
        infoContainer.style.display = 'none';
    }
}

// Event listeners
document.getElementById('ruta').addEventListener('change', actualizarInfoRuta);
document.getElementById('asientos').addEventListener('input', actualizarInfoRuta);

// Enviar formulario
document.getElementById('form-reserva').addEventListener('submit', async function (e) {
    e.preventDefault();

    const formData = new FormData(this);
    const rutaId = formData.get('ruta');
    const asientos = parseInt(formData.get('asientos'));

    if (!rutaId) {
        alert('Por favor selecciona una ruta');
        return;
    }

    const rutaSeleccionada = rutas.find(r => r.id == rutaId);

    if (asientos > rutaSeleccionada.asientos_disponibles) {
        alert(`Solo quedan ${rutaSeleccionada.asientos_disponibles} asientos disponibles`);
        return;
    }

    const reservaData = {
        ruta_id: parseInt(rutaId),
        nombre_pasajero: formData.get('nombre'),
        email: formData.get('email'),
        telefono: formData.get('telefono'),
        cantidad_asientos: asientos
    };

    try {
        const response = await fetch('/reservas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reservaData)
        });

        const result = await response.json();

        if (response.ok) {
            mostrarConfirmacion(reservaData, result);
            this.reset();
            document.getElementById('info-ruta-container').style.display = 'none';
            await cargarRutas();
            cargarSelectRutas();
            cargarEstadoVehiculos();
        } else {
            alert(result.error || 'Error al realizar la reserva');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
});

// Modal
function mostrarConfirmacion(reservaData, result) {
    const ruta = rutas.find(r => r.id == reservaData.ruta_id);
    const modal = document.getElementById('modal-confirmacion');
    const detalles = document.getElementById('confirmacion-detalles');

    detalles.innerHTML = `
        <p><strong>Reserva #${result.id}</strong></p>
        <p><strong>Pasajero:</strong> ${reservaData.nombre_pasajero}</p>
        <p><strong>Ruta:</strong> ${ruta.origen} - ${ruta.destino}</p>
        <p><strong>Asientos:</strong> ${reservaData.cantidad_asientos}</p>
        <p><strong>Total pagado:</strong> $${result.total_pago.toLocaleString()}</p>
        <p><strong>Estado:</strong> Confirmada ✅</p>
        <p>Se ha enviado un correo de confirmación a ${reservaData.email}</p>
    `;

    modal.style.display = 'block';
}

function cerrarModal() {
    document.getElementById('modal-confirmacion').style.display = 'none';
}

window.addEventListener('click', function (e) {
    const modal = document.getElementById('modal-confirmacion');
    if (e.target === modal) cerrarModal();
});

document.querySelector('.close').addEventListener('click', cerrarModal);
