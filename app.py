"""
Generador de Correos Formales
Backend Flask con integración de Google Gemini Flash API (nuevo SDK: google-genai)
"""

import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai
from google.genai import types

# ─── Cargar variables de entorno ──────────────────────────────────────────────
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise EnvironmentError(
        "No se encontró GEMINI_API_KEY. "
        "Crea un archivo .env con tu API key de Google Gemini."
    )

# ─── Configurar cliente Gemini (nuevo SDK) ─────────────────────────────────
client = genai.Client(api_key=GEMINI_API_KEY)
MODEL  = "gemini-3-flash-preview"

# ─── Inicializar Flask ──────────────────────────────────────────────────────
app = Flask(__name__)


def construir_prompt(motivo: str, destinatario: str, tono: str) -> str:
    """
    Construye el prompt estructurado que se enviará a Gemini.
    Guía al modelo para producir un correo formal completo y listo para enviar.
    """
    return f"""Eres un experto redactor de correos corporativos y comunicaciones formales en español latinoamericano.

Tu tarea es generar un correo electrónico COMPLETO, PROFESIONAL y LISTO PARA ENVIAR con base en los siguientes datos:

• Motivo o asunto del correo: {motivo}
• Destinatario (nombre, cargo o empresa): {destinatario}
• Tono deseado: {tono}

INSTRUCCIONES ESTRICTAS:
1. El correo debe tener ASUNTO, SALUDO FORMAL, CUERPO BIEN ESTRUCTURADO, CIERRE APROPIADO y FIRMA PROFESIONAL.
2. Adapta el lenguaje y vocabulario al tono indicado ({tono}).
3. El contenido debe ser coherente, claro, conciso y libre de redundancias.
4. Usa ÚNICAMENTE texto plano. NO uses markdown, asteriscos, viñetas decorativas ni formato especial.
5. El correo debe estar completo en español, listo para copiar y enviar sin modificaciones adicionales.
6. Separa claramente cada sección con saltos de línea.

Genera SOLO el correo, sin explicaciones previas ni comentarios posteriores."""


@app.route("/")
def index():
    """Sirve la página principal de la aplicación."""
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate_email():
    """
    Endpoint para generar el correo formal.
    Recibe: { motivo, destinatario, tono }
    Retorna: { email } o { error }
    """
    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "No se recibieron datos. Envía JSON válido."}), 400

    # Extraer y validar campos requeridos
    motivo       = data.get("motivo", "").strip()
    destinatario = data.get("destinatario", "").strip()
    tono         = data.get("tono", "").strip()

    campos_faltantes = []
    if not motivo:        campos_faltantes.append("Motivo del correo")
    if not destinatario:  campos_faltantes.append("Destinatario")
    if not tono:          campos_faltantes.append("Tono")

    if campos_faltantes:
        return jsonify({
            "error": f"Los siguientes campos son obligatorios: {', '.join(campos_faltantes)}."
        }), 400

    # Construir prompt y llamar a Gemini
    try:
        prompt = construir_prompt(motivo, destinatario, tono)

        response = client.models.generate_content(
            model=MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.7,
                max_output_tokens=1024,
                top_p=0.9,
            )
        )

        correo_generado = response.text.strip()
        return jsonify({"email": correo_generado}), 200

    except Exception as e:
        raw_error = str(e)
        print(f"\n[ERROR GEMINI] {raw_error}\n")  # Ver en consola Flask

        # Clasificar error según mensaje real
        lower = raw_error.lower()
        if "api_key_invalid" in lower or "api key not valid" in lower or "invalid api key" in lower:
            error_msg = "API Key inválida. Verifica que copiaste correctamente tu GEMINI_API_KEY en el archivo .env"
        elif "permission" in lower or "forbidden" in lower or "403" in lower:
            error_msg = "Sin permisos. Asegúrate de que la API key tiene acceso a Gemini habilitado."
        elif "quota" in lower or "rate" in lower or "429" in lower:
            error_msg = "Límite de solicitudes alcanzado. Espera un momento e intenta de nuevo."
        elif "network" in lower or "connection" in lower or "timeout" in lower:
            error_msg = "Error de conexión. Verifica tu acceso a internet."
        else:
            # Mostrar el error real para depuración
            error_msg = f"Error de Gemini: {raw_error}"

        return jsonify({"error": error_msg}), 500


if __name__ == "__main__":
    print("=" * 55)
    print("  Generador de Correos Formales — Powered by Gemini")
    print("=" * 55)
    print("  Servidor iniciado en: http://127.0.0.1:5000")
    print("  Presiona Ctrl+C para detener")
    print("=" * 55)
    app.run(debug=True, host="127.0.0.1", port=5000)
