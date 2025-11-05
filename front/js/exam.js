let countdownInterval;

function renderExam() {
  const data = JSON.parse(sessionStorage.getItem('currentAttempt')||'null');
  if (!data) {
    Swal.fire('No hay intento activo', '', 'info').then(()=>{window.location.href='certificaciones.html'});
    return;
  }
  const { attemptId, user, cert, questions } = data;

  document.getElementById('examTitle').textContent = cert.name;
  document.getElementById('examMeta').textContent = `${user.fullName} · ${new Date().toLocaleDateString()} · ${cert.durationMinutes} min`;

  const form = document.getElementById('examForm');
  form.innerHTML = '';
  questions.forEach((q, idx) => {
    const div = document.createElement('div');
    div.className = 'question';
    const opts = q.options.map((opt, i) => `
      <label><input type="radio" name="q_${q.id}" value="${i}"> ${opt}</label>
    `).join('<br/>');
    div.innerHTML = `<h4>${idx+1}. ${q.text}</h4>${opts}`;
    form.appendChild(div);
  });

  // Timer
  startTimer(cert.durationMinutes * 60, async () => {
    await submitExam();
  });

  document.getElementById('submitExam').onclick = submitExam;
}

async function submitExam() {
  const data = JSON.parse(sessionStorage.getItem('currentAttempt'));
  const { attemptId, questions } = data;
  const answers = questions.map(q => {
    const selected = document.querySelector(`input[name="q_${q.id}"]:checked`);
    return { questionId: q.id, optionIndex: selected ? Number(selected.value) : -1 };
  });
  try {
    const result = await API.post('/exams/submit', { attemptId, answers });
    clearInterval(countdownInterval);
    const title = result.passed ? '¡Aprobado!' : 'No aprobado';
    const icon = result.passed ? 'success' : 'error';
    Swal.fire(title, `Puntaje: ${result.score} (aciertos ${result.correct}/${result.total})`, icon).then(async ()=>{
      if (result.passed) {
        try {
          await API.downloadPdf(`/certs/attempt/${attemptId}/pdf`, `certificado-${attemptId}.pdf`);
        } catch (e) {
          console.warn('Descarga PDF fallida:', e);
        }
      }
      sessionStorage.removeItem('currentAttempt');
      window.location.href = 'certificaciones.html';
    });
  } catch (e) {
    Swal.fire('Error', e.message, 'error');
  }
}

function startTimer(seconds, onFinish) {
  const el = document.getElementById('examTimer');
  let remaining = seconds;
  function tick() {
    const mm = String(Math.floor(remaining/60)).padStart(2,'0');
    const ss = String(remaining%60).padStart(2,'0');
    el.textContent = `${mm}:${ss}`;
    if (remaining <= 0) { clearInterval(countdownInterval); onFinish(); }
    remaining -= 1;
  }
  tick();
  countdownInterval = setInterval(tick, 1000);
}

window.addEventListener('DOMContentLoaded', renderExam);
