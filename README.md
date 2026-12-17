# WaterBall - PR
Aplicación para la asignatura de desarrollo de aplicaciones interactivas de la UOC. Es un juego basado en los juguetes de aros de agua, donde la finalidad es intentar introducir una pelota dentro de un contenedor, mediante la inclinación del dispositivo y la activación de corrientes de agua.

## Funcionamiento
Al abrir la aplicación, aparecerá la pantalla de juego. La pelota empezará a descender desde la mitad de la pantalla, el usuario desde este momento podrá inclinar el dispositivo para desviar la trayectoria de la pelota. Al pulsar una de las mitades de la pantalla, activara la corriente de agua correspondiente, si la pelota esta situada en ese mismo lugar, empezara a elevarse y el usuario deberá intentar encestar.
Controles del juego:
- **Inclinación**: Si se inclina el teléfono, la pelota de desplaza hacia el mismo lugar
- **Tocar la pantalla**: Si se toca la pantalla, una de las corrientes se activa, y si la pelota esta sobre dicho lugar, se eleva.

## Requisitos

- Se ha probado en la última versión de **Windows 10**. Para usar el proyecto se necesita:
- **Node.js**: Versión 18 o superior y npm. Para comprobar si tiene el programa en su ordenador en la terminal del ordenador escriba “node --version” y “npm --version”.
- **Rust**: Es necesario instalarlo desde su página web (https://rust-lang.org/es/) . Para comprobarlo requiere escribir “rustc --version” y “cargo --version”.
- **Microsoft C++ Build Tools**: Al instalarlo se requiere seleccionar la casilla “Desarrollo para el escritorio con C++”. Rust lo requiere.
- **WebView2**: Está incluido en los sistemas Windows 10/11.
- Se requiere internet (el primer inicio)

## Instalación y ejecución
En la carpeta del proyecto, con la terminal hay que escribir:

``` 
npm install
``` 
``` 
npm run build
```
``` 
npm cap sync android
```
``` 
npm cap open android
``` 
Al principio tardará por la compilación, pero tras eso la aplicación se abrirá.

Dentro de Android Studio, hay que seleccionar una de los dispositivos para emular, en este caso se ha probado con el Medium Device, o si existe la posibilidad, utilizar la depuración inalámbrica mediante la red para conectar vuestro teléfono (modo desarrollador) y así probarlo desde el dispositivo real

## Tecnologías
- **Android Studio**: Entorno de desarrollo oficial de Google para crear aplicaciones para android (https://developer.android.com/studio?hl=es-419)
- **Vite.js**: Herramienta para empaquetar aplicaciones web (https://vite.dev/)
- **Capacitor.js**: Herramienta que envuelve aplicaciones web en proyectos para iOs y Android mediante extensiones (https://capacitorjs.com/)
- **p5.js**: Entorno para crear el apartado visual y comportamiento de las físicas de la aplicación(https://p5js.org/)

Tras instalarlas, hay que cerrar y abrir la terminal para que los detecte.

## Créditos y licencias
Licencia MIT

## Autor
_Sergio Orihuela Alba_
