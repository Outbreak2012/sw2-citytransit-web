# 🎨 Tema Pastel Profesional - CityTransit

## Características Implementadas

### ✨ Colores Pasteles Profesionales
- **Paleta de colores suaves y modernos** para modo claro
- **Paleta oscura elegante** para modo nocturno
- **6 categorías de colores**:
  - 🔵 Primary (Azul cielo)
  - 🟣 Secondary (Púrpura)
  - 🟠 Accent (Naranja)
  - 🟢 Success (Verde)
  - 🟡 Warning (Amarillo)
  - 🔴 Danger (Rojo)

### 🌓 Modo Oscuro/Claro
- **Botón de cambio de tema** ubicado en el header
- **Transiciones suaves** entre modos
- **Persistencia del tema** (se guarda en localStorage)
- **Animaciones fluidas** al cambiar de tema

### 🎭 Componentes Actualizados

#### Header
- Fondo translúcido con efecto glassmorphism
- Botón de tema con animación de rotación
- Búsqueda con estilos pasteles
- Notificaciones con animación de pulso

#### Sidebar
- Logo con gradiente colorido
- Tarjeta de usuario con estilo pastel
- Items de navegación con hover effects
- Indicador visual de página activa
- Transiciones suaves en todos los elementos

#### Dashboard
- Cards con sombras suaves
- Gradientes en iconos
- Efectos hover en tarjetas
- Animaciones de entrada (fade-in)
- Botones de acción rápida con gradientes

#### Login
- Fondo con gradiente pastel
- Elementos decorativos (círculos difuminados)
- Inputs con focus states mejorados
- Glassmorphism en el contenedor principal

### 🎨 Clases CSS Personalizadas

```css
.card-pastel          /* Tarjeta con sombra suave */
.btn-primary          /* Botón primario con gradiente */
.btn-secondary        /* Botón secundario con gradiente */
.input-pastel         /* Input con estilo pastel */
```

### 📱 Responsive
- **Mobile first design**
- **Breakpoints optimizados**
- **Sidebar colapsable** en móviles
- **Adaptación automática** de componentes

### ⚡ Animaciones
- `animate-fade-in` - Entrada suave
- `animate-slide-in` - Deslizamiento
- `animate-pulse` - Pulso continuo
- Transiciones suaves en hover y focus

## 🚀 Uso del Tema

### Cambiar entre modo claro/oscuro
El botón está ubicado en el header (esquina superior derecha). Haz clic para cambiar entre temas.

### Usar colores en tus componentes
```tsx
// Colores primarios
className="bg-primary-500 text-white"

// Modo oscuro
className="bg-white dark:bg-slate-800"

// Gradientes
className="bg-gradient-to-r from-primary-500 to-secondary-500"
```

### Crear tarjetas con el estilo pastel
```tsx
<div className="card-pastel p-6">
  <h3 className="text-neutral-900 dark:text-neutral-50">Título</h3>
  <p className="text-neutral-600 dark:text-neutral-400">Contenido</p>
</div>
```

### Botones con estilo profesional
```tsx
<button className="btn-primary">
  Acción Primaria
</button>

<button className="btn-secondary">
  Acción Secundaria
</button>
```

## 🎯 Paleta de Colores

### Modo Claro
- Fondo: `#fafbfc` (Gris muy claro)
- Superficie: `#ffffff` (Blanco)
- Texto: `#1a202c` (Gris oscuro)

### Modo Oscuro
- Fondo: `#0f172a` (Azul muy oscuro)
- Superficie: `#1e293b` (Gris azulado)
- Texto: `#f1f5f9` (Gris muy claro)

## 💡 Tips

1. **Consistencia**: Usa siempre las clases de color definidas en Tailwind config
2. **Dark mode**: Añade `dark:` antes de cada clase para el modo oscuro
3. **Transiciones**: Usa `transition-all duration-200` para efectos suaves
4. **Sombras**: Prefiere `shadow-soft` y `shadow-soft-lg` sobre sombras duras

## 🔧 Personalización

Para modificar los colores, edita el archivo:
```
tailwind.config.ts
```

Para estilos globales:
```
src/app/globals.css
```

---

✨ **¡Disfruta del nuevo tema profesional con colores pasteles!**
