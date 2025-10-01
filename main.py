from flask import Flask, render_template, jsonify, request
from datetime import datetime, timedelta
import random
import json
import os
import base64
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'static/uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Crear directorio de uploads si no existe
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Datos simulados para cultivos típicos de Córdoba, Colombia
CULTIVOS_DATA = {
    'maiz': {
        'nombre': 'Maíz',
        'ciclo_dias': 90,
        'region': 'Valle del Sinú, Costa Norte',
        'fases': {
            'siembra': {'duracion': 5, 'descripcion': 'Preparación del suelo y siembra de semillas'},
            'germinacion': {'duracion': 8, 'descripcion': 'Germinación y emergencia de plántulas'},
            'crecimiento': {'duracion': 35, 'descripcion': 'Crecimiento vegetativo y desarrollo de hojas'},
            'floracion': {'duracion': 12, 'descripcion': 'Floración masculina y femenina'},
            'fructificacion': {'duracion': 25, 'descripcion': 'Desarrollo de mazorcas y granos'},
            'cosecha': {'duracion': 5, 'descripcion': 'Cosecha de mazorcas maduras'}
        }
    },
    'yuca': {
        'nombre': 'Yuca',
        'ciclo_dias': 300,
        'region': 'Zonas bajas del Sinú, Cereté',
        'fases': {
            'siembra': {'duracion': 10, 'descripcion': 'Preparación del suelo y siembra de estacas'},
            'establecimiento': {'duracion': 30, 'descripcion': 'Enraizamiento y establecimiento'},
            'crecimiento': {'duracion': 120, 'descripcion': 'Crecimiento vegetativo y desarrollo foliar'},
            'tuberizacion': {'duracion': 90, 'descripcion': 'Formación y desarrollo de raíces'},
            'maduracion': {'duracion': 50, 'descripcion': 'Maduración de raíces tuberosas'},
            'cosecha': {'duracion': 0, 'descripcion': 'Cosecha de raíces'}
        }
    },
    'platano': {
        'nombre': 'Plátano',
        'ciclo_dias': 365,
        'region': 'Zonas húmedas, Lorica, Montería',
        'fases': {
            'siembra': {'duracion': 15, 'descripcion': 'Preparación del suelo y siembra de cormos'},
            'establecimiento': {'duracion': 45, 'descripcion': 'Enraizamiento y brotación'},
            'crecimiento': {'duracion': 150, 'descripcion': 'Desarrollo vegetativo y formación de pseudotallo'},
            'floracion': {'duracion': 30, 'descripcion': 'Floración y formación del racimo'},
            'desarrollo': {'duracion': 90, 'descripcion': 'Desarrollo de frutos'},
            'cosecha': {'duracion': 35, 'descripcion': 'Cosecha del racimo'}
        }
    },
    'arroz': {
        'nombre': 'Arroz',
        'ciclo_dias': 120,
        'region': 'Costa Norte, zonas inundables',
        'fases': {
            'preparacion': {'duracion': 10, 'descripcion': 'Preparación del suelo y nivelación'},
            'siembra': {'duracion': 5, 'descripcion': 'Siembra directa o trasplante'},
            'germinacion': {'duracion': 7, 'descripcion': 'Germinación y emergencia'},
            'crecimiento': {'duracion': 50, 'descripcion': 'Crecimiento vegetativo y macollamiento'},
            'floracion': {'duracion': 15, 'descripcion': 'Floración y fecundación'},
            'madurez': {'duracion': 33, 'descripcion': 'Maduración de granos'},
            'cosecha': {'duracion': 0, 'descripcion': 'Cosecha de granos'}
        }
    },
    'name': {
        'nombre': 'Ñame',
        'ciclo_dias': 240,
        'region': 'Zonas altas, Sahagún, Ciénaga de Oro',
        'fases': {
            'siembra': {'duracion': 8, 'descripcion': 'Preparación del suelo y siembra de trozos'},
            'establecimiento': {'duracion': 20, 'descripcion': 'Enraizamiento y brotación'},
            'crecimiento': {'duracion': 100, 'descripcion': 'Crecimiento vegetativo y desarrollo de hojas'},
            'tuberizacion': {'duracion': 80, 'descripcion': 'Formación de tubérculos'},
            'maduracion': {'duracion': 32, 'descripcion': 'Maduración de tubérculos'},
            'cosecha': {'duracion': 0, 'descripcion': 'Cosecha de tubérculos'}
        }
    }
}

# Datos simulados para alertas climáticas específicas de Córdoba, Colombia
def generar_alertas_simuladas():
    alertas = []
    
    # Alertas específicas para la región de Córdoba, Colombia
    alertas_cordoba = [
        {
            'tipo': 'inundacion',
            'mensaje': '🚨 ALERTA CRÍTICA DE INUNDACIÓN: Río Sinú en nivel de emergencia. Evacuar cultivos de zonas bajas inmediatamente.',
            'severidad': 'alta',
            'ubicacion': 'Bajo Sinú, Lorica',
            'nivel_agua': 'crítico',
            'zona_afectada': 'Bajo Sinú',
            'cultivos_riesgo': ['arroz', 'yuca', 'plátano'],
            'accion_recomendada': 'Evacuación inmediata de cultivos'
        },
        {
            'tipo': 'sequia',
            'mensaje': '🔥 ALERTA DE SEQUÍA EXTREMA: 18 días sin lluvia. Implementar riego de emergencia en cultivos prioritarios.',
            'severidad': 'alta',
            'ubicacion': 'Montes de María, Córdoba',
            'dias_sin_lluvia': '18 días',
            'humedad_suelo': 'crítica',
            'cultivos_afectados': ['maíz', 'frijol', 'sorgo'],
            'accion_recomendada': 'Riego de emergencia'
        },
        {
            'tipo': 'inundacion',
            'mensaje': '⚠️ RIESGO DE INUNDACIÓN: Ciénaga de Lorica con nivel alto. Proteger cultivos de zonas ribereñas.',
            'severidad': 'media',
            'ubicacion': 'Ciénaga de Lorica',
            'nivel_agua': 'alto',
            'zona_afectada': 'Ciénaga de Lorica',
            'cultivos_riesgo': ['arroz', 'yuca'],
            'accion_recomendada': 'Protección de cultivos'
        },
        {
            'tipo': 'sequia',
            'mensaje': '🌵 SEQUÍA MODERADA: 12 días sin lluvia en Valle del Sinú. Monitorear humedad del suelo.',
            'severidad': 'media',
            'ubicacion': 'Valle del Sinú',
            'dias_sin_lluvia': '12 días',
            'humedad_suelo': 'baja',
            'cultivos_afectados': ['maíz', 'sorgo'],
            'accion_recomendada': 'Monitoreo intensivo'
        },
        {
            'tipo': 'lluvia',
            'mensaje': '🌧️ LLUVIAS INTENSAS: 60mm esperados en 4 horas. Proteger cultivos sensibles a encharcamiento.',
            'severidad': 'media',
            'ubicacion': 'Montería y alrededores',
            'precipitacion_esperada': '60mm',
            'duracion': '4 horas',
            'cultivos_afectados': ['tomate', 'pimiento'],
            'accion_recomendada': 'Protección contra encharcamiento'
        },
        {
            'tipo': 'temperatura',
            'mensaje': '🌡️ OLA DE CALOR: Temperaturas superiores a 40°C. Riesgo de estrés térmico severo.',
            'severidad': 'alta',
            'ubicacion': 'Todo el departamento',
            'temperatura_max': '40°C',
            'riesgo_termico': 'crítico',
            'cultivos_vulnerables': ['tomate', 'pimiento', 'lechuga'],
            'accion_recomendada': 'Riego frecuente y sombreado'
        },
        {
            'tipo': 'humedad',
            'mensaje': '💧 HUMEDAD CRÍTICA: 90% de humedad relativa. Alto riesgo de enfermedades fúngicas.',
            'severidad': 'media',
            'ubicacion': 'Zonas bajas del Sinú',
            'humedad_relativa': '90%',
            'riesgo_fungico': 'muy alto',
            'enfermedades_probables': ['roya', 'mildiu', 'antracnosis'],
            'accion_recomendada': 'Aplicación preventiva de fungicidas'
        }
    ]
    
    # Generar alertas aleatorias basadas en las condiciones de Córdoba
    for i in range(random.randint(3, 6)):
        alerta_base = random.choice(alertas_cordoba)
        fecha = datetime.now() + timedelta(days=random.randint(-2, 2))
        
        # Crear la alerta con todos los campos necesarios
        alerta = {
            'id': i + 1,
            'tipo': alerta_base['tipo'],
            'mensaje': alerta_base['mensaje'],
            'severidad': alerta_base['severidad'],
            'ubicacion': alerta_base['ubicacion'],
            'fecha': fecha.strftime('%Y-%m-%d'),
            'hora': fecha.strftime('%H:%M'),
            'activa': random.choice([True, False]),
            'region': 'Córdoba, Colombia'
        }
        
        # Añadir campos específicos según el tipo de alerta
        if 'nivel_agua' in alerta_base:
            alerta['nivel_agua'] = alerta_base['nivel_agua']
        if 'dias_sin_lluvia' in alerta_base:
            alerta['dias_sin_lluvia'] = alerta_base['dias_sin_lluvia']
        if 'humedad_suelo' in alerta_base:
            alerta['humedad_suelo'] = alerta_base['humedad_suelo']
        if 'cultivos_riesgo' in alerta_base:
            alerta['cultivos_riesgo'] = alerta_base['cultivos_riesgo']
        if 'cultivos_afectados' in alerta_base:
            alerta['cultivos_afectados'] = alerta_base['cultivos_afectados']
        if 'accion_recomendada' in alerta_base:
            alerta['accion_recomendada'] = alerta_base['accion_recomendada']
        if 'precipitacion_esperada' in alerta_base:
            alerta['precipitacion_esperada'] = alerta_base['precipitacion_esperada']
        if 'duracion' in alerta_base:
            alerta['duracion'] = alerta_base['duracion']
        if 'temperatura_max' in alerta_base:
            alerta['temperatura_max'] = alerta_base['temperatura_max']
        if 'riesgo_termico' in alerta_base:
            alerta['riesgo_termico'] = alerta_base['riesgo_termico']
        if 'cultivos_vulnerables' in alerta_base:
            alerta['cultivos_vulnerables'] = alerta_base['cultivos_vulnerables']
        if 'humedad_relativa' in alerta_base:
            alerta['humedad_relativa'] = alerta_base['humedad_relativa']
        if 'riesgo_fungico' in alerta_base:
            alerta['riesgo_fungico'] = alerta_base['riesgo_fungico']
        if 'enfermedades_probables' in alerta_base:
            alerta['enfermedades_probables'] = alerta_base['enfermedades_probables']
        
        alertas.append(alerta)
    
    return alertas

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/calendario')
def calendario():
    return render_template('calendario.html', cultivos=CULTIVOS_DATA)

@app.route('/alertas')
def alertas():
    alertas_data = generar_alertas_simuladas()
    return render_template('alertas.html', alertas=alertas_data)

@app.route('/api/calendario/<cultivo>')
def api_calendario_cultivo(cultivo):
    if cultivo not in CULTIVOS_DATA:
        return jsonify({'error': 'Cultivo no encontrado'}), 404
    
    cultivo_data = CULTIVOS_DATA[cultivo]
    fecha_inicio = datetime.now()
    
    calendario = []
    fecha_actual = fecha_inicio
    
    for fase, info in cultivo_data['fases'].items():
        calendario.append({
            'fase': fase,
            'nombre': info['descripcion'],
            'fecha_inicio': fecha_actual.strftime('%Y-%m-%d'),
            'fecha_fin': (fecha_actual + timedelta(days=info['duracion'])).strftime('%Y-%m-%d'),
            'duracion_dias': info['duracion']
        })
        fecha_actual += timedelta(days=info['duracion'])
    
    return jsonify({
        'cultivo': cultivo_data['nombre'],
        'ciclo_total': cultivo_data['ciclo_dias'],
        'region': cultivo_data['region'],
        'calendario': calendario
    })

@app.route('/api/alertas')
def api_alertas():
    return jsonify(generar_alertas_simuladas())

@app.route('/api/alertas/<int:alerta_id>/toggle', methods=['POST'])
def toggle_alerta(alerta_id):
    # Simulación de toggle de alerta
    return jsonify({'success': True, 'message': f'Alerta {alerta_id} actualizada'})

# Módulo 3: Recomendación de Cultivos
@app.route('/recomendaciones')
def recomendaciones():
    return render_template('recomendaciones.html')

@app.route('/api/analisis-geografico')
def api_analisis_geografico():
    # Simulación de análisis geográfico para Lorica, Córdoba
    analisis = {
        'ubicacion': {
            'municipio': 'Lorica',
            'departamento': 'Córdoba',
            'coordenadas': {'lat': 9.2419, 'lng': -75.8136},
            'altitud': 7
        },
        'suelo': {
            'tipo': 'Franco arcilloso',
            'ph': 6.2,
            'materia_organica': 'Alta (4.2%)',
            'drenaje': 'Bueno',
            'profundidad': 'Media (60-80 cm)'
        },
        'clima': {
            'temperatura_promedio': 28.5,
            'humedad_relativa': 78,
            'precipitacion_anual': 1200,
            'epoca_lluvias': 'Abril - Noviembre',
            'epoca_sequia': 'Diciembre - Marzo'
        },
        'topografia': {
            'relieve': 'Plano',
            'pendiente': '0-2%',
            'riesgo_inundacion': 'Alto',
            'drenaje_natural': 'Bueno'
        }
    }
    return jsonify(analisis)

@app.route('/api/recomendaciones-cultivos')
def api_recomendaciones_cultivos():
    # Motor de recomendación basado en análisis geográfico
    cultivos_recomendados = [
        {
            'cultivo': 'Arroz',
            'indice_viabilidad': 95,
            'razones': [
                'Suelo franco arcilloso ideal para arroz',
                'Temperatura promedio óptima (28.5°C)',
                'Precipitación anual adecuada (1200mm)',
                'Zona de humedales naturales'
            ],
            'rentabilidad': 'Alta',
            'mercado': 'Excelente demanda local y nacional',
            'riesgos': ['Inundaciones', 'Precios volátiles'],
            'epoca_siembra': 'Abril - Mayo',
            'rendimiento_esperado': '6-8 ton/ha'
        },
        {
            'cultivo': 'Plátano',
            'indice_viabilidad': 88,
            'razones': [
                'Clima tropical húmedo perfecto',
                'Suelo con buena materia orgánica',
                'Temperatura constante todo el año',
                'Mercado estable y rentable'
            ],
            'rentabilidad': 'Alta',
            'mercado': 'Demanda constante nacional e internacional',
            'riesgos': ['Vientos fuertes', 'Sigatoka negra'],
            'epoca_siembra': 'Todo el año',
            'rendimiento_esperado': '25-30 ton/ha'
        },
        {
            'cultivo': 'Maíz',
            'indice_viabilidad': 82,
            'razones': [
                'Suelo franco arcilloso adecuado',
                'Temperatura favorable para crecimiento',
                'Ciclo corto permite rotaciones',
                'Mercado local estable'
            ],
            'rentabilidad': 'Media',
            'mercado': 'Buena demanda para consumo local',
            'riesgos': ['Sequías ocasionales', 'Plagas'],
            'epoca_siembra': 'Marzo - Abril',
            'rendimiento_esperado': '4-6 ton/ha'
        },
        {
            'cultivo': 'Yuca',
            'indice_viabilidad': 75,
            'razones': [
                'Adaptable a diferentes tipos de suelo',
                'Resistente a sequías',
                'Bajo costo de producción',
                'Mercado para procesamiento'
            ],
            'rentabilidad': 'Media',
            'mercado': 'Demanda para industria alimentaria',
            'riesgos': ['Enfermedades virales', 'Bajo precio'],
            'epoca_siembra': 'Mayo - Junio',
            'rendimiento_esperado': '15-20 ton/ha'
        },
        {
            'cultivo': 'Ñame',
            'indice_viabilidad': 65,
            'razones': [
                'Suelo adecuado para tubérculos',
                'Clima tropical favorable',
                'Mercado nicho con buen precio',
                'Resistente a plagas'
            ],
            'rentabilidad': 'Media-Alta',
            'mercado': 'Mercado especializado',
            'riesgos': ['Mano de obra intensiva', 'Mercado limitado'],
            'epoca_siembra': 'Marzo - Abril',
            'rendimiento_esperado': '8-12 ton/ha'
        }
    ]
    
    # Ordenar por índice de viabilidad
    cultivos_recomendados.sort(key=lambda x: x['indice_viabilidad'], reverse=True)
    
    return jsonify({
        'recomendaciones': cultivos_recomendados,
        'analisis_fecha': datetime.now().strftime('%Y-%m-%d %H:%M'),
        'ubicacion': 'Lorica, Córdoba'
    })

@app.route('/api/datos-mercado/<cultivo>')
def api_datos_mercado(cultivo):
    # Simulación de datos de mercado para cada cultivo
    datos_mercado = {
        'arroz': {
            'precio_actual': 2800,  # pesos por kg
            'tendencia': 'Estable',
            'demanda': 'Alta',
            'oferta': 'Media',
            'precio_historico': {
                'enero': 2750, 'febrero': 2800, 'marzo': 2850,
                'abril': 2800, 'mayo': 2750, 'junio': 2700
            },
            'mercados_principales': ['Montería', 'Cartagena', 'Barranquilla'],
            'exportacion': 'Limitada'
        },
        'platano': {
            'precio_actual': 1200,
            'tendencia': 'Al alza',
            'demanda': 'Muy Alta',
            'oferta': 'Media',
            'precio_historico': {
                'enero': 1100, 'febrero': 1150, 'marzo': 1200,
                'abril': 1250, 'mayo': 1200, 'junio': 1180
            },
            'mercados_principales': ['Bogotá', 'Medellín', 'Cali'],
            'exportacion': 'Activa'
        },
        'maiz': {
            'precio_actual': 1800,
            'tendencia': 'Estable',
            'demanda': 'Media',
            'oferta': 'Alta',
            'precio_historico': {
                'enero': 1750, 'febrero': 1800, 'marzo': 1850,
                'abril': 1800, 'mayo': 1750, 'junio': 1700
            },
            'mercados_principales': ['Montería', 'Sincelejo', 'Cartagena'],
            'exportacion': 'No'
        },
        'yuca': {
            'precio_actual': 800,
            'tendencia': 'A la baja',
            'demanda': 'Media',
            'oferta': 'Alta',
            'precio_historico': {
                'enero': 850, 'febrero': 800, 'marzo': 750,
                'abril': 800, 'mayo': 850, 'junio': 800
            },
            'mercados_principales': ['Montería', 'Cartagena'],
            'exportacion': 'No'
        },
        'name': {
            'precio_actual': 2500,
            'tendencia': 'Al alza',
            'demanda': 'Media',
            'oferta': 'Baja',
            'precio_historico': {
                'enero': 2300, 'febrero': 2400, 'marzo': 2500,
                'abril': 2600, 'mayo': 2500, 'junio': 2400
            },
            'mercados_principales': ['Bogotá', 'Medellín'],
            'exportacion': 'Limitada'
        }
    }
    
    if cultivo in datos_mercado:
        return jsonify(datos_mercado[cultivo])
    else:
        return jsonify({'error': 'Cultivo no encontrado'}), 404

# Módulo 1: Diagnóstico por IA
@app.route('/diagnostico')
def diagnostico():
    return render_template('diagnostico.html')

# Base de conocimiento de enfermedades simulada
ENFERMEDADES_DATA = {
    'maiz': {
        'enfermedades': [
            {
                'nombre': 'Roya del Maíz',
                'nombre_cientifico': 'Puccinia sorghi',
                'sintomas': ['Manchas amarillas en hojas', 'Pústulas de color naranja', 'Defoliación prematura'],
                'tratamiento_organico': 'Aplicar extracto de neem y azufre',
                'tratamiento_quimico': 'Fungicida a base de azoxistrobina',
                'prevencion': 'Rotación de cultivos y eliminación de residuos',
                'confianza': 92
            },
            {
                'nombre': 'Carbón del Maíz',
                'nombre_cientifico': 'Ustilago maydis',
                'sintomas': ['Agallas en tallos y hojas', 'Esporas negras', 'Deformación de mazorcas'],
                'tratamiento_organico': 'Eliminación manual de agallas infectadas',
                'tratamiento_quimico': 'Fungicida sistémico',
                'prevencion': 'Uso de semillas certificadas',
                'confianza': 88
            }
        ]
    },
    'arroz': {
        'enfermedades': [
            {
                'nombre': 'Tizón del Arroz',
                'nombre_cientifico': 'Pyricularia oryzae',
                'sintomas': ['Lesiones ovaladas en hojas', 'Centro gris con bordes marrones', 'Pérdida de granos'],
                'tratamiento_organico': 'Aplicar caldo sulfocálcico',
                'tratamiento_quimico': 'Fungicida a base de triciclazol',
                'prevencion': 'Control de humedad y ventilación',
                'confianza': 95
            },
            {
                'nombre': 'Mancha Parda',
                'nombre_cientifico': 'Cochliobolus miyabeanus',
                'sintomas': ['Manchas marrones en hojas', 'Amarillamiento progresivo', 'Reducción de rendimiento'],
                'tratamiento_organico': 'Aplicar extracto de cola de caballo',
                'tratamiento_quimico': 'Fungicida a base de propiconazol',
                'prevencion': 'Drenaje adecuado del suelo',
                'confianza': 87
            }
        ]
    },
    'platano': {
        'enfermedades': [
            {
                'nombre': 'Sigatoka Negra',
                'nombre_cientifico': 'Mycosphaerella fijiensis',
                'sintomas': ['Manchas negras en hojas', 'Amarillamiento prematuro', 'Reducción del tamaño del racimo'],
                'tratamiento_organico': 'Podas sanitarias y eliminación de hojas afectadas',
                'tratamiento_quimico': 'Fungicida sistémico a base de azoxistrobina',
                'prevencion': 'Manejo de sombra y ventilación',
                'confianza': 94
            },
            {
                'nombre': 'Mal de Panamá',
                'nombre_cientifico': 'Fusarium oxysporum f. sp. cubense',
                'sintomas': ['Amarillamiento de hojas', 'Marchitamiento progresivo', 'Muerte de la planta'],
                'tratamiento_organico': 'Uso de variedades resistentes',
                'tratamiento_quimico': 'No hay tratamiento químico efectivo',
                'prevencion': 'Uso de material vegetal sano',
                'confianza': 96
            }
        ]
    }
}

@app.route('/api/diagnostico-imagen', methods=['POST'])
def diagnostico_imagen():
    try:
        data = request.get_json()
        
        if 'imagen' not in data:
            return jsonify({'error': 'No se proporcionó imagen'}), 400
        
        # Simular procesamiento de IA
        imagen_base64 = data['imagen']
        cultivo_detectado = data.get('cultivo', 'maiz')
        
        # Simular análisis de IA (delay para realismo)
        import time
        time.sleep(2)  # Simular procesamiento
        
        # Obtener enfermedades del cultivo
        enfermedades_cultivo = ENFERMEDADES_DATA.get(cultivo_detectado, ENFERMEDADES_DATA['maiz'])
        
        # Simular diagnóstico aleatorio pero realista
        enfermedad_detectada = random.choice(enfermedades_cultivo['enfermedades'])
        
        # Simular nivel de confianza
        confianza = random.randint(85, 98)
        
        resultado = {
            'diagnostico': enfermedad_detectada['nombre'],
            'nombre_cientifico': enfermedad_detectada['nombre_cientifico'],
            'confianza': confianza,
            'sintomas_detectados': random.sample(enfermedad_detectada['sintomas'], 
                                                min(2, len(enfermedad_detectada['sintomas']))),
            'tratamiento_organico': enfermedad_detectada['tratamiento_organico'],
            'tratamiento_quimico': enfermedad_detectada['tratamiento_quimico'],
            'prevencion': enfermedad_detectada['prevencion'],
            'cultivo': cultivo_detectado,
            'fecha_analisis': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'ubicacion': 'Lorica, Córdoba'
        }
        
        return jsonify(resultado)
        
    except Exception as e:
        return jsonify({'error': f'Error en el análisis: {str(e)}'}), 500

@app.route('/api/diagnostico-texto', methods=['POST'])
def diagnostico_texto():
    try:
        data = request.get_json()
        
        if 'descripcion' not in data:
            return jsonify({'error': 'No se proporcionó descripción'}), 400
        
        descripcion = data['descripcion'].lower()
        cultivo = data.get('cultivo', 'maiz')
        
        # Simular análisis de texto con NLP
        import time
        time.sleep(1.5)  # Simular procesamiento
        
        enfermedades_cultivo = ENFERMEDADES_DATA.get(cultivo, ENFERMEDADES_DATA['maiz'])
        
        # Buscar coincidencias en síntomas
        posibles_enfermedades = []
        
        for enfermedad in enfermedades_cultivo['enfermedades']:
            coincidencias = 0
            for sintoma in enfermedad['sintomas']:
                if any(palabra in descripcion for palabra in sintoma.lower().split()):
                    coincidencias += 1
            
            if coincidencias > 0:
                posibles_enfermedades.append({
                    'enfermedad': enfermedad,
                    'coincidencias': coincidencias,
                    'probabilidad': min(90, coincidencias * 30)
                })
        
        # Ordenar por probabilidad
        posibles_enfermedades.sort(key=lambda x: x['probabilidad'], reverse=True)
        
        if posibles_enfermedades:
            mejor_match = posibles_enfermedades[0]
            enfermedad = mejor_match['enfermedad']
            
            resultado = {
                'diagnostico': enfermedad['nombre'],
                'nombre_cientifico': enfermedad['nombre_cientifico'],
                'confianza': mejor_match['probabilidad'],
                'sintomas_coincidentes': [s for s in enfermedad['sintomas'] 
                                        if any(palabra in descripcion for palabra in s.lower().split())],
                'tratamiento_organico': enfermedad['tratamiento_organico'],
                'tratamiento_quimico': enfermedad['tratamiento_quimico'],
                'prevencion': enfermedad['prevencion'],
                'cultivo': cultivo,
                'fecha_analisis': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                'ubicacion': 'Lorica, Córdoba',
                'alternativas': [e['enfermedad']['nombre'] for e in posibles_enfermedades[1:3]]
            }
        else:
            resultado = {
                'diagnostico': 'Sin diagnóstico específico',
                'confianza': 45,
                'recomendacion': 'Consulte con un especialista agrícola para un diagnóstico más preciso',
                'cultivo': cultivo,
                'fecha_analisis': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                'ubicacion': 'Lorica, Córdoba'
            }
        
        return jsonify(resultado)
        
    except Exception as e:
        return jsonify({'error': f'Error en el análisis: {str(e)}'}), 500

if __name__ == '__main__':
    # Para desarrollo local
    app.run(debug=True, host='0.0.0.0', port=5000)