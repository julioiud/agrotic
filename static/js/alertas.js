// JavaScript para el módulo de Alertas Climáticas
document.addEventListener('DOMContentLoaded', function() {
    actualizarEstadisticas();
    aplicarFiltros();
});

function actualizarAlertas() {
    fetch('/api/alertas')
        .then(response => response.json())
        .then(data => {
            actualizarListaAlertas(data);
            actualizarEstadisticas();
        })
        .catch(error => {
            console.error('Error al actualizar alertas:', error);
            mostrarNotificacion('Error al actualizar las alertas', 'error');
        });
}

function actualizarListaAlertas(alertas) {
    const listaAlertas = document.getElementById('listaAlertas');
    listaAlertas.innerHTML = '';
    
    alertas.forEach(alerta => {
        const alertaElement = crearElementoAlerta(alerta);
        listaAlertas.appendChild(alertaElement);
    });
}

function crearElementoAlerta(alerta) {
    const alertaDiv = document.createElement('div');
    alertaDiv.className = 'alert-item mb-3';
    alertaDiv.setAttribute('data-severidad', alerta.severidad);
    alertaDiv.setAttribute('data-tipo', alerta.tipo);
    alertaDiv.setAttribute('data-activa', alerta.activa.toString());
    
    const iconoClase = obtenerIconoSeveridad(alerta.severidad);
    const colorClase = obtenerColorSeveridad(alerta.severidad);
    
    alertaDiv.innerHTML = `
        <div class="card">
            <div class="card-body">
                <div class="row align-items-center">
                    <div class="col-md-1">
                        <div class="severity-icon">
                            <i class="${iconoClase} ${colorClase} fa-2x"></i>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <h6 class="mb-1">
                            <span class="badge bg-secondary me-2">${capitalizarPrimeraLetra(alerta.tipo)}</span>
                            ${alerta.mensaje}
                        </h6>
                        <small class="text-muted">
                            <i class="fas fa-map-marker-alt me-1"></i>${alerta.ubicacion || 'Córdoba, Colombia'}
                            <br>
                            <i class="fas fa-calendar me-1"></i>${alerta.fecha} 
                            <i class="fas fa-clock me-1 ms-2"></i>${alerta.hora}
                        </small>
                    </div>
                    <div class="col-md-3">
                        <div class="alert-status">
                            ${alerta.activa ? 
                                '<span class="badge bg-success">Activa</span>' : 
                                '<span class="badge bg-secondary">Inactiva</span>'
                            }
                        </div>
                    </div>
                    <div class="col-md-2 text-end">
                        <button class="btn btn-sm btn-outline-primary" onclick="toggleAlerta(${alerta.id})">
                            <i class="fas fa-toggle-${alerta.activa ? 'on' : 'off'}"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return alertaDiv;
}

function obtenerIconoSeveridad(severidad) {
    const iconos = {
        'alta': 'fas fa-exclamation-circle',
        'media': 'fas fa-exclamation-triangle',
        'baja': 'fas fa-info-circle'
    };
    return iconos[severidad] || 'fas fa-info-circle';
}

function obtenerColorSeveridad(severidad) {
    const colores = {
        'alta': 'text-danger',
        'media': 'text-warning',
        'baja': 'text-info'
    };
    return colores[severidad] || 'text-info';
}

function capitalizarPrimeraLetra(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function toggleAlerta(alertaId) {
    fetch(`/api/alertas/${alertaId}/toggle`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            mostrarNotificacion(data.message, 'success');
            actualizarAlertas();
        } else {
            mostrarNotificacion('Error al actualizar la alerta', 'error');
        }
    })
    .catch(error => {
        console.error('Error al toggle alerta:', error);
        mostrarNotificacion('Error al actualizar la alerta', 'error');
    });
}

function marcarTodasLeidas() {
    mostrarNotificacion('Todas las alertas han sido marcadas como leídas', 'info');
    // En una implementación real, aquí se haría la llamada al backend
}

function aplicarFiltros() {
    const filtroSeveridad = document.getElementById('filtroSeveridad').value;
    const filtroTipo = document.getElementById('filtroTipo').value;
    const filtroEstado = document.getElementById('filtroEstado').value;
    
    const alertas = document.querySelectorAll('.alert-item');
    
    alertas.forEach(alerta => {
        let mostrar = true;
        
        if (filtroSeveridad && alerta.getAttribute('data-severidad') !== filtroSeveridad) {
            mostrar = false;
        }
        
        if (filtroTipo && alerta.getAttribute('data-tipo') !== filtroTipo) {
            mostrar = false;
        }
        
        if (filtroEstado && alerta.getAttribute('data-activa') !== filtroEstado) {
            mostrar = false;
        }
        
        alerta.style.display = mostrar ? 'block' : 'none';
    });
}

function actualizarEstadisticas() {
    const alertas = document.querySelectorAll('.alert-item');
    let altas = 0, medias = 0, bajas = 0, activas = 0;
    
    alertas.forEach(alerta => {
        const severidad = alerta.getAttribute('data-severidad');
        const activa = alerta.getAttribute('data-activa') === 'true';
        
        if (severidad === 'alta') altas++;
        if (severidad === 'media') medias++;
        if (severidad === 'baja') bajas++;
        if (activa) activas++;
    });
    
    document.getElementById('alertasAltas').textContent = altas;
    document.getElementById('alertasMedias').textContent = medias;
    document.getElementById('alertasBajas').textContent = bajas;
    document.getElementById('alertasActivas').textContent = activas;
}

function mostrarNotificacion(mensaje, tipo) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${tipo === 'error' ? 'danger' : tipo} alert-dismissible fade show position-fixed`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alertDiv.innerHTML = `
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 3000);
}
