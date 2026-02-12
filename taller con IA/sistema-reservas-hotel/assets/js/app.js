/**
 * MÓDULO: App.js
 * Descripción: Orquestador principal de la aplicación
 * Funciones: Gestión de vistas, eventos, visualización según rol
 */

class App {
    constructor() {
        this.currentView = null;
        this.selectedReservaId = null;
        this.selectedFormReprogramar = null;
        this.init();
    }

    /**
     * Inicializar la aplicación
     */
    init() {
        document.addEventListener('DOMContentLoaded', () => {
            // Event listeners de autenticación
            document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
            document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegister(e));
            document.getElementById('logout-btn').addEventListener('click', () => this.handleLogout());

            // Event listeners de navegación (menú)
            document.querySelectorAll('[data-view]').forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showView(link.dataset.view);
                    // Marcar como activo
                    document.querySelectorAll('[data-view]').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                });
            });

            // Mostrar sección de autenticación o app según estado
            if (auth.isAuthenticated()) {
                this.showAppSection();
            } else {
                this.showAuthSection();
            }
        });
    }

    /**
     * Mostrar sección de autenticación
     */
    showAuthSection() {
        document.getElementById('auth-section').style.display = 'flex';
        document.getElementById('app-section').style.display = 'none';
    }

    /**
     * Mostrar sección de aplicación
     */
    showAppSection() {
        document.getElementById('auth-section').style.display = 'none';
        document.getElementById('app-section').style.display = 'block';

        // Actualizar datos del usuario
        document.getElementById('user-name').textContent = auth.currentUser.nombre;
        document.getElementById('user-role').textContent = auth.getRoleDescription(auth.currentUser.rol);

        // Mostrar menú según rol
        this.showMenuoPorRol();

        // Cargar vista inicial
        this.loadViewsParaRol();
    }

    /**
     * Mostrar menú según rol del usuario
     */
    showMenuoPorRol() {
        const rol = auth.currentUser.rol;
        
        document.getElementById('menu-cliente').style.display = rol === 'cliente' ? 'block' : 'none';
        document.getElementById('menu-operador').style.display = rol === 'operador' ? 'block' : 'none';
        document.getElementById('menu-admin').style.display = rol === 'admin' ? 'block' : 'none';
    }

    /**
     * Cargar vistas iniciales según rol
     */
    loadViewsParaRol() {
        const rol = auth.currentUser.rol;

        if (rol === 'cliente') {
            this.showView('cliente-dashboard');
        } else if (rol === 'operador') {
            this.showView('operador-dashboard');
        } else if (rol === 'admin') {
            this.showView('admin-dashboard');
        }
    }

    /**
     * Mostrar vista específica
     */
    showView(viewId) {
        // Ocultar todas las vistas
        document.querySelectorAll('.view-section').forEach(view => {
            view.style.display = 'none';
        });

        // Mostrar vista seleccionada
        const view = document.getElementById(viewId);
        if (view) {
            view.style.display = 'block';
            view.classList.add('fade-in');

            // Cargar datos de la vista
            this.loadViewData(viewId);
        }
    }

    /**
     * Cargar datos de cada vista
     */
    loadViewData(viewId) {
        switch (viewId) {
            case 'cliente-dashboard':
                this.loadClienteDashboard();
                break;
            case 'crear-reserva':
                this.loadCrearReserva();
                break;
            case 'mis-reservas':
                this.loadMisReservas();
                break;
            case 'historial-cliente':
                this.loadHistorialCliente();
                break;
            case 'operador-dashboard':
                this.loadOperadorDashboard();
                break;
            case 'agenda-diaria':
                this.loadAgendaDiaria();
                break;
            case 'confirmar-reservas':
                this.loadConfirmarReservas();
                break;
            case 'reprogramar-reservas':
                this.loadReprogramarReservas();
                break;
            case 'admin-dashboard':
                this.loadAdminDashboard();
                break;
            case 'todas-reservas':
                this.loadTodasReservas();
                break;
            case 'gestionar-usuarios':
                this.loadGestionarUsuarios();
                break;
            case 'estadisticas':
                this.loadEstadisticas();
                break;
            case 'historial-movimientos':
                this.loadHistorialMovimientos();
                break;
        }
    }

    /**
     * =================== CLIENTE ===================
     */

    loadClienteDashboard() {
        const reservas = storage.getReservasByUserId(auth.currentUser.id);
        document.getElementById('cliente-total-reservas').textContent = reservas.length;
        document.getElementById('cliente-reservas-confirmadas').textContent = 
            reservas.filter(r => r.estado === 'confirmado').length;
    }

    loadCrearReserva() {
        const form = document.getElementById('form-nueva-reserva');
        form.addEventListener('submit', (e) => this.handleCrearReserva(e), { once: true });

        // Actualizar precio cuando cambian los valores
        const inputs = ['reserva-tipo-habitacion', 'reserva-fecha-entrada', 'reserva-fecha-salida'];
        inputs.forEach(id => {
            document.getElementById(id).addEventListener('change', () => {
                this.actualizarPrecioReserva();
            });
        });

        // Establecer fecha mínima a hoy
        const hoy = new Date().toISOString().split('T')[0];
        document.getElementById('reserva-fecha-entrada').min = hoy;
        document.getElementById('reserva-fecha-salida').min = hoy;
    }

    actualizarPrecioReserva() {
        const tipo = document.getElementById('reserva-tipo-habitacion').value;
        const entrada = document.getElementById('reserva-fecha-entrada').value;
        const salida = document.getElementById('reserva-fecha-salida').value;

        if (!tipo || !entrada || !salida) return;

        try {
            const detalles = reservas.calcularPrecio(tipo, entrada, salida);
            document.getElementById('precio-total').style.display = 'block';
            document.getElementById('precio-cantidad').textContent = `$${detalles.precio_total}`;
        } catch (error) {
            document.getElementById('precio-total').style.display = 'none';
        }
    }

    handleCrearReserva(e) {
        e.preventDefault();

        try {
            const tipoHabitacion = document.getElementById('reserva-tipo-habitacion').value;
            const cantidadHuespedes = parseInt(document.getElementById('reserva-cantidad-huespedes').value);
            const fechaEntrada = document.getElementById('reserva-fecha-entrada').value;
            const fechaSalida = document.getElementById('reserva-fecha-salida').value;
            const observaciones = document.getElementById('reserva-observaciones').value;

            const reserva = reservas.crearReserva(
                auth.currentUser.id,
                tipoHabitacion,
                cantidadHuespedes,
                fechaEntrada,
                fechaSalida,
                observaciones
            );

            this.mostrarAlerta(`Reserva creada exitosamente (ID: ${reserva.id})`, 'success');
            document.getElementById('form-nueva-reserva').reset();
            document.getElementById('precio-total').style.display = 'none';

            setTimeout(() => this.showView('mis-reservas'), 2000);
        } catch (error) {
            this.mostrarAlerta(error.message, 'danger');
        }
    }

    loadMisReservas() {
        const reservas = storage.getReservasByUserId(auth.currentUser.id);
        const container = document.getElementById('lista-mis-reservas');
        container.innerHTML = '';

        if (reservas.length === 0) {
            container.innerHTML = '<p class="text-muted">No tienes reservas aún</p>';
            return;
        }

        reservas.forEach(res => {
            container.appendChild(this.crearTarjetaReserva(res, 'cliente'));
        });
    }

    loadHistorialCliente() {
        const reservas = storage.getReservasByUserId(auth.currentUser.id);
        const container = document.getElementById('lista-historial-cliente');
        const filtro = document.getElementById('filtro-historial-cliente');

        const renderHistorial = () => {
            container.innerHTML = '';
            const texto = filtro.value.toLowerCase();

            const filtradas = reservas.filter(r =>
                r.id.toString().includes(texto) ||
                r.estado.toLowerCase().includes(texto)
            );

            if (filtradas.length === 0) {
                container.innerHTML = '<p class="text-muted">No hay resultados</p>';
                return;
            }

            filtradas.sort((a, b) => new Date(b.fecha_creacion) - new Date(a.fecha_creacion))
                .forEach(res => {
                    container.appendChild(this.crearTarjetaReserva(res, 'historial'));
                });
        };

        filtro.addEventListener('input', renderHistorial);
        renderHistorial();
    }

    /**
     * =================== OPERADOR ===================
     */

    loadOperadorDashboard() {
        const reservas = storage.getAllReservas();
        document.getElementById('op-reservas-pendientes').textContent = 
            reservas.filter(r => r.estado === 'pendiente').length;
        document.getElementById('op-reservas-confirmadas').textContent = 
            reservas.filter(r => r.estado === 'confirmado').length;
        document.getElementById('op-reservas-proceso').textContent = 
            reservas.filter(r => r.estado !== 'cancelado' && r.estado !== 'confirmado').length;
        document.getElementById('op-reservas-canceladas').textContent = 
            reservas.filter(r => r.estado === 'cancelado').length;
    }

    loadAgendaDiaria() {
        const input = document.getElementById('agenda-fecha-filtro');
        const container = document.getElementById('lista-agenda-diaria');

        // Establecer fecha de hoy por defecto
        const hoy = new Date().toISOString().split('T')[0];
        input.value = hoy;

        const renderAgenda = () => {
            const fecha = input.value;
            const reservasDelDia = reservas.getReservasPorFecha(fecha);
            container.innerHTML = '';

            if (reservasDelDia.length === 0) {
                container.innerHTML = '<p class="text-muted">No hay reservas para esta fecha</p>';
                return;
            }

            reservasDelDia.forEach(res => {
                const usuario = storage.getUserById(res.usuario_id);
                const html = `
                    <div class="card reserva-card mb-3">
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6><strong>Cliente:</strong> ${usuario ? usuario.nombre : 'N/A'}</h6>
                                    <p><strong>ID Reserva:</strong> ${res.id}</p>
                                    <p><strong>Habitación:</strong> <span class="badge badge-habitacion">${res.tipo_habitacion}</span></p>
                                </div>
                                <div class="col-md-6">
                                    <p><strong>Check-in:</strong> ${new Date(res.fecha_entrada).toLocaleDateString()}</p>
                                    <p><strong>Check-out:</strong> ${new Date(res.fecha_salida).toLocaleDateString()}</p>
                                    <p><strong>Estado:</strong> <span class="badge ${reservas.getEstadoBadgeClass(res.estado)}">${reservas.getEstadoDescription(res.estado)}</span></p>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                container.innerHTML += html;
            });
        };

        input.addEventListener('change', renderAgenda);
        renderAgenda();
    }

    loadConfirmarReservas() {
        const reservasPendientes = storage.getAllReservas().filter(r => r.estado === 'pendiente');
        const container = document.getElementById('lista-confirmar-reservas');
        container.innerHTML = '';

        if (reservasPendientes.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay reservas pendientes por confirmar</p>';
            return;
        }

        reservasPendientes.forEach(res => {
            const usuario = storage.getUserById(res.usuario_id);
            const html = `
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-8">
                                <h6><strong>Cliente:</strong> ${usuario ? usuario.nombre : 'N/A'}</h6>
                                <p><strong>ID:</strong> ${res.id} | <strong>Habitación:</strong> ${res.tipo_habitacion}</p>
                                <p><strong>Fechas:</strong> ${new Date(res.fecha_entrada).toLocaleDateString()} - ${new Date(res.fecha_salida).toLocaleDateString()}</p>
                                <p><strong>Precio:</strong> $${res.precio_total}</p>
                            </div>
                            <div class="col-md-4">
                                <button class="btn btn-success btn-sm w-100 mb-2" onclick="app.confirmarReserva(${res.id})">
                                    <i class="fas fa-check"></i> Confirmar
                                </button>
                                <button class="btn btn-danger btn-sm w-100" onclick="app.rechazarReserva(${res.id})">
                                    <i class="fas fa-times"></i> Rechazar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML += html;
        });
    }

    confirmarReserva(reservaId) {
        try {
            reservas.cambiarEstadoReserva(reservaId, 'confirmado', 'Confirmada por operador');
            this.mostrarAlerta('Reserva confirmada exitosamente', 'success');
            this.loadConfirmarReservas();
        } catch (error) {
            this.mostrarAlerta(error.message, 'danger');
        }
    }

    rechazarReserva(reservaId) {
        try {
            reservas.cambiarEstadoReserva(reservaId, 'cancelado', 'Rechazada por operador');
            this.mostrarAlerta('Reserva rechazada', 'warning');
            this.loadConfirmarReservas();
        } catch (error) {
            this.mostrarAlerta(error.message, 'danger');
        }
    }

    loadReprogramarReservas() {
        const filtro = document.getElementById('filtro-reprogramar');
        const container = document.getElementById('lista-reprogramar-reservas');
        
        const reservasActivas = storage.getAllReservas()
            .filter(r => r.estado !== 'cancelado');

        const renderReprogramar = () => {
            container.innerHTML = '';
            const texto = filtro.value.toLowerCase();

            const filtradas = reservasActivas.filter(r =>
                r.id.toString().includes(texto) ||
                storage.getUserById(r.usuario_id)?.nombre.toLowerCase().includes(texto)
            );

            if (filtradas.length === 0) {
                container.innerHTML = '<p class="text-muted">No hay resultados</p>';
                return;
            }

            filtradas.forEach(res => {
                const usuario = storage.getUserById(res.usuario_id);
                const html = `
                    <div class="card mb-3">
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-8">
                                    <h6><strong>${usuario ? usuario.nombre : 'N/A'}</strong> (ID: ${res.id})</h6>
                                    <p>Actual: ${new Date(res.fecha_entrada).toLocaleDateString()} - ${new Date(res.fecha_salida).toLocaleDateString()}</p>
                                    <p class="badge ${reservas.getEstadoBadgeClass(res.estado)}">${reservas.getEstadoDescription(res.estado)}</p>
                                </div>
                                <div class="col-md-4">
                                    <button class="btn btn-primary btn-sm w-100" onclick="app.abrirReprogramar(${res.id})">
                                        <i class="fas fa-edit"></i> Reprogramar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                container.innerHTML += html;
            });
        };

        filtro.addEventListener('input', renderReprogramar);
        renderReprogramar();
    }

    abrirReprogramar(reservaId) {
        this.selectedReservaId = reservaId;
        const reserva = storage.getReservaById(reservaId);
        
        document.getElementById('modal-nueva-fecha-entrada').value = reserva.fecha_entrada;
        document.getElementById('modal-nueva-fecha-salida').value = reserva.fecha_salida;
        
        const modal = new bootstrap.Modal(document.getElementById('modal-reprogramar'));
        modal.show();

        document.getElementById('btn-guardar-reprogramacion').onclick = () => {
            this.guardarReprogramacion();
            modal.hide();
        };
    }

    guardarReprogramacion() {
        try {
            const nuevaEntrada = document.getElementById('modal-nueva-fecha-entrada').value;
            const nuevaSalida = document.getElementById('modal-nueva-fecha-salida').value;

            reservas.reprogramarReserva(this.selectedReservaId, nuevaEntrada, nuevaSalida);
            this.mostrarAlerta('Reserva reprogramada exitosamente', 'success');
            this.loadReprogramarReservas();
        } catch (error) {
            this.mostrarAlerta(error.message, 'danger');
        }
    }

    /**
     * =================== ADMINISTRADOR ===================
     */

    loadAdminDashboard() {
        const stats = estadisticas.getEstadisticasGenerales();
        document.getElementById('admin-total-usuarios').textContent = stats.total_usuarios;
        document.getElementById('admin-total-reservas').textContent = stats.total_reservas;
        document.getElementById('admin-ingresos').textContent = `$${estadisticas.getIngresosTotales().toFixed(2)}`;
        document.getElementById('admin-ocupacion').textContent = estadisticas.getPorcentajeOcupacion() + '%';
    }

    loadTodasReservas() {
        const filtroTexto = document.getElementById('filtro-reservas');
        const filtroEstado = document.getElementById('filtro-reservas-estado');
        const container = document.getElementById('lista-todas-reservas');

        const renderReservas = () => {
            container.innerHTML = '';
            const texto = filtroTexto.value.toLowerCase();
            const estado = filtroEstado.value;

            let reservasFiltr = storage.getAllReservas();

            if (estado) {
                reservasFiltr = reservasFiltr.filter(r => r.estado === estado);
            }

            reservasFiltr = reservasFiltr.filter(r => {
                const usuario = storage.getUserById(r.usuario_id);
                return r.id.toString().includes(texto) ||
                    (usuario && usuario.nombre.toLowerCase().includes(texto)) ||
                    r.tipo_habitacion.toLowerCase().includes(texto);
            });

            if (reservasFiltr.length === 0) {
                container.innerHTML = '<p class="text-muted">No hay reservas</p>';
                return;
            }

            // Crear tabla
            const html = `
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Cliente</th>
                                <th>Habitación</th>
                                <th>Fechas</th>
                                <th>Precio</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reservasFiltr.map(res => {
                                const usuario = storage.getUserById(res.usuario_id);
                                return `
                                    <tr>
                                        <td><strong>${res.id}</strong></td>
                                        <td>${usuario ? usuario.nombre : 'N/A'}</td>
                                        <td>${res.tipo_habitacion}</td>
                                        <td>${new Date(res.fecha_entrada).toLocaleDateString()} - ${new Date(res.fecha_salida).toLocaleDateString()}</td>
                                        <td>$${res.precio_total}</td>
                                        <td><span class="badge ${reservas.getEstadoBadgeClass(res.estado)}">${reservas.getEstadoDescription(res.estado)}</span></td>
                                        <td>
                                            <button class="btn btn-info btn-sm" onclick="app.verDetallesReserva(${res.id})">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                            <button class="btn btn-warning btn-sm" onclick="app.editarEstadoReserva(${res.id})">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            <button class="btn btn-danger btn-sm" onclick="app.eliminarReserva(${res.id})">
                                                <i class="fas fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
        };

        filtroTexto.addEventListener('input', renderReservas);
        filtroEstado.addEventListener('change', renderReservas);
        renderReservas();
    }

    verDetallesReserva(reservaId) {
        const reserva = storage.getReservaById(reservaId);
        const usuario = storage.getUserById(reserva.usuario_id);

        const html = `
            <div class="row">
                <div class="col-md-6">
                    <h6><strong>Información de Cliente</strong></h6>
                    <p><strong>Nombre:</strong> ${usuario ? usuario.nombre : 'N/A'}</p>
                    <p><strong>Email:</strong> ${usuario ? usuario.email : 'N/A'}</p>
                    <p><strong>Teléfono:</strong> ${usuario ? usuario.telefono : 'N/A'}</p>
                </div>
                <div class="col-md-6">
                    <h6><strong>Información de Reserva</strong></h6>
                    <p><strong>ID:</strong> ${reserva.id}</p>
                    <p><strong>Tipo Habitación:</strong> ${reserva.tipo_habitacion}</p>
                    <p><strong>Huéspedes:</strong> ${reserva.cantidad_huespedes}</p>
                </div>
            </div>
            <hr>
            <div class="row">
                <div class="col-md-6">
                    <h6><strong>Fechas</strong></h6>
                    <p><strong>Check-in:</strong> ${new Date(reserva.fecha_entrada).toLocaleDateString()}</p>
                    <p><strong>Check-out:</strong> ${new Date(reserva.fecha_salida).toLocaleDateString()}</p>
                    <p><strong>Noches:</strong> ${reserva.dias}</p>
                </div>
                <div class="col-md-6">
                    <h6><strong>Detalle de Precio</strong></h6>
                    <p><strong>Precio/Noche:</strong> $${reserva.precio_noche}</p>
                    <p><strong>Subtotal:</strong> $${reserva.precio_base}</p>
                    <p><strong>Descuento:</strong> -$${reserva.descuento}</p>
                    <p><strong>Impuestos:</strong> +$${reserva.impuestos}</p>
                    <p style="font-size: 18px;"><strong>Total:</strong> $${reserva.precio_total}</p>
                </div>
            </div>
            <hr>
            <p><strong>Observaciones:</strong> ${reserva.observaciones || 'Ninguna'}</p>
            <p><strong>Estado:</strong> <span class="badge ${reservas.getEstadoBadgeClass(reserva.estado)}">${reservas.getEstadoDescription(reserva.estado)}</span></p>
            <p><strong>Creada:</strong> ${new Date(reserva.fecha_creacion).toLocaleString()}</p>
        `;

        document.getElementById('contenido-detalle-reserva').innerHTML = html;
        const modal = new bootstrap.Modal(document.getElementById('modal-detalle-reserva'));
        modal.show();
    }

    editarEstadoReserva(reservaId) {
        const reserva = storage.getReservaById(reservaId);
        const nuevoEstado = prompt('Nuevo estado (pendiente/confirmado/cancelado):', reserva.estado);

        if (nuevoEstado && ['pendiente', 'confirmado', 'cancelado'].includes(nuevoEstado)) {
            try {
                reservas.cambiarEstadoReserva(reservaId, nuevoEstado, 'Cambio por administrador');
                this.mostrarAlerta('Estado actualizado', 'success');
                this.loadTodasReservas();
            } catch (error) {
                this.mostrarAlerta(error.message, 'danger');
            }
        }
    }

    eliminarReserva(reservaId) {
        if (confirm('¿Está seguro de que desea eliminar esta reserva?')) {
            storage.deleteReserva(reservaId);
            this.mostrarAlerta('Reserva eliminada', 'success');
            this.loadTodasReservas();
        }
    }

    loadGestionarUsuarios() {
        const filtro = document.getElementById('filtro-usuarios');
        const container = document.getElementById('lista-usuarios');

        const renderUsuarios = () => {
            container.innerHTML = '';
            const texto = filtro.value.toLowerCase();
            const usuarios = storage.getAllUsers();

            const filtrados = usuarios.filter(u =>
                u.nombre.toLowerCase().includes(texto) ||
                u.email.toLowerCase().includes(texto)
            );

            if (filtrados.length === 0) {
                container.innerHTML = '<p class="text-muted">No hay usuarios</p>';
                return;
            }

            const html = `
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Email</th>
                                <th>Teléfono</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filtrados.map(user => `
                                <tr>
                                    <td>${user.nombre}</td>
                                    <td>${user.email}</td>
                                    <td>${user.telefono}</td>
                                    <td><span class="badge ${auth.getRoleBadgeClass(user.rol)}">${auth.getRoleDescription(user.rol)}</span></td>
                                    <td><span class="badge ${user.estado === 'activo' ? 'bg-success' : 'bg-danger'}">${user.estado}</span></td>
                                    <td>
                                        <button class="btn btn-warning btn-sm" onclick="app.editarUsuario(${user.id})">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn btn-danger btn-sm" onclick="app.eliminarUsuario(${user.id})">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
        };

        // Manejar click en nuevo usuario
        if (!document.getElementById('btn-guardar-usuario').hasListener) {
            document.getElementById('btn-guardar-usuario').addEventListener('click', () => this.guardarNuevoUsuario());
            document.getElementById('btn-guardar-usuario').hasListener = true;
        }

        filtro.addEventListener('input', renderUsuarios);
        renderUsuarios();
    }

    guardarNuevoUsuario() {
        try {
            const nombre = document.getElementById('modal-user-nombre').value;
            const email = document.getElementById('modal-user-email').value;
            const telefono = document.getElementById('modal-user-telefono').value;
            const rol = document.getElementById('modal-user-rol').value;
            const password = document.getElementById('modal-user-password').value;

            if (!nombre || !email || !telefono || !rol || !password) {
                throw new Error('Todos los campos son obligatorios');
            }

            const existente = storage.getUserByEmail(email);
            if (existente) {
                throw new Error('El email ya está registrado');
            }

            storage.createUser({ nombre, email, telefono, rol, password });
            this.mostrarAlerta('Usuario creado exitosamente', 'success');

            // Limpiar formulario
            document.getElementById('modal-user-nombre').value = '';
            document.getElementById('modal-user-email').value = '';
            document.getElementById('modal-user-telefono').value = '';
            document.getElementById('modal-user-password').value = '';

            bootstrap.Modal.getInstance(document.getElementById('modal-nuevo-usuario')).hide();
            this.loadGestionarUsuarios();
        } catch (error) {
            this.mostrarAlerta(error.message, 'danger');
        }
    }

    editarUsuario(userId) {
        const usuario = storage.getUserById(userId);
        const nuevoRol = prompt('Nuevo rol:', usuario.rol);

        if (nuevoRol && ['cliente', 'operador', 'admin'].includes(nuevoRol)) {
            storage.updateUser(userId, { rol: nuevoRol });
            this.mostrarAlerta('Usuario actualizado', 'success');
            this.loadGestionarUsuarios();
        }
    }

    eliminarUsuario(userId) {
        if (userId === auth.currentUser.id) {
            this.mostrarAlerta('No puedes eliminar tu propia cuenta', 'danger');
            return;
        }

        if (confirm('¿Está seguro de que desea eliminar este usuario?')) {
            storage.deleteUser(userId);
            this.mostrarAlerta('Usuario eliminado', 'success');
            this.loadGestionarUsuarios();
        }
    }

    loadEstadisticas() {
        // Crear gráficos
        estadisticas.createChartEstados('chart-estados');
        estadisticas.createChartIngresosPorHabitacion('chart-ingresos');

        // Tabla de habitaciones
        const habitacionesStats = estadisticas.getEstadisticasHabitaciones();
        let tablaHtml = '<div class="table-responsive"><table class="table"><thead><tr>';
        tablaHtml += '<th>Tipo Habitación</th>';
        tablaHtml += '<th>Total Reservas</th>';
        tablaHtml += '<th>Confirmadas</th>';
        tablaHtml += '<th>Ingresos</th>';
        tablaHtml += '<th>Prom. Días</th>';
        tablaHtml += '<th>Ocupación</th>';
        tablaHtml += '</tr></thead><tbody>';

        Object.entries(habitacionesStats).forEach(([tipo, stats]) => {
            tablaHtml += `<tr>
                <td><strong>${tipo}</strong></td>
                <td>${stats.total_reservas}</td>
                <td>${stats.confirmadas}</td>
                <td>$${stats.ingresos_totales.toFixed(2)}</td>
                <td>${stats.promedio_dias} noches</td>
                <td>${stats.ocupacion_promedio}</td>
            </tr>`;
        });

        tablaHtml += '</tbody></table></div>';
        document.getElementById('tabla-estadisticas-habitaciones').innerHTML = tablaHtml;
    }

    loadHistorialMovimientos() {
        const filtroUsuario = document.getElementById('filtro-movimientos-usuario');
        const filtroTipo = document.getElementById('filtro-movimientos-tipo');
        const filtroFecha = document.getElementById('filtro-movimientos-fecha');
        const container = document.getElementById('lista-historial-movimientos');

        const renderHistorial = () => {
            container.innerHTML = '';

            const filtros = {
                usuario_id: filtroUsuario.value ? parseInt(storage.getAllUsers().find(u => u.nombre.toLowerCase().includes(filtroUsuario.value.toLowerCase()))?.id) : null,
                tipo: filtroTipo.value || null,
                fecha: filtroFecha.value || null
            };

            const historial = storage.getHistorialFiltrado(filtros);

            if (historial.length === 0) {
                container.innerHTML = '<p class="text-muted">No hay movimientos</p>';
                return;
            }

            let html = '<div class="list-group">';
            historial.forEach(registro => {
                const usuario = storage.getUserById(registro.usuario_id);
                const fechaFormato = new Date(registro.timestamp).toLocaleString();

                html += `
                    <div class="list-group-item">
                        <div class="row">
                            <div class="col-md-8">
                                <h6><strong>${registro.descripcion}</strong></h6>
                                <small class="text-muted">
                                    Usuario: ${usuario ? usuario.nombre : 'Sistema'} | 
                                    Tipo: ${registro.tipo} | 
                                    ${fechaFormato}
                                </small>
                            </div>
                            <div class="col-md-4 text-end">
                                <span class="badge bg-primary">${registro.entidad}</span>
                                <span class="badge bg-info">${registro.entidad_id}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
            container.innerHTML = html;
        };

        filtroUsuario.addEventListener('input', renderHistorial);
        filtroTipo.addEventListener('change', renderHistorial);
        filtroFecha.addEventListener('change', renderHistorial);
        renderHistorial();
    }

    /**
     * =================== UTILIDADES ===================
     */

    crearTarjetaReserva(res, tipo = 'default') {
        const usuario = storage.getUserById(res.usuario_id);
        const fechaEntrada = new Date(res.fecha_entrada);
        const fechaSalida = new Date(res.fecha_salida);
        const hoy = new Date();

        let botones = '';
        if (tipo === 'cliente') {
            const puedeCancelarse = reservas.puedeCancelarse(res);
            botones = `
                <button class="btn btn-sm btn-info" onclick="app.verDetallesReserva(${res.id})">
                    <i class="fas fa-eye"></i> Ver
                </button>
                ${puedeCancelarse.puede ? `
                    <button class="btn btn-sm btn-danger" onclick="app.cancelarMiReserva(${res.id})">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                ` : `<button class="btn btn-sm btn-secondary" disabled>${puedeCancelarse.razon}</button>`}
            `;
        } else if (tipo === 'historial') {
            botones = `
                <button class="btn btn-sm btn-info" onclick="app.verDetallesReserva(${res.id})">
                    <i class="fas fa-eye"></i> Ver
                </button>
            `;
        }

        const html = document.createElement('div');
        html.className = 'card reserva-card';
        html.innerHTML = `
            <div class="card-body">
                <div class="row">
                    <div class="col-md-7">
                        <h6 class="card-title"><strong>Reserva #${res.id}</strong></h6>
                        <p class="mb-1"><strong>Habitación:</strong> <span class="badge badge-habitacion">${res.tipo_habitacion}</span></p>
                        <p class="mb-1"><strong>Huéspedes:</strong> ${res.cantidad_huespedes}</p>
                        <p class="mb-1">
                            <strong>Período:</strong> 
                            ${fechaEntrada.toLocaleDateString()} - ${fechaSalida.toLocaleDateString()} 
                            (${res.dias} noches)
                        </p>
                        ${res.observaciones ? `<p class="mb-1"><strong>Observaciones:</strong> ${res.observaciones}</p>` : ''}
                    </div>
                    <div class="col-md-5">
                        <div class="row">
                            <div class="col-md-6">
                                <p class="mb-1"><strong>Precio Total:</strong></p>
                                <h5 style="color: #27ae60;">$${res.precio_total}</h5>
                            </div>
                            <div class="col-md-6">
                                <p class="mb-1"><strong>Estado:</strong></p>
                                <p><span class="badge ${reservas.getEstadoBadgeClass(res.estado)}">${reservas.getEstadoDescription(res.estado)}</span></p>
                            </div>
                        </div>
                        <div class="mt-2">
                            ${botones}
                        </div>
                    </div>
                </div>
            </div>
        `;

        return html;
    }

    cancelarMiReserva(reservaId) {
        if (confirm('¿Está seguro de que desea cancelar esta reserva?')) {
            try {
                reservas.cancelarReservaPropia(reservaId);
                this.mostrarAlerta('Reserva cancelada exitosamente', 'success');
                this.loadMisReservas();
            } catch (error) {
                this.mostrarAlerta(error.message, 'danger');
            }
        }
    }

    mostrarAlerta(mensaje, tipo = 'info') {
        const container = document.getElementById('alerts-container');
        const alerta = document.createElement('div');
        alerta.className = `alert alert-${tipo} alert-dismissible fade show`;
        alerta.innerHTML = `
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        container.appendChild(alerta);

        // Auto-descartar después de 5 segundos
        setTimeout(() => {
            alerta.remove();
        }, 5000);
    }

    handleLogin(e) {
        e.preventDefault();

        try {
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            auth.login(email, password);
            this.showAppSection();

            // Limpiar formulario
            document.getElementById('login-form').reset();
        } catch (error) {
            const container = document.getElementById('alerts-container');
            const alerta = document.createElement('div');
            alerta.className = 'alert alert-danger alert-dismissible fade show';
            alerta.innerHTML = `
                ${error.message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;
            
            // Insertar en el formulario de login
            const loginForm = document.getElementById('login-form');
            loginForm.parentNode.insertBefore(alerta, loginForm);

            setTimeout(() => alerta.remove(), 5000);
        }
    }

    handleRegister(e) {
        e.preventDefault();

        try {
            const nombre = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const telefono = document.getElementById('register-phone').value;
            const password = document.getElementById('register-password').value;
            const passwordConfirm = document.getElementById('register-password-confirm').value;

            auth.register(nombre, email, telefono, password, passwordConfirm);

            // Mostrar mensaje de éxito
            const container = document.getElementById('alerts-container');
            const alerta = document.createElement('div');
            alerta.className = 'alert alert-success alert-dismissible fade show';
            alerta.innerHTML = `
                Registro exitoso. Por favor, inicia sesión.
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;
            document.getElementById('register-form').parentNode.insertBefore(alerta, document.getElementById('register-form'));

            // Limpiar formulario
            document.getElementById('register-form').reset();

            // Cambiar a tab de login
            setTimeout(() => {
                document.querySelector('a[href="#login-tab"]').click();
            }, 2000);
        } catch (error) {
            const container = document.getElementById('alerts-container');
            const alerta = document.createElement('div');
            alerta.className = 'alert alert-danger alert-dismissible fade show';
            alerta.innerHTML = `
                ${error.message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;
            document.getElementById('register-form').parentNode.insertBefore(alerta, document.getElementById('register-form'));

            setTimeout(() => alerta.remove(), 5000);
        }
    }

    handleLogout() {
        if (confirm('¿Está seguro de que desea cerrar sesión?')) {
            auth.logout();
            this.showAuthSection();
            document.getElementById('login-form').reset();
        }
    }
}

// Instancia global
const app = new App();
