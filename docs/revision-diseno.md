# Primera revisión de diseño (basada en el código, sin ver la app en marcha)

## Corregido ahora (P0)
- Texto blanco o gris claro sobre fondo claro en Perfil, Organizador y Administración.
- Textos en inglés en Comunidad y en el aviso de ubicación.

## Pendiente P1
- Inicio: si falla la carga, parece que no hay eventos. Mostrar error y «Reintentar».
- Perfil: la sesión se pierde al recargar (Jakob).
- Administración: «Aceptar» sigue activo en solicitudes ya aceptadas; «Cancelar» debería ser «Rechazar»; en móvil nativo no pide confirmación.
- Buscar: «Desde» y «Hasta» abren el mismo calendario sin indicar qué se está eligiendo.
- Buscar: el control de radio no funciona con teclado.
- Comunidad: con ningún filtro activo solo aparecen usuarios, no eventos.
- Acceso de administrador sin contraseña (seguridad; requiere cambios en el back).

## Pendiente P2
- Organizador: fecha en formato técnico y emojis como iconos (📅 📍).
- Botones, radios y grises distintos entre pantallas: unificar en componentes y tokens.
- Tarjetas de evento con mucha información: recortar la descripción (Miller).
- Editar y borrar compiten con el contenido en Perfil (Von Restorff).
