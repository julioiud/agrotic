// JavaScript principal para AgroTic
document.addEventListener('DOMContentLoaded', function() {
    // Animaciones de entrada para las tarjetas
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });

    // Efecto hover para las tarjetas de características
    const featureCards = document.querySelectorAll('.card');
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        });
    });

    // Contador animado para las estadísticas
    animarContadores();
    
    // Detectar ubicación real
    detectarUbicacionReal();
    
    // Actualizar tiempo en tiempo real
    actualizarTiempoReal();
    
    // Actualizar ubicación periódicamente (cada 5 minutos)
    setInterval(detectarUbicacionReal, 300000);
    
    // Monitorear cambios de ubicación en tiempo real
    monitorearCambiosUbicacion();
    
    // Optimizaciones para móviles
    optimizarParaMoviles();
    
    // Mejorar experiencia del navbar
    mejorarNavbar();
});

function animarContadores() {
    const contadores = document.querySelectorAll('.card h4');
    
    contadores.forEach(contador => {
        const valorFinal = parseInt(contador.textContent);
        if (!isNaN(valorFinal)) {
            animarContador(contador, 0, valorFinal, 2000);
        }
    });
}

function animarContador(elemento, inicio, fin, duracion) {
    const incremento = (fin - inicio) / (duracion / 16);
    let actual = inicio;
    
    const timer = setInterval(() => {
        actual += incremento;
        if (actual >= fin) {
            elemento.textContent = fin;
            clearInterval(timer);
        } else {
            elemento.textContent = Math.floor(actual);
        }
    }, 16);
}

// Función para mostrar notificaciones toast
function mostrarToast(mensaje, tipo = 'info') {
    const toastContainer = document.getElementById('toast-container') || crearToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${tipo === 'error' ? 'danger' : tipo} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${mensaje}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    // Remover el toast del DOM después de que se oculte
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

function crearToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

// Función para validar formularios (si los hay)
function validarFormulario(formulario) {
    const campos = formulario.querySelectorAll('input[required], select[required], textarea[required]');
    let valido = true;
    
    campos.forEach(campo => {
        if (!campo.value.trim()) {
            campo.classList.add('is-invalid');
            valido = false;
        } else {
            campo.classList.remove('is-invalid');
        }
    });
    
    return valido;
}

// Función para limpiar formularios
function limpiarFormulario(formulario) {
    formulario.reset();
    const campos = formulario.querySelectorAll('.is-invalid');
    campos.forEach(campo => campo.classList.remove('is-invalid'));
}

// Detectar ubicación real usando Geolocation API
function detectarUbicacionReal() {
    const locationIndicator = document.getElementById('locationIndicator');
    if (!locationIndicator) return;
    
    // Verificar si el navegador soporta geolocalización
    if (!navigator.geolocation) {
        mostrarUbicacionFallback();
        return;
    }
    
    // Mostrar estado de carga
    const icono = locationIndicator.querySelector('.fa-crosshairs');
    if (icono) {
        icono.classList.add('fa-spin');
    }
    
    // Opciones para la geolocalización
    const opciones = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutos
    };
    
    // Solicitar ubicación
    navigator.geolocation.getCurrentPosition(
        function(posicion) {
            // Éxito: obtener coordenadas
            const lat = posicion.coords.latitude;
            const lng = posicion.coords.longitude;
            const precision = posicion.coords.accuracy;
            
            // Determinar ubicación basada en coordenadas
            const ubicacion = determinarUbicacionPorCoordenadas(lat, lng);
            
            // Actualizar interfaz
            actualizarUbicacionEnInterfaz(ubicacion, lat, lng, precision);
            
            // Guardar ubicación para uso posterior
            localStorage.setItem('agrotic_ubicacion', JSON.stringify({
                lat: lat,
                lng: lng,
                ubicacion: ubicacion,
                timestamp: Date.now()
            }));
            
        },
        function(error) {
            // Error: usar ubicación fallback
            console.warn('Error de geolocalización:', error.message);
            mostrarUbicacionFallback();
        },
        opciones
    );
}

// Determinar ubicación basada en coordenadas
function determinarUbicacionPorCoordenadas(lat, lng) {
    // Coordenadas aproximadas de Lorica, Córdoba
    const loricaLat = 9.2419;
    const loricaLng = -75.8136;
    
    // Calcular distancia aproximada
    const distancia = calcularDistancia(lat, lng, loricaLat, loricaLng);
    
    // Si está cerca de Lorica (dentro de 50km), usar Lorica
    if (distancia < 50) {
        return {
            municipio: 'Lorica',
            departamento: 'Córdoba',
            region: 'Costa Caribe',
            distancia: Math.round(distancia)
        };
    }
    
    // Si está en Córdoba pero no en Lorica
    if (lat >= 7.5 && lat <= 9.5 && lng >= -76.5 && lng <= -75.0) {
        return {
            municipio: 'Córdoba',
            departamento: 'Córdoba',
            region: 'Costa Caribe',
            distancia: Math.round(distancia)
        };
    }
    
    // Si está en Colombia pero fuera de Córdoba
    if (lat >= 4.0 && lat <= 12.0 && lng >= -79.0 && lng <= -66.0) {
        return {
            municipio: 'Colombia',
            departamento: 'Colombia',
            region: 'Nacional',
            distancia: Math.round(distancia)
        };
    }
    
    // Ubicación internacional
    return {
        municipio: 'Internacional',
        departamento: 'Internacional',
        region: 'Global',
        distancia: Math.round(distancia)
    };
}

// Calcular distancia entre dos puntos geográficos (fórmula de Haversine)
function calcularDistancia(lat1, lng1, lat2, lng2) {
    const R = 6371; // Radio de la Tierra en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Actualizar la interfaz con la ubicación real
function actualizarUbicacionEnInterfaz(ubicacion, lat, lng, precision) {
    const locationIndicator = document.getElementById('locationIndicator');
    if (!locationIndicator) return;
    
    // Actualizar texto
    const ubicacionTexto = locationIndicator.querySelector('strong');
    if (ubicacionTexto) {
        ubicacionTexto.textContent = `Ubicación Detectada: ${ubicacion.municipio}, ${ubicacion.departamento}`;
    }
    
    // Actualizar detalles
    const detalles = locationIndicator.querySelector('small');
    if (detalles) {
        detalles.innerHTML = `
            <i class="fas fa-satellite-dish me-1"></i>
            Coordenadas: ${lat.toFixed(4)}°N, ${Math.abs(lng).toFixed(4)}°W | 
            <i class="fas fa-map me-1"></i>
            Precisión: ±${Math.round(precision)}m | 
            <i class="fas fa-thermometer-half me-1"></i>
            Temperatura actual: ${obtenerTemperaturaLocal()}°C
        `;
    }
    
    // Actualizar icono
    const icono = locationIndicator.querySelector('.fa-crosshairs');
    if (icono) {
        icono.classList.remove('fa-spin');
        icono.classList.add('fa-check-circle');
        icono.classList.remove('text-primary');
        icono.classList.add('text-success');
    }
    
    // Mostrar notificación
    mostrarNotificacion(`Ubicación detectada: ${ubicacion.municipio}, ${ubicacion.departamento}`, 'success');
    
    // Mostrar mapa si está disponible
    mostrarMapaUbicacion(lat, lng, ubicacion);
}

// Mostrar ubicación fallback cuando no se puede detectar
function mostrarUbicacionFallback() {
    const locationIndicator = document.getElementById('locationIndicator');
    if (!locationIndicator) return;
    
    // Usar ubicación guardada o fallback
    const ubicacionGuardada = localStorage.getItem('agrotic_ubicacion');
    if (ubicacionGuardada) {
        const datos = JSON.parse(ubicacionGuardada);
        // Verificar si la ubicación guardada no es muy antigua (24 horas)
        if (Date.now() - datos.timestamp < 24 * 60 * 60 * 1000) {
            actualizarUbicacionEnInterfaz(datos.ubicacion, datos.lat, datos.lng, 1000);
            return;
        }
    }
    
    // Fallback a Lorica
    const ubicacionTexto = locationIndicator.querySelector('strong');
    if (ubicacionTexto) {
        ubicacionTexto.textContent = 'Ubicación Detectada: Lorica, Córdoba (Modo Offline)';
    }
    
    const detalles = locationIndicator.querySelector('small');
    if (detalles) {
        detalles.innerHTML = `
            <i class="fas fa-map-marker-alt me-1"></i>
            Coordenadas: 9.2419°N, 75.8136°W | 
            <i class="fas fa-map me-1"></i>
            Altitud: 7 m.s.n.m. | 
            <i class="fas fa-thermometer-half me-1"></i>
            Temperatura actual: 28°C
        `;
    }
    
    const icono = locationIndicator.querySelector('.fa-crosshairs');
    if (icono) {
        icono.classList.remove('fa-spin');
        icono.classList.add('fa-exclamation-triangle');
        icono.classList.remove('text-primary');
        icono.classList.add('text-warning');
    }
    
    mostrarNotificacion('Ubicación detectada en modo offline', 'warning');
}

// Obtener temperatura local simulada basada en ubicación
function obtenerTemperaturaLocal() {
    const ubicacionGuardada = localStorage.getItem('agrotic_ubicacion');
    if (ubicacionGuardada) {
        const datos = JSON.parse(ubicacionGuardada);
        // Temperatura base para Lorica: 28°C
        let temperaturaBase = 28;
        
        // Ajustar temperatura según distancia de Lorica
        if (datos.ubicacion.distancia > 100) {
            temperaturaBase = 25; // Más frío si está lejos
        } else if (datos.ubicacion.distancia < 10) {
            temperaturaBase = 29; // Más cálido si está muy cerca
        }
        
        // Variación aleatoria ±2°C
        return temperaturaBase + Math.floor(Math.random() * 5) - 2;
    }
    
    return 28; // Fallback
}

// Mostrar mapa de ubicación
function mostrarMapaUbicacion(lat, lng, ubicacion) {
    // Crear enlace a Google Maps
    const mapUrl = `https://www.google.com/maps?q=${lat},${lng}&z=15`;
    
    // Agregar botón de mapa si no existe
    const locationIndicator = document.getElementById('locationIndicator');
    if (locationIndicator && !locationIndicator.querySelector('.map-button')) {
        const mapButton = document.createElement('button');
        mapButton.className = 'btn btn-sm btn-outline-light ms-2 map-button';
        mapButton.innerHTML = '<i class="fas fa-map me-1"></i>Ver Mapa';
        mapButton.title = 'Ver ubicación en Google Maps';
        mapButton.onclick = () => window.open(mapUrl, '_blank');
        
        const buttonContainer = locationIndicator.querySelector('.ms-2');
        if (buttonContainer) {
            buttonContainer.appendChild(mapButton);
        }
    }
    
    // Mostrar información adicional en consola para desarrollo
    console.log('Ubicación detectada:', {
        coordenadas: { lat, lng },
        ubicacion: ubicacion,
        mapa: mapUrl
    });
}

// Monitorear cambios de ubicación en tiempo real
function monitorearCambiosUbicacion() {
    if (!navigator.geolocation) return;
    
    // Opciones para el monitoreo
    const opciones = {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 60000 // 1 minuto
    };
    
    // Monitorear cambios de ubicación
    navigator.geolocation.watchPosition(
        function(posicion) {
            const lat = posicion.coords.latitude;
            const lng = posicion.coords.longitude;
            const precision = posicion.coords.accuracy;
            
            // Verificar si la ubicación cambió significativamente
            const ubicacionGuardada = localStorage.getItem('agrotic_ubicacion');
            if (ubicacionGuardada) {
                const datos = JSON.parse(ubicacionGuardada);
                const distancia = calcularDistancia(lat, lng, datos.lat, datos.lng);
                
                // Solo actualizar si se movió más de 1km
                if (distancia > 1) {
                    const nuevaUbicacion = determinarUbicacionPorCoordenadas(lat, lng);
                    actualizarUbicacionEnInterfaz(nuevaUbicacion, lat, lng, precision);
                    
                    // Actualizar localStorage
                    localStorage.setItem('agrotic_ubicacion', JSON.stringify({
                        lat: lat,
                        lng: lng,
                        ubicacion: nuevaUbicacion,
                        timestamp: Date.now()
                    }));
                    
                    // Notificar cambio de ubicación
                    mostrarNotificacion(`Ubicación actualizada: ${nuevaUbicacion.municipio}`, 'info');
                }
            }
        },
        function(error) {
            console.warn('Error en monitoreo de ubicación:', error.message);
        },
        opciones
    );
}

// Optimizaciones específicas para móviles
function optimizarParaMoviles() {
    // Detectar si es dispositivo móvil
    const esMovil = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (esMovil) {
        // Agregar clase móvil al body
        document.body.classList.add('mobile-device');
        
        // Optimizar viewport para iOS
        const viewport = document.querySelector('meta[name="viewport"]');
        if (viewport) {
            viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
        }
        
        // Prevenir zoom en inputs (iOS)
        const inputs = document.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                if (this.style.fontSize !== '16px') {
                    this.style.fontSize = '16px';
                }
            });
        });
        
        // Optimizar scroll suave
        document.documentElement.style.scrollBehavior = 'smooth';
        
        // Mejorar rendimiento de animaciones
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.style.willChange = 'transform';
        });
        
        // Optimizar geolocalización para móviles
        if (navigator.geolocation) {
            // Usar configuración más agresiva para móviles
            const opcionesMovil = {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 60000 // 1 minuto
            };
            
            // Reemplazar configuración de geolocalización
            window.geolocationOptions = opcionesMovil;
        }
        
        // Agregar soporte para gestos táctiles
        agregarSoporteGestos();
        
        // Optimizar imágenes para móviles
        optimizarImagenesMoviles();
        
        // Configurar notificaciones push (si está disponible)
        configurarNotificacionesPush();
        
        console.log('Optimizaciones móviles aplicadas');
    }
}

// Agregar soporte para gestos táctiles
function agregarSoporteGestos() {
    let startX, startY, endX, endY;
    
    document.addEventListener('touchstart', function(e) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    });
    
    document.addEventListener('touchend', function(e) {
        endX = e.changedTouches[0].clientX;
        endY = e.changedTouches[0].clientY;
        
        const diffX = startX - endX;
        const diffY = startY - endY;
        
        // Swipe izquierda (navegar siguiente)
        if (Math.abs(diffX) > Math.abs(diffY) && diffX > 50) {
            const nextLink = document.querySelector('.navbar-nav .nav-link.active').nextElementSibling;
            if (nextLink && nextLink.tagName === 'A') {
                nextLink.click();
            }
        }
        
        // Swipe derecha (navegar anterior)
        if (Math.abs(diffX) > Math.abs(diffY) && diffX < -50) {
            const prevLink = document.querySelector('.navbar-nav .nav-link.active').previousElementSibling;
            if (prevLink && prevLink.tagName === 'A') {
                prevLink.click();
            }
        }
        
        // Swipe arriba (scroll rápido)
        if (Math.abs(diffY) > Math.abs(diffX) && diffY > 50) {
            window.scrollBy(0, -200);
        }
        
        // Swipe abajo (scroll rápido)
        if (Math.abs(diffY) > Math.abs(diffX) && diffY < -50) {
            window.scrollBy(0, 200);
        }
    });
}

// Optimizar imágenes para móviles
function optimizarImagenesMoviles() {
    const imagenes = document.querySelectorAll('img');
    imagenes.forEach(img => {
        // Agregar lazy loading
        img.setAttribute('loading', 'lazy');
        
        // Optimizar tamaño según pantalla
        if (window.innerWidth < 768) {
            img.style.maxWidth = '100%';
            img.style.height = 'auto';
        }
    });
}

// Configurar notificaciones push para móviles
function configurarNotificacionesPush() {
    if ('Notification' in window && 'serviceWorker' in navigator) {
        // Solicitar permisos de notificación
        if (Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    console.log('Permisos de notificación concedidos');
                    
                    // Mostrar notificación de bienvenida
                    new Notification('AgroTic', {
                        body: '¡Bienvenido! Recibirás alertas agrícolas importantes.',
                        icon: '/static/img/logo.png',
                        tag: 'welcome'
                    });
                }
            });
        }
    }
}

// Función para detectar orientación del dispositivo
function detectarOrientacion() {
    const orientacion = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
    document.body.setAttribute('data-orientation', orientacion);
    
    // Ajustar layout según orientación
    if (orientacion === 'landscape') {
        document.body.classList.add('landscape-mode');
        document.body.classList.remove('portrait-mode');
    } else {
        document.body.classList.add('portrait-mode');
        document.body.classList.remove('landscape-mode');
    }
}

// Escuchar cambios de orientación
window.addEventListener('orientationchange', function() {
    setTimeout(detectarOrientacion, 100);
});

// Detectar orientación inicial
detectarOrientacion();

// Mejorar experiencia del navbar
function mejorarNavbar() {
    // Cerrar navbar móvil al hacer clic en un enlace
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (navbarCollapse.classList.contains('show')) {
                const bsCollapse = new bootstrap.Collapse(navbarCollapse, {
                    toggle: false
                });
                bsCollapse.hide();
            }
        });
    });
    
    // Agregar efecto de scroll al navbar
    let lastScrollTop = 0;
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            // Scrolling down - ocultar navbar
            navbar.style.transform = 'translateY(-100%)';
        } else {
            // Scrolling up - mostrar navbar
            navbar.style.transform = 'translateY(0)';
        }
        
        lastScrollTop = scrollTop;
    });
    
    // Agregar clase activa según la página actual
    const currentPath = window.location.pathname;
    const navLinks2 = document.querySelectorAll('.navbar-nav .nav-link');
    
    navLinks2.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
    
    // Si estamos en la página principal, activar el enlace de inicio
    if (currentPath === '/' || currentPath === '/index.html') {
        const homeLink = document.querySelector('.navbar-nav .nav-link[href="/"]');
        if (homeLink) {
            homeLink.classList.add('active');
        }
    }
    
    // Agregar animación de entrada a los enlaces del navbar
    navLinks2.forEach((link, index) => {
        link.style.opacity = '0';
        link.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            link.style.transition = 'all 0.3s ease';
            link.style.opacity = '1';
            link.style.transform = 'translateY(0)';
        }, index * 100);
    });
    
    // Mejorar accesibilidad del navbar
    const navbarToggler = document.querySelector('.navbar-toggler');
    if (navbarToggler) {
        navbarToggler.addEventListener('click', function() {
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', !isExpanded);
        });
    }
    
    // Agregar indicador de página activa con animación
    const activeLink = document.querySelector('.navbar-nav .nav-link.active');
    if (activeLink) {
        activeLink.style.position = 'relative';
        activeLink.style.overflow = 'hidden';
        
        // Efecto de brillo
        const shine = document.createElement('div');
        shine.style.position = 'absolute';
        shine.style.top = '0';
        shine.style.left = '-100%';
        shine.style.width = '100%';
        shine.style.height = '100%';
        shine.style.background = 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)';
        shine.style.animation = 'shine 3s infinite';
        activeLink.appendChild(shine);
    }
}

// Actualizar tiempo en tiempo real
function actualizarTiempoReal() {
    const lastUpdateElement = document.getElementById('lastUpdate');
    if (lastUpdateElement) {
        let minutos = 2;
        
        setInterval(() => {
            minutos++;
            if (minutos === 1) {
                lastUpdateElement.textContent = 'hace 1 minuto';
            } else if (minutos < 60) {
                lastUpdateElement.textContent = `hace ${minutos} minutos`;
            } else {
                const horas = Math.floor(minutos / 60);
                const minsRestantes = minutos % 60;
                if (minsRestantes === 0) {
                    lastUpdateElement.textContent = `hace ${horas} hora${horas > 1 ? 's' : ''}`;
                } else {
                    lastUpdateElement.textContent = `hace ${horas}h ${minsRestantes}m`;
                }
            }
        }, 60000); // Actualizar cada minuto
    }
    
    // Simular cambios en temperatura
    const tempElement = document.querySelector('.fa-thermometer-half');
    if (tempElement) {
        setInterval(() => {
            const temperatura = document.querySelector('.fa-thermometer-half').parentElement;
            if (temperatura) {
                const tempActual = parseInt(temperatura.textContent.match(/\d+/)[0]);
                const nuevaTemp = tempActual + Math.floor(Math.random() * 3) - 1; // ±1°C
                temperatura.innerHTML = temperatura.innerHTML.replace(/\d+°C/, `${nuevaTemp}°C`);
            }
        }, 300000); // Cambiar cada 5 minutos
    }
}
