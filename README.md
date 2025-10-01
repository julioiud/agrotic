# 🌱 AgroTic - Asistente Agrícola Inteligente

AgroTic es una plataforma web que funciona como un asistente agrícola inteligente, proporcionando herramientas accesibles para proteger cultivos, optimizar siembras y mitigar riesgos climáticos.

## 🚀 Características Principales

- **🔬 Scanner Inteligente**: Diagnóstico de enfermedades mediante análisis de imágenes y texto
- **📅 Calendario Agronómico**: Notificaciones sobre fechas óptimas para siembra y cosecha
- **⚠️ Sistema de Alertas**: Alertas tempranas sobre inundaciones, sequías y condiciones climáticas
- **🌱 Recomendaciones Territoriales**: Análisis inteligente para recomendar cultivos viables

## 🛠️ Tecnologías Utilizadas

- **Backend**: Python 3.9+ con Flask
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Estilos**: Bootstrap 5.1.3
- **Iconos**: Font Awesome 6.0.0
- **Servidor**: Gunicorn

## 📋 Requisitos del Sistema

- Python 3.9 o superior
- pip (gestor de paquetes de Python)
- Git

## 🚀 Instalación y Ejecución

### Desarrollo Local

1. **Clonar el repositorio**:
   ```bash
   git clone <url-del-repositorio>
   cd agroticapp
   ```

2. **Instalar dependencias**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Ejecutar la aplicación**:
   ```bash
   python main.py
   ```

4. **Acceder a la aplicación**:
   Abrir navegador en `http://localhost:5000`

### Despliegue en Render

1. **Conectar repositorio** a Render
2. **Configurar servicio web** con:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn main:app`
   - Python Version: `3.9.18`

## 📁 Estructura del Proyecto

```
agroticapp/
├── main.py                 # Aplicación Flask principal
├── requirements.txt        # Dependencias de Python
├── render.yaml            # Configuración de Render
├── .gitignore             # Archivos a ignorar en Git
├── templates/             # Plantillas HTML
│   ├── index.html
│   ├── calendario.html
│   ├── alertas.html
│   ├── recomendaciones.html
│   └── diagnostico.html
├── static/                # Archivos estáticos
│   ├── css/               # Hojas de estilo
│   ├── js/                # Scripts JavaScript
│   └── img/               # Imágenes
└── README.md              # Este archivo
```

## 🌍 Región de Enfoque

La aplicación está configurada específicamente para el **Departamento de Córdoba, Colombia**, incluyendo:

- **Municipios**: Montería, Sahagún, Ciénaga de Oro, Cereté, Lorica
- **Cultivos**: Maíz, Yuca, Plátano, Arroz, Ñame
- **Zonas**: Valle del Sinú, Montes de María, Costa Norte

## 🔧 Funcionalidades por Módulo

### 1. Scanner Inteligente
- Captura de imágenes con cámara
- Subida de archivos desde dispositivo
- Análisis de síntomas por texto
- Diagnóstico de enfermedades y plagas

### 2. Calendario Agronómico
- Cronogramas por cultivo
- Fases de crecimiento
- Notificaciones de actividades
- Recomendaciones regionales

### 3. Sistema de Alertas
- Alertas de inundaciones
- Alertas de sequías
- Condiciones climáticas adversas
- Monitoreo en tiempo real

### 4. Recomendaciones Territoriales
- Análisis geográfico
- Viabilidad de cultivos
- Datos de mercado
- Optimización de decisiones

## 📞 Soporte

Para soporte técnico o consultas sobre el proyecto, contactar al equipo de desarrollo.

## 📄 Licencia

Este proyecto está desarrollado para fines educativos y de investigación agrícola.
