/* ══════════════════════════════════════════════════════════
   Generador de Correos Formales — Lógica de UI
   ══════════════════════════════════════════════════════════ */

const form         = document.getElementById('email-form');
const btnGenerate  = document.getElementById('btn-generate');
const btnText      = document.getElementById('btn-text');
const spinner      = document.getElementById('spinner');
const errorMsg     = document.getElementById('error-message');
const resultCard   = document.getElementById('result-card');
const emailOutput  = document.getElementById('email-output');
const btnCopy      = document.getElementById('btn-copy');
const btnNew       = document.getElementById('btn-new');

// ─── Manejo del formulario ────────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  await generateEmail();
});

async function generateEmail() {
  const motivo      = document.getElementById('motivo').value.trim();
  const destinatario = document.getElementById('destinatario').value.trim();
  const tono        = document.getElementById('tono').value;

  // Validación frontend rápida
  if (!motivo || !destinatario || !tono) {
    showError('Por favor completa todos los campos antes de generar el correo.');
    return;
  }

  // Estado: cargando
  setLoadingState(true);
  hideError();
  hideResult();

  try {
    const response = await fetch('/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ motivo, destinatario, tono }),
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      showError(data.error || 'Error desconocido al generar el correo.');
      return;
    }

    // Éxito — mostrar resultado con efecto typewriter
    showResult(data.email);

  } catch (err) {
    showError('No se pudo conectar con el servidor. Verifica que Flask esté en ejecución.');
  } finally {
    setLoadingState(false);
  }
}

// ─── Efecto typewriter ────────────────────────────────────────────────────────
function typewriterEffect(text, element) {
  element.textContent = '';
  element.classList.add('typing');

  const CHUNK = 4;        // caracteres por frame
  let i = 0;

  function step() {
    if (i < text.length) {
      element.textContent += text.slice(i, i + CHUNK);
      i += CHUNK;
      // Scroll automático dentro del output
      element.scrollTop = element.scrollHeight;
      requestAnimationFrame(step);
    } else {
      element.textContent = text;   // asegurar texto completo
      element.classList.remove('typing');
    }
  }
  requestAnimationFrame(step);
}

// ─── Estados de UI ────────────────────────────────────────────────────────────
function setLoadingState(loading) {
  btnGenerate.disabled = loading;
  spinner.style.display = loading ? 'block' : 'none';
  btnText.textContent   = loading ? 'Generando…' : '✦ Generar Correo';
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.style.display = 'block';
  errorMsg.style.animation = 'none';
  // Re-trigger animation
  void errorMsg.offsetWidth;
  errorMsg.style.animation = '';
}
function hideError()  { errorMsg.style.display = 'none'; }

function showResult(text) {
  resultCard.style.display = 'block';
  resultCard.style.animation = 'fade-up 0.5s ease both';
  typewriterEffect(text, emailOutput);
  // Scroll suave hacia el resultado
  setTimeout(() => {
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}
function hideResult() { resultCard.style.display = 'none'; }

// ─── Botón copiar ─────────────────────────────────────────────────────────────
btnCopy.addEventListener('click', async () => {
  const text = emailOutput.textContent;
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    btnCopy.innerHTML = '<span>✓</span> ¡Copiado!';
    btnCopy.classList.add('copy-success');
    setTimeout(() => {
      btnCopy.innerHTML = '<span>⧉</span> Copiar';
      btnCopy.classList.remove('copy-success');
    }, 2500);
  } catch {
    // Fallback para navegadores sin clipboard API
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    btnCopy.innerHTML = '<span>✓</span> ¡Copiado!';
    btnCopy.classList.add('copy-success');
    setTimeout(() => {
      btnCopy.innerHTML = '<span>⧉</span> Copiar';
      btnCopy.classList.remove('copy-success');
    }, 2500);
  }
});

// ─── Botón nueva generación ───────────────────────────────────────────────────
btnNew.addEventListener('click', () => {
  hideResult();
  hideError();
  form.reset();
  document.getElementById('motivo').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ─── Contadores de caracteres ─────────────────────────────────────────────────
const motivoField = document.getElementById('motivo');
const motivoCount = document.getElementById('motivo-count');

motivoField.addEventListener('input', () => {
  const len = motivoField.value.length;
  motivoCount.textContent = len;
  motivoCount.style.color = len > 400 ? '#ff8080' : 'var(--text-muted)';
});

// ─── Enter en destinatario → focus a tono ─────────────────────────────────────
document.getElementById('destinatario').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    document.getElementById('tono').focus();
  }
});
