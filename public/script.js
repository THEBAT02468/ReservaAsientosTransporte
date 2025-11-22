// Reemplazar la función de alerta de bienvenida
window.addEventListener('load', async function () {
    // Mostrar mensaje de bienvenida personalizado
    mostrarMensajeBienvenida();

    // Cargar rutas y ESPERAR antes de llenar el select
    await cargarRutas();

    // Ahora sí poblar el select
    cargarSelectRutas();

    // Cargar vehículos
    cargarEstadoVehiculos();
});

// Función para mostrar mensaje de bienvenida personalizado
function mostrarMensajeBienvenida() {
    const welcomeHTML = `
        <div class="welcome-overlay" id="welcome-overlay">
            <div class="welcome-message">
                <div style="font-size: 4rem; color: #3498db; margin-bottom: 1rem;">
                    <i class="fas fa-bus"></i>
                </div>
                <h2>¡Bienvenido al Sistema de Transporte!</h2>
                <p>Descubre rutas, revisa vehículos en tiempo real y reserva tus asientos de forma sencilla y segura.</p>
                <p><strong>Demo educativa - Datos en memoria</strong></p>
                <button class="welcome-close" onclick="cerrarMensajeBienvenida()">
                    <i class="fas fa-play-circle"></i> Comenzar
                </button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', welcomeHTML);
}

// Función para cerrar el mensaje de bienvenida
function cerrarMensajeBienvenida() {
    const overlay = document.getElementById('welcome-overlay');
    if (overlay) {
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.3s ease';
        setTimeout(() => {
            overlay.remove();
        }, 300);
    }
}

// El resto del código JavaScript permanece igual...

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

// Selección desde cards - CORREGIDO para autocompletar
function seleccionarRuta(rutaId) {
    const select = document.getElementById('ruta');
    
    // Establecer el valor del select
    select.value = rutaId;
    
    // Disparar el evento change manualmente
    const event = new Event('change', { bubbles: true });
    select.dispatchEvent(event);
    
    // Scroll al formulario
    document.querySelector('.reserva-form').scrollIntoView({ behavior: 'smooth' });
    
    // Resaltar la ruta seleccionada
    resaltarRutaSeleccionada(rutaId);
}

// Resaltar la ruta seleccionada visualmente
function resaltarRutaSeleccionada(rutaId) {
    // Quitar resaltado anterior
    document.querySelectorAll('.ruta-card').forEach(card => {
        card.style.border = '1px solid #e0e0e0';
        card.style.boxShadow = '0 3px 10px rgba(0,0,0,0.1)';
    });
    
    // Aplicar resaltado a la ruta seleccionada
    const botones = document.querySelectorAll('.btn-success');
    botones.forEach(boton => {
        if (boton.getAttribute('onclick') === `seleccionarRuta(${rutaId})`) {
            const card = boton.closest('.ruta-card');
            card.style.border = '2px solid #e74c3c';
            card.style.boxShadow = '0 0 15px rgba(231, 76, 60, 0.3)';
        }
    });
}

// Actualizar información de la ruta seleccionada
function actualizarInfoRuta() {
    const rutaId = document.getElementById('ruta').value;
    const asientos = parseInt(document.getElementById('asientos').value) || 1;
    const infoContainer = document.getElementById('info-ruta-container');

    if (rutaId) {
        const ruta = rutas.find(r => r.id == rutaId);
        
        if (ruta) {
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
                actualizarInfoRuta(); // Actualizar recursivamente
            }
            
            // Resaltar también desde el select
            resaltarRutaSeleccionada(parseInt(rutaId));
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
            
            // Recargar datos actualizados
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

// Modal de confirmación
function mostrarConfirmacion(reservaData, result) {
    const ruta = rutas.find(r => r.id == reservaData.ruta_id);
    const modal = document.getElementById('modal-confirmacion');
    const detalles = document.getElementById('confirmacion-detalles');

    detalles.innerHTML = `
        <div style="text-align: left; background: #f8f9fa; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
            <p><strong>Número de reserva:</strong> #${result.id}</p>
            <p><strong>Pasajero:</strong> ${reservaData.nombre_pasajero}</p>
            <p><strong>Ruta:</strong> ${ruta.origen} - ${ruta.destino}</p>
            <p><strong>Asientos reservados:</strong> ${reservaData.cantidad_asientos}</p>
            <p><strong>Total pagado:</strong> $${result.total_pago.toLocaleString()}</p>
            <p><strong>Contacto:</strong> ${reservaData.email} | ${reservaData.telefono}</p>
        </div>
        <p style="color: #27ae60; font-weight: bold;">¡Reserva confirmada exitosamente! ✅</p>
    `;

    modal.style.display = 'block';
}

// Cerrar modal
function cerrarModal() {
    document.getElementById('modal-confirmacion').style.display = 'none';
}

// Cerrar modal al hacer click fuera
window.addEventListener('click', function (e) {
    const modal = document.getElementById('modal-confirmacion');
    if (e.target === modal) cerrarModal();
});

// Cerrar modal con la X
document.querySelector('.close').addEventListener('click', cerrarModal);