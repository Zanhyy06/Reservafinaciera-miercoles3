/**
 * MÓDULO: Reservas.js
 * Descripción: Lógica de negocio de reservas
 * Funciones: Validaciones, cálculos de precios, gestión de estados
 */

class ReservasManager {
    constructor() {
        this.preciosHabitacion = {
            'individual': 80,
            'doble': 120,
            'suite': 200,
            'ejecutiva': 250
        };

        this.capacidades = {
            'individual': 1,
            'doble': 2,
            'suite': 3,
            'ejecutiva': 4
        };

        this.estados = ['pendiente', 'confirmado', 'cancelado'];
    }

    /**
     * Validar disponibilidad de fechas
     */
    validarDisponibilidad(tipoHabitacion, fechaEntrada, fechaSalida, excluyReservaId = null) {
        const entrada = new Date(fechaEntrada);
        const salida = new Date(fechaSalida);

        // Validar que la fecha de salida sea después de la de entrada
        if (salida <= entrada) {
            throw new Error('La fecha de salida debe ser posterior a la de entrada');
        }

        // Validar que no sea fecha pasada
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        if (entrada < hoy) {
            throw new Error('No se pueden hacer reservas para fechas pasadas');
        }

        // Validar que no sea más de 1 año en el futuro
        const unAnio = new Date();
        unAnio.setFullYear(unAnio.getFullYear() + 1);
        if (entrada > unAnio) {
            throw new Error('No se pueden hacer reservas con más de 1 año de anticipación');
        }

        // Buscar conflictos con otras reservas
        const reservas = storage.getAllReservas()
            .filter(r => r.tipo_habitacion === tipoHabitacion && r.estado !== 'cancelado');

        for (let reserva of reservas) {
            if (excluyReservaId && reserva.id === excluyReservaId) {
                continue;
            }

            const otraEntrada = new Date(reserva.fecha_entrada);
            const otraSalida = new Date(reserva.fecha_salida);

            // Verificar solapamiento
            if (entrada < otraSalida && salida > otraEntrada) {
                throw new Error(`La habitación ${tipoHabitacion} no está disponible para esas fechas`);
            }
        }

        return true;
    }

    /**
     * Validar cantidad de huéspedes
     */
    validarCantidadHuespedes(tipoHabitacion, cantidadHuespedes) {
        const capacidad = this.capacidades[tipoHabitacion];
        
        if (!capacidad) {
            throw new Error('Tipo de habitación inválido');
        }

        if (cantidadHuespedes < 1) {
            throw new Error('Debe haber al menos 1 huésped');
        }

        if (cantidadHuespedes > capacidad) {
            throw new Error(`La habitación ${tipoHabitacion} tiene capacidad máxima de ${capacidad} huéspedes`);
        }

        return true;
    }

    /**
     * Calcular precio de reserva
     */
    calcularPrecio(tipoHabitacion, fechaEntrada, fechaSalida) {
        const entrada = new Date(fechaEntrada);
        const salida = new Date(fechaSalida);
        
        const precioNoche = this.preciosHabitacion[tipoHabitacion];
        if (!precioNoche) {
            throw new Error('Tipo de habitación inválido');
        }

        const dias = Math.ceil((salida - entrada) / (1000 * 60 * 60 * 24));
        
        if (dias < 1) {
            throw new Error('La reserva debe ser de al menos 1 noche');
        }

        const precioBase = precioNoche * dias;
        
        // Aplicar descuentos según cantidad de noches
        let descuento = 0;
        if (dias >= 7) {
            descuento = precioBase * 0.10; // 10% descuento por semana
        } else if (dias >= 3) {
            descuento = precioBase * 0.05; // 5% descuento por 3+ noches
        }

        const impuestos = (precioBase - descuento) * 0.15; // 15% de impuestos
        const precioTotal = precioBase - descuento + impuestos;

        return {
            precio_noche: precioNoche,
            dias: dias,
            precio_base: precioBase,
            descuento: descuento,
            impuestos: impuestos,
            precio_total: Math.round(precioTotal * 100) / 100
        };
    }

    /**
     * Crear nueva reserva (cliente)
     */
    crearReserva(usuarioId, tipoHabitacion, cantidadHuespedes, fechaEntrada, fechaSalida, observaciones = '') {
        // Validaciones
        this.validarDisponibilidad(tipoHabitacion, fechaEntrada, fechaSalida);
        this.validarCantidadHuespedes(tipoHabitacion, cantidadHuespedes);

        // Calcular precio
        const detallesPrecio = this.calcularPrecio(tipoHabitacion, fechaEntrada, fechaSalida);

        // Crear reserva
        const reserva = storage.createReserva({
            usuario_id: usuarioId,
            tipo_habitacion: tipoHabitacion,
            cantidad_huespedes: cantidadHuespedes,
            fecha_entrada: fechaEntrada,
            fecha_salida: fechaSalida,
            observaciones: observaciones,
            ...detallesPrecio
        });

        return reserva;
    }

    /**
     * Reprogramar reserva (operador)
     */
    reprogramarReserva(reservaId, nuevaFechaEntrada, nuevaFechaSalida) {
        const reserva = storage.getReservaById(reservaId);

        if (!reserva) {
            throw new Error('Reserva no encontrada');
        }

        // Validar disponibilidad con la reserva actual excluida
        this.validarDisponibilidad(
            reserva.tipo_habitacion,
            nuevaFechaEntrada,
            nuevaFechaSalida,
            reservaId
        );

        // Calcular nuevo precio
        const nuevosPrecios = this.calcularPrecio(
            reserva.tipo_habitacion,
            nuevaFechaEntrada,
            nuevaFechaSalida
        );

        // Actualizar reserva
        const reservaActualizada = storage.updateReserva(reservaId, {
            fecha_entrada: nuevaFechaEntrada,
            fecha_salida: nuevaFechaSalida,
            ...nuevosPrecios,
            usuario_id_actualizador: auth.currentUser.id
        });

        storage.addHistorial({
            tipo: 'reprogramar',
            entidad: 'reserva',
            entidad_id: reservaId,
            usuario_id: auth.currentUser.id,
            descripcion: `Reserva reprogramada: ${reserva.fecha_entrada} -> ${nuevaFechaEntrada}`,
            detalles: {
                fecha_anterior: reserva.fecha_entrada,
                fecha_nueva: nuevaFechaEntrada
            }
        });

        return reservaActualizada;
    }

    /**
     * Cambiar estado de reserva (admin/operador)
     */
    cambiarEstadoReserva(reservaId, nuevoEstado, motivo = '') {
        const reserva = storage.getReservaById(reservaId);

        if (!reserva) {
            throw new Error('Reserva no encontrada');
        }

        if (!this.estados.includes(nuevoEstado)) {
            throw new Error('Estado inválido');
        }

        if (reserva.estado === nuevoEstado) {
            throw new Error('La reserva ya tiene ese estado');
        }

        const estadoAnterior = reserva.estado;
        const reservaActualizada = storage.updateReserva(reservaId, {
            estado: nuevoEstado,
            usuario_id_actualizador: auth.currentUser.id,
            motivo_cambio: motivo
        });

        storage.addHistorial({
            tipo: 'cambiar_estado',
            entidad: 'reserva',
            entidad_id: reservaId,
            usuario_id: auth.currentUser.id,
            descripcion: `Estado cambiado: ${estadoAnterior} -> ${nuevoEstado}`,
            detalles: {
                estado_anterior: estadoAnterior,
                estado_nuevo: nuevoEstado,
                motivo: motivo
            }
        });

        return reservaActualizada;
    }

    /**
     * Cancelar reserva propia (cliente)
     */
    cancelarReservaPropia(reservaId) {
        const reserva = storage.getReservaById(reservaId);

        if (!reserva) {
            throw new Error('Reserva no encontrada');
        }

        if (reserva.usuario_id !== auth.currentUser.id) {
            throw new Error('No tienes permiso para cancelar esta reserva');
        }

        if (reserva.estado === 'cancelado') {
            throw new Error('La reserva ya está cancelada');
        }

        // Validar que no esté dentro de 24 horas
        const entrada = new Date(reserva.fecha_entrada);
        const ahora = new Date();
        const horasRestantes = (entrada - ahora) / (1000 * 60 * 60);

        if (horasRestantes < 24) {
            throw new Error('No se puede cancelar una reserva con menos de 24 horas de anticipación');
        }

        return storage.cancelReserva(reservaId, auth.currentUser.id);
    }

    /**
     * Obtener descripción de estado
     */
    getEstadoDescription(estado) {
        const descriptions = {
            'pendiente': 'Pendiente de Confirmación',
            'confirmado': 'Confirmado',
            'cancelado': 'Cancelado'
        };
        return descriptions[estado] || estado;
    }

    /**
     * Obtener badge CSS para el estado
     */
    getEstadoBadgeClass(estado) {
        const badges = {
            'pendiente': 'badge-pending',
            'confirmado': 'badge-confirmado',
            'cancelado': 'badge-cancelado'
        };
        return badges[estado] || 'badge-secondary';
    }

    /**
     * Obtener reservas por fecha (para operador)
     */
    getReservasPorFecha(fecha) {
        const reservas = storage.getAllReservas()
            .filter(r => r.estado !== 'cancelado');

        const diaEspecifico = new Date(fecha);
        return reservas.filter(r => {
            const entrada = new Date(r.fecha_entrada);
            const salida = new Date(r.fecha_salida);
            
            return entrada <= diaEspecifico && salida > diaEspecifico;
        });
    }

    /**
     * Obtener recomendaciones de precio
     */
    getRecomendacionPrecio(tipoHabitacion) {
        const precioBase = this.preciosHabitacion[tipoHabitacion];
        return {
            precioBase,
            precioConDescuentoSemana: precioBase * 0.90,
            precioConImpuestos: precioBase * 1.15
        };
    }

    /**
     * Validar si se puede cancelar una reserva
     */
    puedeCancelarse(reserva) {
        if (reserva.estado === 'cancelado') {
            return { puede: false, razon: 'La reserva ya está cancelada' };
        }

        const entrada = new Date(reserva.fecha_entrada);
        const ahora = new Date();
        const horasRestantes = (entrada - ahora) / (1000 * 60 * 60);

        if (horasRestantes < 24) {
            return { puede: false, razon: 'No se puede cancelar con menos de 24 horas de anticipación' };
        }

        return { puede: true, razon: 'Puede cancelarse' };
    }

    /**
     * Obtener resumen de ocupación
     */
    getResumenOcupacion() {
        const hoy = new Date();
        const tiposHabitacion = Object.keys(this.preciosHabitacion);
        
        const resumen = {};
        tiposHabitacion.forEach(tipo => {
            const reservasHoy = storage.getAllReservas().filter(r => {
                const entrada = new Date(r.fecha_entrada);
                const salida = new Date(r.fecha_salida);
                return r.tipo_habitacion === tipo && 
                       r.estado !== 'cancelado' &&
                       entrada <= hoy && 
                       salida > hoy;
            });
            resumen[tipo] = reservasHoy.length;
        });

        return resumen;
    }
}

// Instancia global
const reservas = new ReservasManager();
