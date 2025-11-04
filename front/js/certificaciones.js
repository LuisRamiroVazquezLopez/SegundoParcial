async function renderCerts() {
  const grid = document.getElementById('certsGrid');
  const { certifications } = await API.post('/certs/list', {});

  grid.innerHTML = '';
  certifications.forEach(c => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${c.name}</h3>
      <p class="muted">${c.description}</p>
      <ul class="muted">
        <li>Ventajas: ${c.advantages.join(', ')}</li>
        <li>Puntuación mínima: ${c.minScore}</li>
        <li>Tiempo: ${c.durationMinutes} min</li>
        <li>Costo: $${c.price} MXN</li>
      </ul>
      <div class="actions">
        <button class="btn" data-action="pay">Pagar</button>
        <button class="btn secondary" data-action="start">Iniciar examen</button>
      </div>
      <small class="muted">${c.enabled ? 'Disponible' : c.availabilityNote}</small>
    `;

    const [payBtn, startBtn] = card.querySelectorAll('button');

    if (!c.enabled) {
      payBtn.disabled = true; startBtn.disabled = true;
    }

    payBtn.addEventListener('click', async () => {
      if (!localStorage.getItem('token')) return Swal.fire('Necesitas login', '', 'info');
      try {
        await API.post('/certs/pay', { certId: c.id });
        Swal.fire('Pago registrado', '', 'success');
      } catch (e) {
        Swal.fire('Atención', e.message, 'warning');
      }
    });

    startBtn.addEventListener('click', async () => {
      if (!localStorage.getItem('token')) return Swal.fire('Necesitas login', '', 'info');
      try {
        const data = await API.post('/exams/start', { certId: c.id });
        sessionStorage.setItem('currentAttempt', JSON.stringify(data));
        window.location.href = 'exam.html';
      } catch (e) {
        Swal.fire('No se pudo iniciar', e.message, 'error');
      }
    });

    grid.appendChild(card);
  });
}

window.addEventListener('DOMContentLoaded', renderCerts);
