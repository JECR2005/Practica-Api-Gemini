# ✉ MailAI — Generador de Correos Formales

Aplicación web que utiliza **Google Gemini** (IA Generativa) para redactar correos formales completos y listos para enviar, a partir de tres parámetros proporcionados por el usuario.

---

## 📋 Descripción

MailAI permite al usuario describir el **motivo** del correo, el **destinatario** y el **tono** deseado. Con esos datos, la aplicación construye un prompt estructurado y lo envía al modelo de Gemini, que devuelve un correo profesional con asunto, saludo, cuerpo, cierre y firma.

---

## 🖥️ Tecnologías utilizadas

| Capa | Tecnología |
|---|---|
| Backend | Python 3.x + Flask |
| IA Generativa | Google Gemini (SDK `google-genai`) |
| Frontend | HTML5, CSS3 (Vanilla), JavaScript (ES6+) |
| Configuración | `python-dotenv` para variables de entorno |

---

## 📁 Estructura del Proyecto

```
Practica Api Gemini/
├── app.py              # Backend Flask + integración con Gemini API
├── requirements.txt    # Dependencias Python
├── .env                # API Key (no subir a repositorios)
├── .gitignore
├── templates/
│   └── index.html      # Interfaz principal de usuario
└── static/
    ├── style.css       # Estilos: dark theme, glassmorphism, animaciones
    └── script.js       # Lógica cliente: AJAX, typewriter, portapapeles
```

---

## ⚙️ Instalación y Configuración

### 1. Clonar o descargar el proyecto

```bash
cd "Practica Api Gemini"
```

### 2. Instalar dependencias

```powershell
pip install -r requirements.txt
```

### 3. Configurar la API Key

Abre el archivo `.env` y reemplaza el valor:

```env
GEMINI_API_KEY=AIzaSy...tu_api_key_real_aquí
```

> Obtén tu API Key gratis en: https://aistudio.google.com/app/apikey

### 4. Ejecutar la aplicación

```powershell
python app.py
```

Abre tu navegador en: **http://127.0.0.1:5000**

---

## 📝 Parámetros de Entrada (Formulario)

| Parámetro | Tipo | Obligatorio | Límite | Descripción |
|---|---|---|---|---|
| `motivo` | Texto largo | ✅ Sí | 500 chars | Propósito o contexto del correo |
| `destinatario` | Texto corto | ✅ Sí | 120 chars | Nombre, cargo o empresa del receptor |
| `tono` | Selección | ✅ Sí | 5 opciones | Registro lingüístico del correo |

**Opciones de tono disponibles:**
- 📋 Muy Formal y Protocolar
- 📄 Formal Estándar
- 🤝 Formal pero Cercano
- 🎯 Profesional y Directo
- 😊 Amigable y Profesional

---

## 📤 Parámetros de Salida (API)

**Respuesta exitosa — HTTP 200:**
```json
{
  "email": "Asunto: ...\n\nEstimado/a ...:\n\n[Cuerpo del correo]\n\nAtentamente,\n[Firma]"
}
```

**Respuesta con error — HTTP 400 / 500:**
```json
{
  "error": "Descripción del error ocurrido."
}
```

---

## 🤖 Diseño del Prompt

El prompt enviado a Gemini sigue esta estructura:

```
Rol:         "Eres un experto redactor de correos corporativos..."
Datos:       Motivo, Destinatario, Tono (inyectados dinámicamente)
Instrucciones: Estructura fija (asunto, saludo, cuerpo, cierre, firma)
Restricción: Solo texto plano, sin markdown, sin comentarios extra
```

---

## 🛡️ Manejo de Errores

| Código HTTP | Causa | Mensaje mostrado |
|---|---|---|
| 400 | Campos vacíos | Lista de campos faltantes |
| 429 | Cuota de API agotada | Mensaje para esperar e intentar de nuevo |
| 403 | Sin permisos en la key | Revisar configuración de la API key |
| 500 | Error interno / API | Descripción del error real |

---

## ✨ Características

- ✅ Generación de correos con IA en segundos
- ✅ Validación en frontend y backend
- ✅ Efecto typewriter al mostrar el resultado
- ✅ Botón de copiar al portapapeles con feedback visual
- ✅ Diseño dark theme premium con glassmorphism
- ✅ Interfaz responsiva (móvil y escritorio)
- ✅ API Key protegida mediante variables de entorno

---

## 🚀 Posibles Mejoras Futuras

- Historial de correos generados
- Soporte multilenguaje
- Edición in-line del correo generado
- Exportar a PDF o `.docx`
- Streaming en tiempo real con Gemini

---

## 📄 Licencia

Proyecto educativo desarrollado con fines de aprendizaje sobre integración de APIs de IA Generativa con Python y Flask.
