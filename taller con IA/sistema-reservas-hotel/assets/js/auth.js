/**
 * MÓDULO: Auth.js
 * Descripción: Autenticación de usuarios y gestión de roles
 * Funciones: Login, registro, protección de vistas según rol
 */

class AuthManager {
    constructor() {
        this.CURRENT_USER_KEY = 'hotel_current_user';
        this.currentUser = this.getCurrentUser();
    }

    /**
     * Registrar nuevo usuario
     */
    register(nombre, email, telefono, password, passwordConfirm) {
        // Validaciones
        if (!this.validarEmail(email)) {
            throw new Error('Email inválido');
        }

        if (password !== passwordConfirm) {
            throw new Error('Las contraseñas no coinciden');
        }

        if (password.length < 6) {
            throw new Error('La contraseña debe tener al menos 6 caracteres');
        }

        if (storage.getUserByEmail(email)) {
            throw new Error('El email ya está registrado');
        }

        // Crear usuario
        const nuevoUsuario = storage.createUser({
            nombre,
            email,
            telefono,
            password,
            rol: 'cliente'
        });

        storage.addHistorial({
            tipo: 'crear',
            entidad: 'usuario',
            entidad_id: nuevoUsuario.id,
            usuario_id: 0,
            descripcion: `Nuevo usuario registrado: ${nombre}`,
            detalles: { email }
        });

        return nuevoUsuario;
    }

    /**
     * Login de usuario
     */
    login(email, password) {
        const usuario = storage.getUserByEmail(email);

        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }

        if (usuario.password !== password) {
            throw new Error('Contraseña incorrecta');
        }

        if (usuario.estado !== 'activo') {
            throw new Error('Cuenta desactivada. Contacte al administrador');
        }

        this.setCurrentUser(usuario);

        storage.addHistorial({
            tipo: 'login',
            entidad: 'usuario',
            entidad_id: usuario.id,
            usuario_id: usuario.id,
            descripcion: `Login: ${usuario.nombre}`,
            detalles: { rol: usuario.rol }
        });

        return usuario;
    }

    /**
     * Logout del usuario actual
     */
    logout() {
        if (this.currentUser) {
            storage.addHistorial({
                tipo: 'logout',
                entidad: 'usuario',
                entidad_id: this.currentUser.id,
                usuario_id: this.currentUser.id,
                descripcion: `Logout: ${this.currentUser.nombre}`,
                detalles: {}
            });
        }

        localStorage.removeItem(this.CURRENT_USER_KEY);
        this.currentUser = null;
    }

    /**
     * Obtener usuario actual
     */
    getCurrentUser() {
        const userData = localStorage.getItem(this.CURRENT_USER_KEY);
        return userData ? JSON.parse(userData) : null;
    }

    /**
     * Establecer usuario actual
     */
    setCurrentUser(usuario) {
        localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(usuario));
        this.currentUser = usuario;
    }

    /**
     * Verificar si el usuario está autenticado
     */
    isAuthenticated() {
        return this.currentUser !== null;
    }

    /**
     * Obtener rol del usuario actual
     */
    getCurrentRole() {
        return this.currentUser ? this.currentUser.rol : null;
    }

    /**
     * Verificar si el usuario tiene un rol específico
     */
    hasRole(roles) {
        if (!this.currentUser) return false;
        
        if (typeof roles === 'string') {
            return this.currentUser.rol === roles;
        }
        
        return roles.includes(this.currentUser.rol);
    }

    /**
     * Verificar permisos específicos basados en rol
     */
    hasPermission(accion) {
        if (!this.currentUser) return false;

        const permisos = {
            'admin': [
                'ver_todas_reservas',
                'cambiar_estado_reserva',
                'eliminar_reserva',
                'gestionar_usuarios',
                'ver_estadisticas',
                'ver_historial',
                'crear_reserva_admin'
            ],
            'operador': [
                'confirmar_reserva',
                'reprogramar_reserva',
                'ver_agenda_diaria',
                'ver_reservas_pendientes'
            ],
            'cliente': [
                'crear_reserva',
                'ver_mis_reservas',
                'cancelar_reserva_propia',
                'ver_historial_propio'
            ]
        };

        const rolesConPermiso = Object.entries(permisos)
            .filter(([, acciones]) => acciones.includes(accion))
            .map(([rol]) => rol);

        return rolesConPermiso.includes(this.currentUser.rol);
    }

    /**
     * Validar email
     */
    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    /**
     * Validar contraseña fuerte
     */
    esSeniaFuerte(password) {
        // Al menos 8 caracteres
        // Al menos una mayúscula
        // Al menos un número
        // Al menos un carácter especial
        const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return regex.test(password);
    }

    /**
     * Cambiar contraseña del usuario actual
     */
    changePassword(passwordActual, passwordNueva, passwordConfirm) {
        if (!this.currentUser) {
            throw new Error('No hay usuario autenticado');
        }

        if (this.currentUser.password !== passwordActual) {
            throw new Error('Contraseña actual incorrecta');
        }

        if (passwordNueva !== passwordConfirm) {
            throw new Error('Las contraseñas no coinciden');
        }

        if (passwordNueva.length < 6) {
            throw new Error('La contraseña debe tener al menos 6 caracteres');
        }

        storage.updateUser(this.currentUser.id, {
            password: passwordNueva
        });

        this.currentUser.password = passwordNueva;
        this.setCurrentUser(this.currentUser);

        storage.addHistorial({
            tipo: 'cambiar_password',
            entidad: 'usuario',
            entidad_id: this.currentUser.id,
            usuario_id: this.currentUser.id,
            descripcion: `Contraseña cambiada`,
            detalles: {}
        });

        return true;
    }

    /**
     * Obtener descripción legible del rol
     */
    getRoleDescription(role) {
        const descriptions = {
            'admin': 'Administrador',
            'operador': 'Operador',
            'cliente': 'Cliente'
        };
        return descriptions[role] || role;
    }

    /**
     * Obtener badge CSS para el rol
     */
    getRoleBadgeClass(role) {
        const badges = {
            'admin': 'badge-admin',
            'operador': 'badge-operador',
            'cliente': 'badge-cliente'
        };
        return badges[role] || 'badge-secondary';
    }
}

// Instancia global
const auth = new AuthManager();
