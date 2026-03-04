# 🔐 Credenciales de Acceso - CityTransit Dashboard

## 👥 Cuentas de Prueba Disponibles

### 1️⃣ Administrador Principal
```
Email: admin@citytransit.com
Password: admin123
Rol: ADMIN
```
**Acceso completo**: Ver todos los módulos, gestionar usuarios, configuraciones del sistema

---

### 2️⃣ Operador de Sistema
```
Email: operador@citytransit.com
Password: operador123
Rol: OPERADOR
```
**Acceso operativo**: Gestión de rutas, vehículos, tarjetas, monitoreo en tiempo real

---

### 3️⃣ Usuario Demo
```
Email: demo@citytransit.com
Password: demo123
Rol: ADMIN
```
**Cuenta de demostración**: Para pruebas y presentaciones

---

## 🚀 Cómo Iniciar Sesión

1. Abre tu navegador en: **http://localhost:3001**

2. Serás redirigido a la página de login

3. Ingresa una de las credenciales de arriba

4. Haz clic en **"Iniciar Sesión"**

5. ¡Listo! Serás redirigido al dashboard

---

## 🎯 URLs Importantes

| Página | URL |
|--------|-----|
| **Login** | http://localhost:3001/login |
| **Dashboard Principal** | http://localhost:3001/dashboard |
| **Dashboard ML** | http://localhost:3001/dashboard/ml |
| **Usuarios** | http://localhost:3001/dashboard/usuarios |
| **Tarjetas** | http://localhost:3001/dashboard/tarjetas |
| **Vehículos** | http://localhost:3001/dashboard/vehiculos |
| **Rutas** | http://localhost:3001/dashboard/rutas |

---

## ⚙️ Configuración Actual

### Modo Mock Activado ✅

El sistema está configurado para funcionar **sin backend**:

- ✅ **Autenticación Mock**: Puedes iniciar sesión sin conexión al backend
- ✅ **Analytics Mock**: Datos de ML/DL generados localmente
- ✅ **Sin Dependencias**: No requiere Spring Boot, Docker, ni bases de datos

### Variables de Entorno (`.env.local`):
```bash
NEXT_PUBLIC_USE_MOCK_AUTH=true      # Autenticación local
NEXT_PUBLIC_USE_MOCK_ANALYTICS=true # Datos ML mock
```

---

## 🔄 Cambiar a Modo Real (Con Backend)

Cuando tengas el backend de Spring Boot corriendo en `http://localhost:8080`:

### Paso 1: Editar `.env.local`

Cambiar estas líneas:
```bash
# De:
NEXT_PUBLIC_USE_MOCK_AUTH=true

# A:
NEXT_PUBLIC_USE_MOCK_AUTH=false
```

### Paso 2: Reiniciar el Frontend

```bash
# En la terminal donde corre npm run dev
CTRL + C   # Detener

npm run dev  # Volver a iniciar
```

### Paso 3: Crear Usuarios en el Backend

Usar el endpoint de registro o insertar directamente en la base de datos:

```sql
-- Ejemplo SQL para PostgreSQL/MySQL
INSERT INTO usuarios (email, password, nombre_completo, rol, activo) VALUES
('admin@citytransit.com', '$2a$10$...', 'Admin Principal', 'ADMIN', true),
('operador@citytransit.com', '$2a$10$...', 'Operador', 'OPERADOR', true);
```

O usar el endpoint REST:
```bash
POST http://localhost:8080/api/auth/register
{
  "email": "admin@citytransit.com",
  "password": "admin123",
  "nombreCompleto": "Admin Principal",
  "rol": "ADMIN"
}
```

---

## 🐛 Solución de Problemas

### ❌ "Credenciales inválidas"

**Verificar:**
1. Que `NEXT_PUBLIC_USE_MOCK_AUTH=true` esté en `.env.local`
2. Que hayas reiniciado el servidor después de cambiar `.env.local`
3. Que estés usando exactamente las credenciales de arriba (copiar/pegar)

**Solución rápida:**
```bash
# Detener el servidor (CTRL+C)
# Verificar el archivo .env.local
# Volver a iniciar
npm run dev
```

---

### 🔓 Cerrar Sesión

Para cerrar sesión y probar con otra cuenta:

1. **Opción 1**: Clic en tu nombre de usuario → "Cerrar Sesión"

2. **Opción 2**: Abrir consola del navegador (F12) y ejecutar:
```javascript
localStorage.clear()
location.reload()
```

---

## 📝 Notas Importantes

1. **Tokens Mock**: Los tokens generados en modo mock son válidos solo en tu sesión local
2. **Persistencia**: La sesión se guarda en localStorage y persiste entre recargas
3. **Seguridad**: En producción, NUNCA uses credenciales hardcodeadas
4. **Roles**: Tanto ADMIN como OPERADOR tienen acceso completo al dashboard de ML

---

## ✅ Verificación Rápida

Para verificar que todo funciona:

```bash
# 1. Servidor corriendo
http://localhost:3001  ✅

# 2. Variables de entorno
cat .env.local  ✅

# 3. Login funcional
http://localhost:3001/login  ✅
Ingresar: admin@citytransit.com / admin123

# 4. Dashboard cargando
http://localhost:3001/dashboard  ✅

# 5. ML Dashboard con datos
http://localhost:3001/dashboard/ml  ✅
```

---

## 🎓 Para Presentaciones

**Recomendación**: Usa la cuenta **admin@citytransit.com** para demos y presentaciones porque:

- ✅ Nombre profesional ("Admin Principal")
- ✅ Rol de administrador (acceso completo)
- ✅ Fácil de recordar
- ✅ No requiere explicación adicional

**Tip**: Ten esta página abierta durante la presentación por si necesitas las credenciales.

---

**¡Todo listo para iniciar sesión! 🚀**

Usa cualquiera de las 3 cuentas de arriba para acceder al dashboard completo con datos de demostración.
