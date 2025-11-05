// Manejo de UI estilo referencia + login/logout con SweetAlert2
window.addEventListener('DOMContentLoaded', () => {
  ensureLoginModal();
  checkSession();

  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  if (loginBtn) loginBtn.onclick = () => {
    ensureLoginModal();
    document.getElementById('loginModal').style.display = 'block';
  };
  if (logoutBtn) logoutBtn.onclick = doLogout;

  bindLoginForm();

  // Cerrar modal por click fuera
  window.onclick = (e) => {
    const modal = document.getElementById('loginModal');
    if (e.target === modal) modal.style.display = 'none';
  };
});

function ensureLoginModal() {
  if (!document.getElementById('loginModal')) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
    <div id="loginModal" class="modal">
      <div class="modal-content">
        <span class="close" id="closeModal">&times;</span>
        <h2>Iniciar Sesión</h2>
        <form id="formLogin">
          <input type="text" id="login" placeholder="Usuario (cuenta)" required>
          <input type="password" id="password" placeholder="Contraseña" required>
          <button type="submit">Entrar</button>
        </form>
      </div>
    </div>`;
    document.body.appendChild(wrapper.firstElementChild);
  }
  const closeModal = document.getElementById('closeModal');
  if (closeModal) closeModal.onclick = () => {
    document.getElementById('loginModal').style.display = 'none';
  };
}

function bindLoginForm() {
  const form = document.getElementById('formLogin');
  if (form && !form.__bound) {
    form.addEventListener('submit', onLoginSubmit);
    form.__bound = true;
  }
}

async function onLoginSubmit(e) {
  e.preventDefault();
  const cuenta = document.getElementById('login').value;
  const contrasena = document.getElementById('password').value;
  try {
    const data = await API.post('/auth/login', { cuenta, contrasena });
    const token = data.token;
    const userName = data.usuario?.cuenta || cuenta;
    localStorage.setItem('token', token);
    localStorage.setItem('userName', userName);
    Swal.fire('Acceso permitido', userName, 'success');
    updateUILoggedIn(userName);
    document.getElementById('loginModal').style.display = 'none';
    document.getElementById('login').value='';
    document.getElementById('password').value='';
  } catch (err) {
    Swal.fire('Error en las credenciales', err.message, 'error');
  }
}

async function doLogout() {
  try {
    await API.post('/auth/logout', {});
    Swal.fire('Sesión cerrada', '', 'success');
  } catch (e) {
    // incluso si falla, limpiamos
  } finally {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    updateUILoggedOut();
  }
}

function checkSession() {
  const userName = localStorage.getItem('userName');
  if (userName) updateUILoggedIn(userName); else updateUILoggedOut();
}

function updateUILoggedIn(userName) {
  const el = document.getElementById('userName');
  if (el) el.textContent = userName;
  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  if (loginBtn) loginBtn.style.display = 'none';
  if (logoutBtn) logoutBtn.style.display = 'inline-block';
}

function updateUILoggedOut() {
  const el = document.getElementById('userName');
  if (el) el.textContent = '';
  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  if (loginBtn) loginBtn.style.display = 'inline-block';
  if (logoutBtn) logoutBtn.style.display = 'none';
}

// Exponer actualización para otras páginas
window.AuthUI = { update: checkSession };
