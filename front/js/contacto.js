window.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await API.post('/contact', {
        name: document.getElementById('cName').value,
        email: document.getElementById('cEmail').value,
        message: document.getElementById('cMsg').value
      });
      Swal.fire('Mensaje enviado', '', 'success');
      form.reset();
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  });
});
