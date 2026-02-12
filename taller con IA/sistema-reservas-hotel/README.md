# 🏨 SISTEMA DE RESERVAS HOTELERO - HOTEL PRIME SERVICES

## 📋 Descripción

Sistema profesional completo de gestión de reservas hoteleras desarrollado con **HTML5**, **CSS3**, **Bootstrap 5**, **JavaScript vanilla** y **localStorage**.

Incluye gestión de:
- 👥 Clientes, Operadores y Administradores
- 📅 Reservas con validación de disponibilidad
- 💰 Cálculo automático de precios con descuentos
- 📊 Estadísticas y reportes detallados
- 📜 Historial completo de movimientos
- 🔐 Control de acceso basado en roles

---

## 🚀 Características Principales

### Para CLIENTES:
- ✅ Registro e inicio de sesión seguro
- ✅ Crear reservas con validación de fechas
- ✅ Visualizar el cálculo de precio en tiempo real
- ✅ Gestionar mis reservas (ver, cancelar)
- ✅ Historial de todas mis reservas con filtros
- ✅ Validación de disponibilidad en tiempo real

### Para OPERADORES:
- ✅ Dashboard con métricas en tiempo real
- ✅ Agenda diaria de check-ins y check-outs
- ✅ Confirmar reservas pendientes
- ✅ Reprogramar fechas de reservas
- ✅ Consultar disponibilidad de habitaciones
- ✅ Reportes operacionales

### Para ADMINISTRADORES:
- ✅ Ver y gestionar TODAS las reservas
- ✅ Cambiar estados de reservas
- ✅ Eliminar reservas
- ✅ Gestionar usuarios (crear, editar, eliminar)
- ✅ Panel de estadísticas avanzadas
- ✅ Gráficos de ingresos y ocupación
- ✅ Historial de auditoría completo
- ✅ Exportar reportes

---

## 🔧 Requisitos Previos

### Navegadores Soportados:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### No Requiere Instalación:
- ✅ Ejecutar directamente con `Open with Live Server`
- ✅ O abrir `index.html` en el navegador
- ✅ No se necesita servidor
- ✅ No se necesitan dependencias externas (excepto CDNs)

---

## 📦 Estructura de Carpetas

```
sistema-reservas-hotel/
├── index.html                 # Archivo principal
├── assets/
│   ├── css/
│   │   └── styles.css         # Estilos personalizados
│   ├── js/
│   │   ├── storage.js         # Gestión de localStorage
│   │   ├── auth.js            # Autenticación y roles
│   │   ├── reservas.js        # Lógica de negocio
│   │   ├── estadisticas.js    # Cálculos y gráficos
│   │   └── app.js             # Orquestador principal
│   └── images/                # Imágenes y logos
└── docs/
    └── ARQUITECTURA_Y_PROMPTS.md  # Documentación técnica

```

---

## 🎯 Cómo Usar

### 1️⃣ Paso 1: Descargar o Clonar

```bash
# Si tienes git
git clone <url-del-repositorio>

# O simplemente descargar los archivos
```

### 2️⃣ Paso 2: Abrir en Navegador

**Opción A: Con Live Server (Recomendado)**
```
1. Click derecho en index.html
2. "Open with Live Server"
3. Se abrirá en http://localhost:5500
```

**Opción B: Doble click directo**
```
1. Hacer doble click en index.html
2. Se abrirá con navegador por defecto
```

### 3️⃣ Paso 3: Usar Credenciales de Demo

**ADMINISTRADOR:**
```
Email: admin@hotel.com
Contraseña: admin123
```

**OPERADOR:**
```
Email: operador@hotel.com
Contraseña: operador123
```

**CLIENTE:**
```
Email: cliente@hotel.com
Contraseña: cliente123
```

---

## 📚 Guía de Uso por Rol

### 🎯 CLIENTE

**Crear una Reserva:**
1. Click en "Crear Reserva" (menú izquierdo)
2. Seleccionar tipo de habitación
3. Establecer cantidad de huéspedes
4. Seleccionar fechas (mínimo 1 noche)
5. Ver cálculo automático de precio
6. Agregar observaciones (opcional)
7. Click en "Crear Reserva"

**Ver Mis Reservas:**
1. Click en "Mis Reservas"
2. Se mostrarán todas tus reservas activas
3. Cada tarjeta muestra: fechas, precio, estado
4. Botón "Ver" para más detalles
5. Botón "Cancelar" si aplica (>24h antes de entrada)

**Consultar Historial:**
1. Click en "Historial"
2. Usar filtro para buscar por ID o estado
3. Ver todas tus reservas pasadas y presentes

### 🔧 OPERADOR

**Agendar el Día:**
1. Click en "Agenda Diaria"
2. Seleccionar fecha con input
3. Ver todas las reservas del día
4. Inspector muestra: cliente, habitación, estado

**Confirmar Reservas Pendientes:**
1. Click en "Confirmar Reservas"
2. Ver lista de pendientes
3. Click en "Confirmar" para pasar a confirmada
4. O "Rechazar" para cancelarla

**Reprogramar Fechas:**
1. Click en "Reprogramar"
2. Buscar reserva por ID o cliente
3. Click en botón "Reprogramar"
4. Establecer nuevas fechas
5. Sistema valida automáticamente disponibilidad
6. Click en "Guardar"

### 👑 ADMINISTRADOR

**Gestionar Todas Las Reservas:**
1. Click en "Todas las Reservas"
2. Usar filtros (búsqueda por cliente/ID)
3. Filtrar por estado (pendiente, confirmado, cancelado)
4. Click en "Ver" para detalles completos
5. Click en "Editar" para cambiar estado
6. Click en "Eliminar" para remover

**Gestionar Usuarios:**
1. Click en "Gestionar Usuarios"
2. Click en "+ Nuevo Usuario" (botón azul)
3. Completar datos: nombre, email, teléfono, rol, contraseña
4. Click "Guardar"
5. Para eliminar: click en icono 🗑️

**Ver Estadísticas:**
1. Click en "Estadísticas"
2. Ver gráficos:
   - Pastel: Distribución de estados
   - Barras: Ingresos por tipo de habitación
3. Ver tabla: Detalle por tipo de habitación
   - Total de reservas
   - Confirmadas
   - Ingresos
   - Promedio de días
   - Ocupación %

**Auditoría y Historial:**
1. Click en "Historial Movimientos"
2. Filtrar por:
   - Usuario
   - Tipo de acción (crear, actualizar, cancelar)
   - Fecha
3. Ver registro cronológico de todas las acciones

---

## 💡 Ejemplos de Uso

### Crear una Reserva (Cliente)
```
1. Registro: juan@ejemplo.com / contraseña123 / 555-1234
2. Login con esas credenciales
3. Click "Crear Reserva"
4. Seleccionar "Suite" ($200/noche)
5. 2 huéspedes
6. Del 15 al 22 febrero (7 noches)
7. Observaciones: "Aniversario"
8. Total calculado: (200×7) - (10% descuento) + (15% impuestos) = $1,449
```

### Confirmar Reserva (Operador)
```
1. Login: operador@hotel.com / operador123
2. Click "Confirmar Reservas"
3. Ver lista de pendientes
4. Click "Confirmar" en la reserva de Juan
5. Se pasa a estado "Confirmado"
6. Se registra en historial
```

### Ver Estadísticas (Admin)
```
1. Login: admin@hotel.com / admin123
2. Click "Dashboard" - Ver resumen en tarjetas
3. Click "Estadísticas"
4. Analizar gráficos de ingresos y ocupación
5. Revisar detalle de cada tipo de habitación
```

---

## 🎨 Paleta de Colores

| Elemento | Color | Uso |
|----------|-------|-----|
| Primario | #667eea - #764ba2 | Botones principales, encabezados |
| Éxito | #27ae60 | Estados confirmados, acciones positivas |
| Advertencia | #f39c12 | Pendientes, precaución |
| Peligro | #e74c3c | Cancelados, eliminación |
| Info | #3498db | Información, detalles |
| Fondo | #f8f9fa | Background principal |

---

## 📊 Cálculo de Precios

### Tarifas Base (por noche):
- Individual: $80
- Doble: $120
- Suite: $200
- Ejecutiva: $250

### Descuentos:
- 1-2 noches: 0%
- 3-6 noches: 5%
- 7+ noches: 10%

### Impuestos:
- IVA: 15% (sobre monto después de descuento)

### Ejemplo:
```
Habitación Doble, 3 noches
├─ Precio base: 120 × 3 = $360
├─ Descuento (5%): -$18
├─ Subtotal: $342
├─ Impuestos (15%): +$51.30
└─ TOTAL: $393.30
```

---

## 🔒 Seguridad

### Implementado:
- ✅ Validación de credenciales
- ✅ Control de acceso por rol
- ✅ Ocultamiento de menú según rol
- ✅ Validación de disponibilidad de habitaciones
- ✅ Prevención de cancelación en últimas 24h
- ✅ Historial de auditoría completo

### Limitaciones (Prototipo):
- ❌ Contraseñas en texto plano (local de demostración)
- ❌ No hay encriptación HTTP
- ❌ localStorage no encriptado

### Para PRODUCCIÓN agregar:
- ✅ HTTPS/SSL
- ✅ Hash de contraseñas (bcrypt)
- ✅ Tokens JWT con expiración
- ✅ 2FA para admins
- ✅ Rate limiting
- ✅ Encriptación de datos sensibles

---

## 💾 Datos y Persistencia

### Almacenamiento:
- Todo se guarda en **localStorage** del navegador
- ~5MB máximo de capacidad
- Persiste incluso cerrando el navegador
- Datos específicos del dispositivo

### Limpiar Datos:
```javascript
// En consola del navegador (F12)
localStorage.clear()
// Luego recargar la página (F5)
```

---

## 🐛 Solución de Problemas

### "No puedo iniciar sesión"
- Verifica credenciales correctas
- Usa credenciales de demo exactamente como se muestran
- Limpia localStorage: `localStorage.clear()`

### "Las reservas no aparecen"
- Asegúrate de estar logueado como el mismo usuario
- Cada usuario solo ve sus propias reservas
- Administrador ve todas

### "No puedo cancelar mi reserva"
- Debe haber al menos 24 horas antes de check-in
- Si es muy próxima, solo admin puede cancelar

### "Error de disponibilidad"
- La habitación ya está reservada para esas fechas
- Intenta con fechas diferentes
- Elige otro tipo de habitación

### "Los datos se borraron"
- localStorage se borra al limpiar datos del navegador
- O si cambias a navegación privada
- Usa navegación normal para persistencia

---

## 📱 Compatibilidad

### Desktop:
- ✅ Totalmente funcional
- ✅ Ancho óptimo: 1200px+

### Tablet:
- ✅ Responsive completo
- ✅ Menú adaptado

### Mobile:
- ✅ Completamente responsive
- ✅ Toque optimizado
- ✅ Orientación vertical recomendada

---

## 🧪 Pruebas Recomendadas

1. **Crear 5 reservas** como cliente
2. **Confirmar 3** como operador
3. **Ver estadísticas** como admin
4. **Filtrar historial** por fecha
5. **Cancelar una reserva** (si aplica)
6. **Cambiar estado** desde admin
7. **Crear nuevo usuario** desde admin
8. **Acceder historial de movimientos**

---

## 📞 Soporte

Parámetros incluidos en el sistema:
- Email: se valida formato
- Teléfono: soporte internacional
- Fechas: validación de rango
- Precios: cálculo automático con descuentos
- Estados: máquina de estados integrada

---

## 📄 Licencia

Este proyecto es de demostración y está disponible para uso educativo.

---

## 👨‍💻 Autor

**Sistema de Reservas - Hotel Prime Services**
Versión: 1.0 (Febrero 2024)

---

## 📚 Documentación

Para más detalles técnicos sobre:
- Arquitectura del sistema
- Estructura de datos
- Validaciones y lógica
- 15 Prompts arquitectónicos

Revisar: `docs/ARQUITECTURA_Y_PROMPTS.md`

---

**¡Gracias por usar Hotel Prime Services! 🏨**
