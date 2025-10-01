// JavaScript para el módulo de Diagnóstico por IA
let stream = null;
let currentImageData = null;

// Elementos del DOM
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const cameraPlaceholder = document.getElementById('camera-placeholder');
const uploadPlaceholder = document.getElementById('upload-placeholder');
const uploadedImage = document.getElementById('uploadedImage');
const imagePreview = document.getElementById('imagePreview');
const previewImage = document.getElementById('previewImage');
const resultadosContainer = document.getElementById('resultadosContainer');
const resultadosBody = document.getElementById('resultadosBody');

// Botones
const startCameraBtn = document.getElementById('startCamera');
const capturePhotoBtn = document.getElementById('capturePhoto');
const stopCameraBtn = document.getElementById('stopCamera');

// Funciones de cámara
async function iniciarCamara() {
    try {
        // Solicitar acceso a la cámara
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'environment' // Cámara trasera en móviles
            } 
        });
        
        video.srcObject = stream;
        video.style.display = 'block';
        cameraPlaceholder.style.display = 'none';
        
        // Mostrar controles
        startCameraBtn.style.display = 'none';
        capturePhotoBtn.style.display = 'inline-block';
        stopCameraBtn.style.display = 'inline-block';
        
        mostrarNotificacion('Cámara activada correctamente', 'success');
        
    } catch (error) {
        console.error('Error al acceder a la cámara:', error);
        mostrarNotificacion('Error al acceder a la cámara. Verifica los permisos.', 'error');
    }
}

function capturarFoto() {
    if (!stream) return;
    
    // Configurar canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Dibujar frame actual del video en el canvas
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convertir a base64
    currentImageData = canvas.toDataURL('image/jpeg', 0.8);
    
    // Mostrar preview
    previewImage.src = currentImageData;
    imagePreview.style.display = 'block';
    
    // Detener cámara
    detenerCamara();
    
    mostrarNotificacion('Foto capturada exitosamente', 'success');
}

function detenerCamara() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    
    video.style.display = 'none';
    cameraPlaceholder.style.display = 'block';
    
    // Ocultar controles
    startCameraBtn.style.display = 'inline-block';
    capturePhotoBtn.style.display = 'none';
    stopCameraBtn.style.display = 'none';
}

// Funciones de subida de archivos
function cargarImagenArchivo() {
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    
    if (!file) return;
    
    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
        mostrarNotificacion('Por favor selecciona un archivo de imagen válido', 'error');
        return;
    }
    
    // Validar tamaño (16MB)
    if (file.size > 16 * 1024 * 1024) {
        mostrarNotificacion('El archivo es demasiado grande. Máximo 16MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        currentImageData = e.target.result;
        
        // Mostrar imagen subida
        uploadedImage.src = currentImageData;
        uploadedImage.style.display = 'block';
        uploadPlaceholder.style.display = 'none';
        
        // Mostrar preview
        previewImage.src = currentImageData;
        imagePreview.style.display = 'block';
        
        mostrarNotificacion('Imagen cargada exitosamente', 'success');
    };
    
    reader.readAsDataURL(file);
}

function limpiarImagen() {
    currentImageData = null;
    imagePreview.style.display = 'none';
    resultadosContainer.style.display = 'none';
    
    // Limpiar archivo subido
    const fileInput = document.getElementById('fileInput');
    fileInput.value = '';
    uploadedImage.style.display = 'none';
    uploadPlaceholder.style.display = 'block';
    
    mostrarNotificacion('Imagen eliminada', 'info');
}

// Análisis de imagen
async function analizarImagen() {
    if (!currentImageData) {
        mostrarNotificacion('No hay imagen para analizar', 'error');
        return;
    }
    
    const cultivo = document.getElementById('cultivoSelect').value;
    
    // Mostrar loading
    resultadosBody.innerHTML = `
        <div class="text-center py-4">
            <div class="spinner-border text-primary" role="status"></div>
            <p class="mt-2">Analizando imagen con IA...</p>
            <small class="text-muted">Esto puede tomar unos segundos</small>
        </div>
    `;
    resultadosContainer.style.display = 'block';
    
    try {
        const response = await fetch('/api/diagnostico-imagen', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                imagen: currentImageData,
                cultivo: cultivo
            })
        });
        
        const resultado = await response.json();
        
        if (response.ok) {
            mostrarResultado(resultado);
        } else {
            throw new Error(resultado.error || 'Error en el análisis');
        }
        
    } catch (error) {
        console.error('Error en el análisis:', error);
        mostrarError('Error al analizar la imagen: ' + error.message);
    }
}

// Análisis de texto
async function analizarTexto() {
    const descripcion = document.getElementById('descripcionSintomas').value.trim();
    
    if (!descripcion) {
        mostrarNotificacion('Por favor describe los síntomas observados', 'error');
        return;
    }
    
    const cultivo = document.getElementById('cultivoSelect').value;
    
    // Mostrar loading
    resultadosBody.innerHTML = `
        <div class="text-center py-4">
            <div class="spinner-border text-success" role="status"></div>
            <p class="mt-2">Analizando descripción con IA...</p>
            <small class="text-muted">Procesando lenguaje natural</small>
        </div>
    `;
    resultadosContainer.style.display = 'block';
    
    try {
        const response = await fetch('/api/diagnostico-texto', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                descripcion: descripcion,
                cultivo: cultivo
            })
        });
        
        const resultado = await response.json();
        
        if (response.ok) {
            mostrarResultado(resultado);
        } else {
            throw new Error(resultado.error || 'Error en el análisis');
        }
        
    } catch (error) {
        console.error('Error en el análisis:', error);
        mostrarError('Error al analizar el texto: ' + error.message);
    }
}

function mostrarResultado(resultado) {
    const confianzaClass = resultado.confianza >= 90 ? 'success' : 
                          resultado.confianza >= 70 ? 'warning' : 'danger';
    
    let html = `
        <div class="row">
            <div class="col-md-8">
                <div class="diagnostico-principal">
                    <h4 class="text-capitalize">${resultado.diagnostico}</h4>
                    ${resultado.nombre_cientifico ? `<p class="text-muted"><em>${resultado.nombre_cientifico}</em></p>` : ''}
                    
                    <div class="confianza-indicator mb-3">
                        <div class="d-flex justify-content-between align-items-center">
                            <span>Nivel de Confianza:</span>
                            <span class="badge bg-${confianzaClass}">${resultado.confianza}%</span>
                        </div>
                        <div class="progress mt-2">
                            <div class="progress-bar bg-${confianzaClass}" role="progressbar" 
                                 style="width: ${resultado.confianza}%" 
                                 aria-valuenow="${resultado.confianza}" 
                                 aria-valuemin="0" aria-valuemax="100">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="info-lateral">
                    <h6>Información del Análisis</h6>
                    <p><strong>Cultivo:</strong> <span class="text-capitalize">${resultado.cultivo}</span></p>
                    <p><strong>Fecha:</strong> ${resultado.fecha_analisis}</p>
                    <p><strong>Ubicación:</strong> ${resultado.ubicacion}</p>
                </div>
            </div>
        </div>
    `;
    
    // Síntomas detectados
    if (resultado.sintomas_detectados) {
        html += `
            <div class="row mt-4">
                <div class="col-12">
                    <h6><i class="fas fa-search me-2"></i>Síntomas Detectados:</h6>
                    <ul class="list-group">
                        ${resultado.sintomas_detectados.map(sintoma => 
                            `<li class="list-group-item"><i class="fas fa-check text-success me-2"></i>${sintoma}</li>`
                        ).join('')}
                    </ul>
                </div>
            </div>
        `;
    }
    
    // Síntomas coincidentes (para análisis de texto)
    if (resultado.sintomas_coincidentes) {
        html += `
            <div class="row mt-4">
                <div class="col-12">
                    <h6><i class="fas fa-search me-2"></i>Síntomas Coincidentes:</h6>
                    <ul class="list-group">
                        ${resultado.sintomas_coincidentes.map(sintoma => 
                            `<li class="list-group-item"><i class="fas fa-check text-success me-2"></i>${sintoma}</li>`
                        ).join('')}
                    </ul>
                </div>
            </div>
        `;
    }
    
    // Tratamientos
    if (resultado.tratamiento_organico || resultado.tratamiento_quimico) {
        html += `
            <div class="row mt-4">
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header bg-success text-white">
                            <h6 class="mb-0"><i class="fas fa-leaf me-2"></i>Tratamiento Orgánico</h6>
                        </div>
                        <div class="card-body">
                            <p>${resultado.tratamiento_organico || 'No disponible'}</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header bg-warning text-dark">
                            <h6 class="mb-0"><i class="fas fa-flask me-2"></i>Tratamiento Químico</h6>
                        </div>
                        <div class="card-body">
                            <p>${resultado.tratamiento_quimico || 'No disponible'}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Prevención
    if (resultado.prevencion) {
        html += `
            <div class="row mt-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header bg-info text-white">
                            <h6 class="mb-0"><i class="fas fa-shield-alt me-2"></i>Medidas de Prevención</h6>
                        </div>
                        <div class="card-body">
                            <p>${resultado.prevencion}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Alternativas (para análisis de texto)
    if (resultado.alternativas && resultado.alternativas.length > 0) {
        html += `
            <div class="row mt-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header bg-secondary text-white">
                            <h6 class="mb-0"><i class="fas fa-list me-2"></i>Diagnósticos Alternativos</h6>
                        </div>
                        <div class="card-body">
                            <ul class="list-unstyled">
                                ${resultado.alternativas.map(alt => 
                                    `<li><i class="fas fa-arrow-right text-muted me-2"></i>${alt}</li>`
                                ).join('')}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Recomendación general
    if (resultado.recomendacion) {
        html += `
            <div class="row mt-4">
                <div class="col-12">
                    <div class="alert alert-info">
                        <i class="fas fa-info-circle me-2"></i>
                        <strong>Recomendación:</strong> ${resultado.recomendacion}
                    </div>
                </div>
            </div>
        `;
    }
    
    resultadosBody.innerHTML = html;
    resultadosContainer.style.display = 'block';
    
    // Scroll suave a los resultados
    resultadosContainer.scrollIntoView({ behavior: 'smooth' });
}

function limpiarTexto() {
    document.getElementById('descripcionSintomas').value = '';
    resultadosContainer.style.display = 'none';
    mostrarNotificacion('Texto limpiado', 'info');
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
    resultadosBody.innerHTML = `
        <div class="alert alert-danger">
            <i class="fas fa-exclamation-triangle me-2"></i>
            <strong>Error:</strong> ${mensaje}
        </div>
    `;
    resultadosContainer.style.display = 'block';
}

// Limpiar recursos al cerrar la página
window.addEventListener('beforeunload', function() {
    detenerCamara();
});
