// JavaScript para el módulo de Calendario Agronómico
document.addEventListener('DOMContentLoaded', function() {
    const cultivoSelect = document.getElementById('cultivoSelect');
    const cultivoInfo = document.getElementById('cultivoInfo');
    const calendarioFases = document.getElementById('calendarioFases');
    const resumenActividades = document.getElementById('resumenActividades');
    const timeline = document.getElementById('timeline');
    const tablaActividades = document.getElementById('tablaActividades');

    cultivoSelect.addEventListener('change', function() {
        const cultivoSeleccionado = this.value;
        
        if (cultivoSeleccionado) {
            cargarCalendarioCultivo(cultivoSeleccionado);
        } else {
            ocultarElementos();
        }
    });

    function cargarCalendarioCultivo(cultivo) {
        fetch(`/api/calendario/${cultivo}`)
            .then(response => response.json())
            .then(data => {
                mostrarInformacionCultivo(data);
                mostrarCalendarioFases(data);
                mostrarResumenActividades(data);
            })
            .catch(error => {
                console.error('Error al cargar el calendario:', error);
                mostrarError('Error al cargar la información del cultivo');
            });
    }

    function mostrarInformacionCultivo(data) {
        document.getElementById('nombreCultivo').textContent = data.cultivo;
        document.getElementById('cicloTotal').textContent = `${data.ciclo_total} días`;
        document.getElementById('regionCultivo').textContent = data.region;
        cultivoInfo.style.display = 'block';
    }

    function mostrarCalendarioFases(data) {
        timeline.innerHTML = '';
        
        data.calendario.forEach((fase, index) => {
            const faseElement = crearElementoFase(fase, index);
            timeline.appendChild(faseElement);
        });
        
        calendarioFases.style.display = 'block';
    }

    function crearElementoFase(fase, index) {
        const faseDiv = document.createElement('div');
        faseDiv.className = 'timeline-item';
        
        const iconos = ['fas fa-seedling', 'fas fa-leaf', 'fas fa-tree', 'fas fa-flower', 'fas fa-apple-alt', 'fas fa-harvest'];
        const colores = ['text-success', 'text-primary', 'text-info', 'text-warning', 'text-danger', 'text-secondary'];
        
        faseDiv.innerHTML = `
            <div class="timeline-marker">
                <i class="${iconos[index % iconos.length]} ${colores[index % colores.length]}"></i>
            </div>
            <div class="timeline-content">
                <div class="card">
                    <div class="card-body">
                        <h6 class="card-title text-capitalize">${fase.fase.replace('_', ' ')}</h6>
                        <p class="card-text">${fase.nombre}</p>
                        <div class="row">
                            <div class="col-6">
                                <small class="text-muted">
                                    <i class="fas fa-play me-1"></i>Inicio: ${fase.fecha_inicio}
                                </small>
                            </div>
                            <div class="col-6">
                                <small class="text-muted">
                                    <i class="fas fa-stop me-1"></i>Fin: ${fase.fecha_fin}
                                </small>
                            </div>
                        </div>
                        <div class="mt-2">
                            <span class="badge bg-primary">${fase.duracion_dias} días</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        return faseDiv;
    }

    function mostrarResumenActividades(data) {
        tablaActividades.innerHTML = '';
        
        data.calendario.forEach(fase => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td class="text-capitalize">${fase.fase.replace('_', ' ')}</td>
                <td>${fase.nombre}</td>
                <td>${fase.fecha_inicio}</td>
                <td>${fase.fecha_fin}</td>
                <td><span class="badge bg-primary">${fase.duracion_dias} días</span></td>
            `;
            tablaActividades.appendChild(fila);
        });
        
        resumenActividades.style.display = 'block';
    }

    function ocultarElementos() {
        cultivoInfo.style.display = 'none';
        calendarioFases.style.display = 'none';
        resumenActividades.style.display = 'none';
    }

    function mostrarError(mensaje) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show';
        alertDiv.innerHTML = `
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        const container = document.querySelector('.container');
        container.insertBefore(alertDiv, container.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }
});
