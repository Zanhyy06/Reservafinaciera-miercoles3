/**
 * MÓDULO: Storage.js
 * Descripción: Gestión de localStorage para persistencia de datos
 * Funciones: CRUD de usuarios, reservas e historial
 */

class StorageManager {
    constructor() {
        this.USERS_KEY = 'hotel_users';
        this.RESERVAS_KEY = 'hotel_reservas';
        this.HISTORIAL_KEY = 'hotel_historial';
        this.CURRENT_USER_KEY = 'hotel_current_user';
        this.COUNTER_KEY = 'hotel_id_counter';
        
        this.initializeDefaultData();
    }

    /**
     * Inicializa datos por defecto en localStorage si no existen
     */
    initializeDefaultData() {
        if (!localStorage.getItem(this.USERS_KEY)) {
            const defaultUsers = [
                {
                    id: 1,
                    nombre: 'Administrador Sistema',
                    email: 'admin@hotel.com',
                    password: 'admin123',
                    telefono: '+34 600 000 001',
                    rol: 'admin',
                    estado: 'activo',
                    fecha_creacion: new Date().toISOString()
                },
                {
                    id: 2,
                    nombre: 'Operador Hotel',
                    email: 'operador@hotel.com',
                    password: 'operador123',
                    telefono: '+34 600 000 002',
                    rol: 'operador',
                    estado: 'activo',
                    fecha_creacion: new Date().toISOString()
                },
                {
                    id: 3,
                    nombre: 'Cliente Ejemplo',
                    email: 'cliente@hotel.com',
                    password: 'cliente123',
                    telefono: '+34 600 000 003',
                    rol: 'cliente',
                    estado: 'activo',
                    fecha_creacion: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.USERS_KEY, JSON.stringify(defaultUsers));
        }

        if (!localStorage.getItem(this.RESERVAS_KEY)) {
            localStorage.setItem(this.RESERVAS_KEY, JSON.stringify([]));
        }

        if (!localStorage.getItem(this.HISTORIAL_KEY)) {
            localStorage.setItem(this.HISTORIAL_KEY, JSON.stringify([]));
        }

        if (!localStorage.getItem(this.COUNTER_KEY)) {
            localStorage.setItem(this.COUNTER_KEY, '100');
        }
    }

    /**
     * =================== USUARIOS ===================
     */

    /**
     * Obtener todos los usuarios
     */
    getAllUsers() {
        const users = localStorage.getItem(this.USERS_KEY);
        return users ? JSON.parse(users) : [];
    }

    /**
     * Obtener usuario por ID
     */
    getUserById(id) {
        const users = this.getAllUsers();
        return users.find(user => user.id === id);
    }

    /**
     * Buscar usuario por email
     */
    getUserByEmail(email) {
        const users = this.getAllUsers();
        return users.find(user => user.email.toLowerCase() === email.toLowerCase());
    }

    /**
     * Crear nuevo usuario
     */
    createUser(userData) {
        const users = this.getAllUsers();
        const newUser = {
            id: Math.max(...users.map(u => u.id || 0), 0) + 1,
            ...userData,
            estado: 'activo',
            fecha_creacion: new Date().toISOString()
        };
        users.push(newUser);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
        return newUser;
    }

    /**
     * Actualizar usuario
     */
    updateUser(id, updateData) {
        const users = this.getAllUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updateData };
            localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
            return users[index];
        }
        return null;
    }

    /**
     * Eliminar usuario
     */
    deleteUser(id) {
        const users = this.getAllUsers();
        const filtered = users.filter(u => u.id !== id);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(filtered));
        return true;
    }

    /**
     * =================== RESERVAS ===================
     */

    /**
     * Obtener todas las reservas
     */
    getAllReservas() {
        const reservas = localStorage.getItem(this.RESERVAS_KEY);
        return reservas ? JSON.parse(reservas) : [];
    }

    /**
     * Obtener reserva por ID
     */
    getReservaById(id) {
        const reservas = this.getAllReservas();
        return reservas.find(r => r.id === id);
    }

    /**
     * Obtener reservas por usuario
     */
    getReservasByUserId(userId) {
        const reservas = this.getAllReservas();
        return reservas.filter(r => r.usuario_id === userId);
    }

    /**
     * Crear nueva reserva
     */
    createReserva(reservaData) {
        const reservas = this.getAllReservas();
        const counter = parseInt(localStorage.getItem(this.COUNTER_KEY)) || 100;
        
        const newReserva = {
            id: counter + 1,
            ...reservaData,
            estado: 'pendiente',
            fecha_creacion: new Date().toISOString(),
            ultima_actualizacion: new Date().toISOString()
        };

        reservas.push(newReserva);
        localStorage.setItem(this.RESERVAS_KEY, JSON.stringify(reservas));
        localStorage.setItem(this.COUNTER_KEY, (counter + 1).toString());

        // Registrar en historial
        this.addHistorial({
            tipo: 'crear',
            entidad: 'reserva',
            entidad_id: newReserva.id,
            usuario_id: reservaData.usuario_id,
            descripcion: `Nueva reserva creada: ${reservaData.tipo_habitacion}`,
            detalles: newReserva
        });

        return newReserva;
    }

    /**
     * Actualizar reserva
     */
    updateReserva(id, updateData) {
        const reservas = this.getAllReservas();
        const index = reservas.findIndex(r => r.id === id);
        
        if (index !== -1) {
            const oldReserva = reservas[index];
            reservas[index] = {
                ...reservas[index],
                ...updateData,
                ultima_actualizacion: new Date().toISOString()
            };
            localStorage.setItem(this.RESERVAS_KEY, JSON.stringify(reservas));

            // Registrar cambios en historial
            const cambios = Object.keys(updateData).filter(k => oldReserva[k] !== updateData[k]);
            this.addHistorial({
                tipo: 'actualizar',
                entidad: 'reserva',
                entidad_id: id,
                usuario_id: updateData.usuario_id_actualizador || 0,
                descripcion: `Reserva actualizada: ${cambios.join(', ')}`,
                detalles: { campos_modificados: cambios }
            });

            return reservas[index];
        }
        return null;
    }

    /**
     * Cambiar estado de reserva
     */
    changeReservaState(id, nuevoEstado, usuarioId) {
        return this.updateReserva(id, { 
            estado: nuevoEstado,
            usuario_id_actualizador: usuarioId
        });
    }

    /**
     * Cancelar reserva
     */
    cancelReserva(id, usuarioId) {
        const reserva = this.getReservaById(id);
        if (reserva) {
            this.updateReserva(id, {
                estado: 'cancelado',
                usuario_id_actualizador: usuarioId,
                fecha_cancelacion: new Date().toISOString()
            });

            this.addHistorial({
                tipo: 'cancelar',
                entidad: 'reserva',
                entidad_id: id,
                usuario_id: usuarioId,
                descripcion: `Reserva cancelada: ${reserva.tipo_habitacion}`,
                detalles: { razon: 'Cancelada por usuario' }
            });

            return true;
        }
        return false;
    }

    /**
     * Eliminar reserva
     */
    deleteReserva(id) {
        const reservas = this.getAllReservas();
        const index = reservas.findIndex(r => r.id === id);
        
        if (index !== -1) {
            const reserva = reservas[index];
            reservas.splice(index, 1);
            localStorage.setItem(this.RESERVAS_KEY, JSON.stringify(reservas));
            
            this.addHistorial({
                tipo: 'eliminar',
                entidad: 'reserva',
                entidad_id: id,
                usuario_id: 0,
                descripcion: `Reserva eliminada: ${reserva.tipo_habitacion}`,
                detalles: {}
            });

            return true;
        }
        return false;
    }

    /**
     * Obtener reservas por rango de fechas
     */
    getReservasByDateRange(fechaInicio, fechaFin) {
        const reservas = this.getAllReservas();
        return reservas.filter(r => {
            const checkIn = new Date(r.fecha_entrada).getTime();
            const checkOut = new Date(r.fecha_salida).getTime();
            const inicio = new Date(fechaInicio).getTime();
            const fin = new Date(fechaFin).getTime();
            
            return (checkIn <= fin) && (checkOut >= inicio);
        });
    }

    /**
     * =================== HISTORIAL ===================
     */

    /**
     * Agregar registro al historial
     */
    addHistorial(registro) {
        const historial = localStorage.getItem(this.HISTORIAL_KEY);
        const historialArray = historial ? JSON.parse(historial) : [];

        const newRecord = {
            id: Math.max(...historialArray.map(h => h.id || 0), 0) + 1,
            ...registro,
            timestamp: new Date().toISOString()
        };

        historialArray.push(newRecord);
        localStorage.setItem(this.HISTORIAL_KEY, JSON.stringify(historialArray));
        return newRecord;
    }

    /**
     * Obtener historial completo
     */
    getHistorial() {
        const historial = localStorage.getItem(this.HISTORIAL_KEY);
        return historial ? JSON.parse(historial) : [];
    }

    /**
     * Obtener historial filtrado
     */
    getHistorialFiltrado(filtros = {}) {
        let historial = this.getHistorial();

        if (filtros.usuario_id) {
            historial = historial.filter(h => h.usuario_id === filtros.usuario_id);
        }

        if (filtros.tipo) {
            historial = historial.filter(h => h.tipo === filtros.tipo);
        }

        if (filtros.entidad) {
            historial = historial.filter(h => h.entidad === filtros.entidad);
        }

        if (filtros.fecha) {
            const fecha = new Date(filtros.fecha).toDateString();
            historial = historial.filter(h => 
                new Date(h.timestamp).toDateString() === fecha
            );
        }

        if (filtros.busqueda) {
            const busqueda = filtros.busqueda.toLowerCase();
            historial = historial.filter(h =>
                h.descripcion.toLowerCase().includes(busqueda) ||
                h.entidad_id.toString().includes(busqueda)
            );
        }

        // Ordenar por fecha descendente
        return historial.sort((a, b) => 
            new Date(b.timestamp) - new Date(a.timestamp)
        );
    }

    /**
     * Limpiar historial antiguo (mayor a X días)
     */
    limpiarHistorialAntiguo(dias = 90) {
        const historial = this.getHistorial();
        const ahora = new Date().getTime();
        const milisegundosPorDia = 24 * 60 * 60 * 1000;

        const historialFiltrado = historial.filter(h => {
            const antiguedad = ahora - new Date(h.timestamp).getTime();
            return antiguedad < (dias * milisegundosPorDia);
        });

        localStorage.setItem(this.HISTORIAL_KEY, JSON.stringify(historialFiltrado));
        return historialFiltrado.length;
    }

    /**
     * =================== DATOS PARA ESTADÍSTICAS ===================
     */

    /**
     * Obtener estadísticas generales
     */
    getEstadisticasGenerales() {
        const reservas = this.getAllReservas();
        const usuarios = this.getAllUsers();

        return {
            total_usuarios: usuarios.length,
            total_reservas: reservas.length,
            clientes: usuarios.filter(u => u.rol === 'cliente').length,
            operadores: usuarios.filter(u => u.rol === 'operador').length,
            administradores: usuarios.filter(u => u.rol === 'admin').length,
            reservas_pendientes: reservas.filter(r => r.estado === 'pendiente').length,
            reservas_confirmadas: reservas.filter(r => r.estado === 'confirmado').length,
            reservas_canceladas: reservas.filter(r => r.estado === 'cancelado').length,
            ingresos_totales: reservas
                .filter(r => r.estado === 'confirmado')
                .reduce((sum, r) => sum + (r.precio_total || 0), 0)
        };
    }

    /**
     * Obtener ingresos por tipo de habitación
     */
    getIngresosPorHabitacion() {
        const reservas = this.getAllReservas().filter(r => r.estado === 'confirmado');
        const ingresos = {};

        reservas.forEach(r => {
            if (!ingresos[r.tipo_habitacion]) {
                ingresos[r.tipo_habitacion] = 0;
            }
            ingresos[r.tipo_habitacion] += r.precio_total || 0;
        });

        return ingresos;
    }

    /**
     * Obtener ocupación de habitaciones
     */
    getOcupacionHabitaciones() {
        const reservas = this.getAllReservas().filter(r => r.estado === 'confirmado');
        const tipos = ['individual', 'doble', 'suite', 'ejecutiva'];
        const ocupacion = {};

        tipos.forEach(tipo => {
            ocupacion[tipo] = reservas.filter(r => r.tipo_habitacion === tipo).length;
        });

        return ocupacion;
    }

    /**
     * Limpiar todos los datos (útil para testing)
     */
    limpiarTodo() {
        localStorage.removeItem(this.USERS_KEY);
        localStorage.removeItem(this.RESERVAS_KEY);
        localStorage.removeItem(this.HISTORIAL_KEY);
        localStorage.removeItem(this.COUNTER_KEY);
        localStorage.removeItem(this.CURRENT_USER_KEY);
        this.initializeDefaultData();
    }
}

// Instancia global
const storage = new StorageManager();
