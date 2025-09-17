// Obtener la ruta actual
const currentPath = window.location.pathname;
const pageName = currentPath.split('/').pop();

// Función para alternar la navegación en móviles
function toggleNav() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('active');
}

// Agregar la navegación al DOM
document.body.insertAdjacentHTML('beforeend', `
    <button id="nav-toggle" onclick="toggleNav()" class="lg:hidden">
        <i class="fas fa-bars"></i>
    </button>
    
    <aside id="sidebar" class="shadow-lg">
        <div class="nav-header">
            <i class="fas fa-water"></i>
            <h3 class="text-xl font-semibold">Sistema de Bombeo</h3>
        </div>

        <div class="nav-section">
            <div class="nav-section-title">Principal</div>
            <nav class="space-y-1">
                <a href="dashboard.html" class="nav-link ${pageName === 'dashboard.html' ? 'active' : ''}">
                    <i class="fas fa-tachometer-alt"></i>
                    <span>Dashboard</span>
                </a>
                <a href="monitoring.html" class="nav-link ${pageName === 'monitoring.html' ? 'active' : ''}">
                    <i class="fas fa-chart-line"></i>
                    <span>Monitoreo</span>
                </a>
                <a href="control.html" class="nav-link ${pageName === 'control.html' ? 'active' : ''}">
                    <i class="fas fa-toggle-on"></i>
                    <span>Control Manual/Auto</span>
                </a>
            </nav>
        </div>

        <div class="nav-section">
            <div class="nav-section-title">Gestión</div>
            <nav class="space-y-1">
                <a href="historial.html" class="nav-link ${pageName === 'historial.html' ? 'active' : ''}">
                    <i class="fas fa-history"></i>
                    <span>Historial</span>
                </a>
                <a href="usuarios.html" class="nav-link ${pageName === 'usuarios.html' ? 'active' : ''}">
                    <i class="fas fa-users"></i>
                    <span>Usuarios</span>
                </a>
                <a href="mantenimiento.html" class="nav-link ${pageName === 'mantenimiento.html' ? 'active' : ''}">
                    <i class="fas fa-wrench"></i>
                    <span>Mantenimiento</span>
                </a>
            </nav>
        </div>

        <div class="nav-footer">
            <a href="#" class="nav-link text-red-400 hover:text-red-300">
                <i class="fas fa-sign-out-alt"></i>
                <span>Cerrar Sesión</span>
            </a>
        </div>
    </aside>
`);

// Ajustar el contenido principal
document.querySelector('.min-h-screen').classList.add('main-content');
