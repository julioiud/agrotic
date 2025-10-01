// JavaScript para el módulo de Recomendación de Cultivos
document.addEventListener('DOMContentLoaded', function() {
    // Cargar análisis geográfico al iniciar
    cargarAnalisisGeografico();
});

function cargarAnalisisGeografico() {
    fetch('/api/analisis-geografico')
        .then(response => response.json())
        .then(data => {
            mostrarAnalisisGeografico(data);
        })
        .catch(error => {
            console.error('Error al cargar análisis geográfico:', error);
            mostrarError('Error al cargar el análisis geográfico');
        });
}

function mostrarAnalisisGeografico(data) {
    // Ubicación
    const ubicacionInfo = document.getElementById('ubicacion-info');
    ubicacionInfo.innerHTML = `
        <div class="info-detail">
            <strong>${data.ubicacion.municipio}, ${data.ubicacion.departamento}</strong><br>
            <small class="text-muted">
                <i class="fas fa-map-marker-alt me-1"></i>
                ${data.ubicacion.coordenadas.lat}°N, ${Math.abs(data.ubicacion.coordenadas.lng)}°W<br>
                <i class="fas fa-mountain me-1"></i>
                Altitud: ${data.ubicacion.altitud} m.s.n.m.
            </small>
        </div>
    `;

    // Suelo
    const sueloInfo = document.getElementById('suelo-info');
    sueloInfo.innerHTML = `
        <div class="info-detail">
            <strong>${data.suelo.tipo}</strong><br>
            <small class="text-muted">
                <i class="fas fa-flask me-1"></i>
                pH: ${data.suelo.ph}<br>
                <i class="fas fa-leaf me-1"></i>
                Materia Orgánica: ${data.suelo.materia_organica}<br>
                <i class="fas fa-tint me-1"></i>
                Drenaje: ${data.suelo.drenaje}
            </small>
        </div>
    `;

    // Clima
    const climaInfo = document.getElementById('clima-info');
    climaInfo.innerHTML = `
        <div class="info-detail">
            <strong>${data.clima.temperatura_promedio}°C</strong><br>
            <small class="text-muted">
                <i class="fas fa-tint me-1"></i>
                Humedad: ${data.clima.humedad_relativa}%<br>
                <i class="fas fa-cloud-rain me-1"></i>
                Precipitación: ${data.clima.precipitacion_anual}mm/año<br>
                <i class="fas fa-calendar me-1"></i>
                Lluvias: ${data.clima.epoca_lluvias}
            </small>
        </div>
    `;

    // Topografía
    const topografiaInfo = document.getElementById('topografia-info');
    topografiaInfo.innerHTML = `
        <div class="info-detail">
            <strong>${data.topografia.relieve}</strong><br>
            <small class="text-muted">
                <i class="fas fa-chart-area me-1"></i>
                Pendiente: ${data.topografia.pendiente}<br>
                <i class="fas fa-exclamation-triangle me-1"></i>
                Riesgo Inundación: ${data.topografia.riesgo_inundacion}<br>
                <i class="fas fa-water me-1"></i>
                Drenaje: ${data.topografia.drenaje_natural}
            </small>
        </div>
    `;
}

function actualizarAnalisisGeografico() {
    // Mostrar loading
    document.getElementById('ubicacion-info').innerHTML = '<div class="spinner-border spinner-border-sm" role="status"></div><span class="ms-2">Actualizando...</span>';
    document.getElementById('suelo-info').innerHTML = '<div class="spinner-border spinner-border-sm" role="status"></div><span class="ms-2">Actualizando...</span>';
    document.getElementById('clima-info').innerHTML = '<div class="spinner-border spinner-border-sm" role="status"></div><span class="ms-2">Actualizando...</span>';
    document.getElementById('topografia-info').innerHTML = '<div class="spinner-border spinner-border-sm" role="status"></div><span class="ms-2">Actualizando...</span>';
    
    // Simular delay y recargar
    setTimeout(() => {
        cargarAnalisisGeografico();
        mostrarNotificacion('Análisis geográfico actualizado', 'success');
    }, 2000);
}

function generarRecomendaciones() {
    const container = document.getElementById('recomendaciones-container');
    container.innerHTML = '<div class="text-center py-3"><div class="spinner-border text-success" role="status"></div><p class="mt-2">Generando recomendaciones...</p></div>';
    
    fetch('/api/recomendaciones-cultivos')
        .then(response => response.json())
        .then(data => {
            mostrarRecomendaciones(data);
        })
        .catch(error => {
            console.error('Error al generar recomendaciones:', error);
            mostrarError('Error al generar recomendaciones');
        });
}

function mostrarRecomendaciones(data) {
    const container = document.getElementById('recomendaciones-container');
    
    let html = `
        <div class="row mb-3">
            <div class="col-12">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    <strong>Análisis generado:</strong> ${data.analisis_fecha} | 
                    <strong>Ubicación:</strong> ${data.ubicacion}
                </div>
            </div>
        </div>
        <div class="row">
    `;
    
    data.recomendaciones.forEach((cultivo, index) => {
        const colorClass = obtenerColorViabilidad(cultivo.indice_viabilidad);
        const iconClass = obtenerIconoCultivo(cultivo.cultivo);
        
        html += `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card recomendacion-card h-100">
                    <div class="card-header ${colorClass} text-white">
                        <div class="d-flex justify-content-between align-items-center">
                            <h6 class="mb-0">
                                <i class="${iconClass} me-2"></i>
                                ${cultivo.cultivo}
                            </h6>
                            <span class="badge bg-light text-dark">
                                ${cultivo.indice_viabilidad}%
                            </span>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="mb-3">
                            <div class="progress">
                                <div class="progress-bar ${colorClass}" role="progressbar" 
                                     style="width: ${cultivo.indice_viabilidad}%" 
                                     aria-valuenow="${cultivo.indice_viabilidad}" 
                                     aria-valuemin="0" aria-valuemax="100">
                                    ${cultivo.indice_viabilidad}%
                                </div>
                            </div>
                        </div>
                        
                        <h6>Razones de Viabilidad:</h6>
                        <ul class="list-unstyled">
                            ${cultivo.razones.map(razon => `<li><i class="fas fa-check text-success me-1"></i>${razon}</li>`).join('')}
                        </ul>
                        
                        <div class="row text-center mt-3">
                            <div class="col-6">
                                <small class="text-muted">Rentabilidad</small><br>
                                <span class="badge bg-${cultivo.rentabilidad === 'Alta' ? 'success' : 'warning'}">${cultivo.rentabilidad}</span>
                            </div>
                            <div class="col-6">
                                <small class="text-muted">Rendimiento</small><br>
                                <strong>${cultivo.rendimiento_esperado}</strong>
                            </div>
                        </div>
                        
                        <div class="mt-3">
                            <button class="btn btn-outline-primary btn-sm w-100" onclick="verDetallesCultivo('${cultivo.cultivo.toLowerCase()}')">
                                <i class="fas fa-info-circle me-1"></i>Ver Detalles
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function obtenerColorViabilidad(viabilidad) {
    if (viabilidad >= 90) return 'bg-success';
    if (viabilidad >= 80) return 'bg-primary';
    if (viabilidad >= 70) return 'bg-warning';
    return 'bg-danger';
}

function obtenerIconoCultivo(cultivo) {
    const iconos = {
        'Arroz': 'fas fa-seedling',
        'Plátano': 'fas fa-apple-alt',
        'Maíz': 'fas fa-corn',
        'Yuca': 'fas fa-carrot',
        'Ñame': 'fas fa-potato'
    };
    return iconos[cultivo] || 'fas fa-seedling';
}

function verDetallesCultivo(cultivo) {
    // Simular modal con detalles del cultivo
    mostrarNotificacion(`Abriendo detalles para ${cultivo}...`, 'info');
}

function cargarDatosMercado() {
    const cultivo = document.getElementById('cultivo-mercado').value;
    if (!cultivo) return;
    
    const container = document.getElementById('datos-mercado');
    container.innerHTML = '<div class="text-center"><div class="spinner-border text-warning" role="status"></div><p class="mt-2">Cargando datos...</p></div>';
    
    fetch(`/api/datos-mercado/${cultivo}`)
        .then(response => response.json())
        .then(data => {
            mostrarDatosMercado(data, cultivo);
        })
        .catch(error => {
            console.error('Error al cargar datos de mercado:', error);
            mostrarError('Error al cargar datos de mercado');
        });
}

function mostrarDatosMercado(data, cultivo) {
    const container = document.getElementById('datos-mercado');
    
    const tendenciaClass = data.tendencia === 'Al alza' ? 'text-success' : 
                          data.tendencia === 'A la baja' ? 'text-danger' : 'text-warning';
    
    container.innerHTML = `
        <div class="datos-mercado">
            <h6 class="text-capitalize">${cultivo}</h6>
            <div class="row">
                <div class="col-6">
                    <div class="metric">
                        <i class="fas fa-dollar-sign text-success"></i>
                        <div>
                            <strong>$${data.precio_actual.toLocaleString()}</strong>
                            <small class="d-block text-muted">Precio actual/kg</small>
                        </div>
                    </div>
                </div>
                <div class="col-6">
                    <div class="metric">
                        <i class="fas fa-chart-line ${tendenciaClass}"></i>
                        <div>
                            <strong class="${tendenciaClass}">${data.tendencia}</strong>
                            <small class="d-block text-muted">Tendencia</small>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row mt-3">
                <div class="col-6">
                    <small class="text-muted">Demanda</small><br>
                    <span class="badge bg-${data.demanda === 'Muy Alta' ? 'success' : data.demanda === 'Alta' ? 'primary' : 'warning'}">${data.demanda}</span>
                </div>
                <div class="col-6">
                    <small class="text-muted">Oferta</small><br>
                    <span class="badge bg-${data.oferta === 'Alta' ? 'success' : data.oferta === 'Media' ? 'warning' : 'danger'}">${data.oferta}</span>
                </div>
            </div>
            
            <div class="mt-3">
                <small class="text-muted">Mercados principales:</small><br>
                <div class="tags">
                    ${data.mercados_principales.map(mercado => `<span class="badge bg-secondary me-1">${mercado}</span>`).join('')}
                </div>
            </div>
            
            <div class="mt-2">
                <small class="text-muted">Exportación:</small>
                <span class="badge bg-${data.exportacion === 'Activa' ? 'success' : data.exportacion === 'Limitada' ? 'warning' : 'secondary'}">${data.exportacion}</span>
            </div>
        </div>
    `;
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
    
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 3000);
}

function mostrarError(mensaje) {
    mostrarNotificacion(mensaje, 'error');
}
