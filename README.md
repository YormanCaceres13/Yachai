# YACHAI

Prototipo de una tienda de artesanías hechas por personas mayores. Incluye la experiencia de compra y un espacio separado para las artesanas.

## Probar

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Recorridos

- **Usuario:** tienda, artesanías, historia de la creadora, carrito, entrega y pago de demostración.
- **Artesana:** cada cuenta administra únicamente el taller que registró, sus artesanías y sus ventas, con un dashboard que permite consultar por día, mes o año. Puede agregar una foto de perfil, pero no se muestra ninguna imagen por defecto. Para cambiar de perfil debe cerrar sesión e ingresar con otra cuenta.
- **Catálogo:** muestra productos y perfiles de todas las artesanas registradas, con filtros por categoría y taller.
- **Cuentas de prueba:** permite crear una cuenta e ingresar como usuario o artesana con correo y contraseña. El acceso es una simulación local, sin autenticación real ni servidor.
- **Perfiles:** el perfil de usuario y los perfiles de artesana se guardan por separado.
- **Pago:** usa el botón «Simular pago y crear pedido». No solicita datos bancarios ni realiza cobros.

Los cambios se conservan en `localStorage` del navegador. Este es un prototipo local: las cuentas, talleres y productos solo se comparten dentro del mismo navegador y no se sincronizan entre dispositivos. No uses contraseñas reales. Se pueden borrar los datos desde los ajustes de almacenamiento del navegador para volver a los datos iniciales.
