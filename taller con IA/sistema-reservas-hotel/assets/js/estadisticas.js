/**
 * MÓDULO: Estadisticas.js
 * Descripción: Cálculo y visualización de estadísticas
 * Funciones: Dashboard de datos, reportes, gráficos
 */

class EstadisticasManager {
    constructor() {
        this.chartInstances = {};
    }

    /**
     * Obtener estadísticas generales del sistema
     */
    getEstadisticasGenerales() {
        return storage.getEstadisticasGenerales();
    }

    /**
     * Obtener distribución de reservas por estado
     */
    getDistribucionEstados() {
        const reservas = storage.getAllReservas();
        const distribucion = {
            pendiente: 0,
            confirmado: 0,
            cancelado: 0
        };

        reservas.forEach(r => {
            distribucion[r.estado]++;
        });

        return distribucion;
    }

    /**
     * Obtener ingresos totales
     */
    getIngresosTotales() {
        const reservas = storage.getAllReservas()
            .filter(r => r.estado === 'confirmado');

        return reservas.reduce((total, r) => total + (r.precio_total || 0), 0);
    }

    /**
     * Obtener ingresos por tipo de habitación
     */
    getIngresosPorHabitacion() {
        const reservas = storage.getAllReservas()
            .filter(r => r.estado === 'confirmado');

        const ingresos = {
            'individual': 0,
            'doble': 0,
            'suite': 0,
            'ejecutiva': 0
        };

        reservas.forEach(r => {
            if (ingresos.hasOwnProperty(r.tipo_habitacion)) {
                ingresos[r.tipo_habitacion] += r.precio_total || 0;
            }
        });

        return ingresos;
    }

    /**
     * Obtener ingresos por período (día, semana, mes)
     */
    getIngresosPorPeriodo(periodo = 'mes') {
        const reservas = storage.getAllReservas()
            .filter(r => r.estado === 'confirmado');

        const ahora = new Date();
        let filtradas = reservas;

        switch (periodo) {
            case 'dia':
                const hoyhoy = new Date();
                hoyhoy.setHours(0, 0, 0, 0);
                filtradas = reservas.filter(r => {
                    const fecha = new Date(r.fecha_creacion);
                    fecha.setHours(0, 0, 0, 0);
                    return fecha.getTime() === hoyhoy.getTime();
                });
                break;

            case 'semana':
                const hace7Dias = new Date();
                hace7Dias.setDate(hace7Dias.getDate() - 7);
                filtradas = reservas.filter(r => 
                    new Date(r.fecha_creacion) >= hace7Dias
                );
                break;

            case 'mes':
            default:
                const hace30Dias = new Date();
                hace30Dias.setDate(hace30Dias.getDate() - 30);
                filtradas = reservas.filter(r => 
                    new Date(r.fecha_creacion) >= hace30Dias
                );
                break;

            case 'anio':
                const hace365Dias = new Date();
                hace365Dias.setFullYear(hace365Dias.getFullYear() - 1);
                filtradas = reservas.filter(r => 
                    new Date(r.fecha_creacion) >= hace365Dias
                );
                break;
        }

        return filtradas.reduce((total, r) => total + (r.precio_total || 0), 0);
    }

    /**
     * Obtener estadísticas por tipo de habitación
     */
    getEstadisticasHabitaciones() {
        const reservas = storage.getAllReservas();
        const tipos = ['individual', 'doble', 'suite', 'ejecutiva'];

        const estadisticas = {};
        tipos.forEach(tipo => {
            const reservasDeTipo = reservas.filter(r => r.tipo_habitacion === tipo);
            
            estadisticas[tipo] = {
                total_reservas: reservasDeTipo.length,
                confirmadas: reservasDeTipo.filter(r => r.estado === 'confirmado').length,
                pendientes: reservasDeTipo.filter(r => r.estado === 'pendiente').length,
                canceladas: reservasDeTipo.filter(r => r.estado === 'cancelado').length,
                ingresos_totales: reservasDeTipo
                    .filter(r => r.estado === 'confirmado')
                    .reduce((sum, r) => sum + (r.precio_total || 0), 0),
                promedio_dias: Math.ceil(
                    reservasDeTipo.reduce((sum, r) => sum + r.dias, 0) / (reservasDeTipo.length || 1)
                ),
                ocupacion_promedio: (
                    (reservasDeTipo.filter(r => r.estado === 'confirmado').length / 
                    (reservasDeTipo.length || 1)) * 100
                ).toFixed(2) + '%'
            };
        });

        return estadisticas;
    }

    /**
     * Obtener porcentaje de ocupación
     */
    getPorcentajeOcupacion() {
        const reservas = storage.getAllReservas()
            .filter(r => r.estado === 'confirmado');

        const totalReservas = storage.getAllReservas().length;

        if (totalReservas === 0) return 0;

        return ((reservas.length / totalReservas) * 100).toFixed(2);
    }

    /**
     * Obtener actividad reciente
     */
    getActividadReciente(dias = 7) {
        const historial = storage.getHistorial();
        const hace = new Date();
        hace.setDate(hace.getDate() - dias);

        return historial.filter(h => new Date(h.timestamp) >= hace)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 10);
    }

    /**
     * Obtener usuarios más activos
     */
    getUsuariosMasActivos(limite = 5) {
        const historial = storage.getHistorial();
        const actividad = {};

        historial.forEach(h => {
            if (!actividad[h.usuario_id]) {
                actividad[h.usuario_id] = 0;
            }
            actividad[h.usuario_id]++;
        });

        return Object.entries(actividad)
            .sort(([, a], [, b]) => b - a)
            .slice(0, limite)
            .map(([userId, count]) => ({
                usuario: storage.getUserById(parseInt(userId)),
                acciones: count
            }));
    }

    /**
     * Obtener tasa de cancelación
     */
    getTasaCancelacion() {
        const reservas = storage.getAllReservas();
        
        if (reservas.length === 0) return 0;

        const canceladas = reservas.filter(r => r.estado === 'cancelado').length;
        return ((canceladas / reservas.length) * 100).toFixed(2);
    }

    /**
     * Obtener promedio de precio por noche
     */
    getPromedioPrecio() {
        const reservas = storage.getAllReservas()
            .filter(r => r.estado === 'confirmado');

        if (reservas.length === 0) return 0;

        const precioPromedio = reservas.reduce((sum, r) => sum + r.precio_noche, 0) / reservas.length;
        return precioPromedio.toFixed(2);
    }

    /**
     * Obtener comparativa período anterior
     */
    getComparativaPeriolos() {
        const ingresosMes = this.getIngresosPorPeriodo('mes');
        const ingresosMesAnterior = this.getIngresosMesAnterior();

        const diferencia = ingresosMes - ingresosMesAnterior;
        const porcentajeChange = ingresosMesAnterior > 0 
            ? ((diferencia / ingresosMesAnterior) * 100).toFixed(2)
            : 0;

        return {
            mes_actual: ingresosMes,
            mes_anterior: ingresosMesAnterior,
            diferencia: diferencia,
            porcentaje_cambio: porcentajeChange
        };
    }

    /**
     * Obtener ingresos del mes anterior
     */
    getIngresosMesAnterior() {
        const reservas = storage.getAllReservas()
            .filter(r => r.estado === 'confirmado');

        const hace60Dias = new Date();
        hace60Dias.setDate(hace60Dias.getDate() - 60);
        
        const hace30Dias = new Date();
        hace30Dias.setDate(hace30Dias.getDate() - 30);

        return reservas
            .filter(r => {
                const fecha = new Date(r.fecha_creacion);
                return fecha >= hace60Dias && fecha < hace30Dias;
            })
            .reduce((sum, r) => sum + (r.precio_total || 0), 0);
    }

    /**
     * Crear gráfico de distribucion de estados
     */
    createChartEstados(elementId) {
        const ctx = document.getElementById(elementId);
        if (!ctx) return;

        const datos = this.getDistribucionEstados();
        
        if (this.chartInstances[elementId]) {
            this.chartInstances[elementId].destroy();
        }

        this.chartInstances[elementId] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Pendiente', 'Confirmado', 'Cancelado'],
                datasets: [{
                    data: [datos.pendiente, datos.confirmado, datos.cancelado],
                    backgroundColor: [
                        '#f39c12',
                        '#27ae60',
                        '#e74c3c'
                    ],
                    borderColor: ['#ffffff'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    /**
     * Crear gráfico de ingresos por habitación
     */
    createChartIngresosPorHabitacion(elementId) {
        const ctx = document.getElementById(elementId);
        if (!ctx) return;

        const datos = this.getIngresosPorHabitacion();

        if (this.chartInstances[elementId]) {
            this.chartInstances[elementId].destroy();
        }

        this.chartInstances[elementId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Individual', 'Doble', 'Suite', 'Ejecutiva'],
                datasets: [{
                    label: 'Ingresos ($)',
                    data: [
                        datos.individual,
                        datos.doble,
                        datos.suite,
                        datos.ejecutiva
                    ],
                    backgroundColor: [
                        '#3498db',
                        '#9b59b6',
                        '#e67e22',
                        '#c0392b'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    /**
     * Exportar datos a CSV
     */
    exportarCSV(nombre = 'reporte') {
        const stats = this.getEstadisticasGenerales();
        const csv = `Reporte de Estadísticas - ${new Date().toLocaleDateString()}\n\n`;
        
        const contenido = Object.entries(stats)
            .map(([key, value]) => `${key},${value}`)
            .join('\n');

        const blob = new Blob([csv + contenido], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${nombre}-${Date.now()}.csv`;
        link.click();
    }
}

// Instancia global
const estadisticas = new EstadisticasManager();
