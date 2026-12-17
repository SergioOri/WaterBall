import { Pelota } from "./clasePelota.js";
import { Burbujas } from "./burbujas.js";
import { Motion } from "@capacitor/motion";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

export const sketch = new p5((p) => {
  // --------- CONSTANTES DE FUNCIONAMIENTO --------- //
  let inclinacionMax = 0.3;
  let tiempoNecesario = 3500; //Milisegundos que la pelota debe estar en la caja
  const maxBurbu = 50;

  // --------- SIMULACIÓN Y JUEGO --------- //
  let esfera;
  let fondo;
  let caja;
  let fuerzaGravedad;

  //Valores relacionadas a la inclinación
  let inclinacion = 0;
  let inclinacionSensor = 0;


  //Valores relacionados a la puntuación
  const claveRecord = "RECORD ACTUAL";
  let puntoContado = false;
  let contador = 0;
  let record = 0;
  let tiempoActual = null;

  let score = {
    x: undefined,
    y: undefined,
    width: 60,
    height: 60,
    grosor: 6,
    stroke: undefined,
  };

  // Valores relacionadas al corriente de agua
  let chorros = [];
  let burbujas = [];


  //Colores
  let colores = {};

  p.setup = () => {
    //Inicialización de la aplicación
    const canvas = p.createCanvas(360, 640);
    canvas.parent("p5-container");

    iniciarColores();
    crearFondo();

    score.x = p.width / 2;
    score.y = p.height / 4;
    score.stroke = colores.colorCaja;
    iniciarCaja();
    iniciarSensor();

    //Creamos la pelota y la fuerza de gravedad
    esfera = new Pelota(p, p.width / 2, p.height / 2, 20);
    fuerzaGravedad = p.createVector(0, 0.2);

    //Indicamos  la posicion, anchura y estado de los chorros
    chorros = [
      { x: 0, ancho: p.width / 6, activo: false },
      { x: (5 / 6) * p.width, ancho: p.width / 6, activo: false },
    ];

    //Cargamos el record desde el localStorage
    cargarRecord();
  };

  p.draw = () => {
    //Físicas y colisiones
    gravedad();
    flotar();
    inclinarse();
    corriente();
    esfera.fuerzaArrastre();
    esfera.actualizar();
    esfera.margenes();
    for (const pared of caja.paredes) {
      esfera.choqueRect(pared.cx, pared.cy, pared.w, pared.h);
    }

    //Puntuación
    detectarDentro();

    //Mostrar
    p.image(fondo, 0, 0);
    dibujarChorros();
    actualizarBurbu();
    dibujarScore();
    esfera.mostrar();
    dibujarContador();
  };

  // --------- INICIALIZACIÓN VISUAL --------- //
  //Llenamos el objeto de colores con todos los colores necesarios
  function iniciarColores() {
    colores = {
      colorAgua1: [120, 200, 235],
      colorAgua2: [10, 40, 90],
      colorActivo: p.color(127, 255, 212, 110),
      colorInactivo: p.color(255, 255, 255, 25),
      colorTexto: p.color(255),
      colorCaja: p.color(105, 115, 125),
      colorCajaP: p.color(240, 200, 120)
    }
  }
  //Definimos las caracteristicas de la caja, como la posición de sus paredes y bordes
  function iniciarCaja() {
    const x = score.x;
    const y = score.y;
    const w = score.width;
    const h = score.height;
    const g = score.grosor;

    caja = {
      //Definimos las paredes
      paredes: [
        { cx: x - w / 2 + g / 2, cy: y, w: g, h: h },
        { cx: x + w / 2 - g / 2, cy: y, w: g, h: h },
        { cx: x, cy: y + h / 2 - g / 2, w: w, h: g },
      ],
      //Definimos los bordes del cuadrado
      izquierda: x - w / 2 + g,
      derecha: x + w / 2 - g,
      arriba: y - h / 2,
      abajo: y + h / 2 - g,
    };
  }

  function crearFondo() {
    //Creamos un fondo degradado
    fondo = p.createGraphics(p.width, p.height);
    for (let y = 0; y < fondo.height; y++) {
      //Para cada hilera de píxeles, se le otorga un valor entre los parametros de colorAgua1 y 2
      const r = p.map(y, 0, fondo.height - 1, colores.colorAgua1[0], colores.colorAgua2[0]);
      const g = p.map(y, 0, fondo.height - 1, colores.colorAgua1[1], colores.colorAgua2[1]);
      const b = p.map(y, 0, fondo.height - 1, colores.colorAgua1[2], colores.colorAgua2[2]);
      //Con esos parametros, se colorea el fondo
      fondo.stroke(r, g, b);
      fondo.line(0, y, fondo.width, y);
    }
  }

  // --------- FÍSICA Y COLISIONES --------- //
  function gravedad() {
    //Aplicamos la fuerza de gravedad en la pelota
    esfera.aplicarFuerza(fuerzaGravedad);
  }

  function flotar() {
    //Le damos una propiedad de flote para que descienda más lentamente
    let flotar = p.createVector(0, -0.1);
    esfera.aplicarFuerza(flotar);
  }

  function inclinarse() {
    inclinacion = p.lerp(inclinacion, inclinacionSensor, 0.15);
    let fuerzaInclinacion = p.createVector(inclinacion * inclinacionMax, 0);
    esfera.aplicarFuerza(fuerzaInclinacion);
  }

  function corriente() {
    p.stroke(255, 255, 255, 60);
    //Mientras la corriente este activa, cada cuatro frames se genera una burbuja hasta el máximo
    for (const c of chorros) {
      if (c.activo && burbujas.length < maxBurbu && p.frameCount % 4 === 0) {
        burbujas.push(new Burbujas(p, p.random(c.x, c.x + c.ancho), p.height));
      }
      //Si la pelota esta en el chorro, mientras esta activada, la pelota se eleva
      if (c.activo && esfera.pos.x >= c.x && esfera.pos.x <= c.x + c.ancho) {
        let fuerzaAgua = fuerzaGravedad.copy();
        fuerzaAgua.mult(-2);
        esfera.aplicarFuerza(fuerzaAgua);
      }
    }
  }

  // --------- BURBUJAS --------- //
  function actualizarBurbu() {
    //Para cada burbuja de la array, la actualizamos y la mostramos
    for (let i = burbujas.length - 1; i >= 0; i--) {
      burbujas[i].update();
      burbujas[i].display();
      //Si las burbujas estan "muertas", se quitan de la array
      if (burbujas[i].acabado) burbujas.splice(i, 1);
    }
  }

  // --------- PUNTUACIÓN Y RECORDS --------- //

  function detectarDentro() {
    //Si la pelota se encuentra dentro de la caja
    if (
      caja.derecha > esfera.pos.x - esfera.radio &&
      caja.izquierda < esfera.pos.x + esfera.radio &&
      caja.abajo > esfera.pos.y - esfera.radio &&
      caja.arriba < esfera.pos.y + esfera.radio
    ) {
      //Si no hay informacion del tiempoActual, se le crea
      if (tiempoActual == null) {
        tiempoActual = p.millis();
      }
      //Realizamos una especie de barra de progreso mediante el color de la caja
      const progreso = p.constrain((p.millis() - tiempoActual) / tiempoNecesario, 0, 1);
      score.stroke = p.lerpColor(colores.colorCaja, colores.colorCajaP, progreso);
      //Si el tiempo de espera es superior al tiempo necesario y si no se ha contado punto
      if (p.millis() - tiempoActual >= tiempoNecesario && puntoContado == false) {
        victoria();
      }
    } else {
      //Si la pelota no esta dentro, reiniciamos el color y temporizador
      score.stroke = colores.colorCaja;
      tiempoActual = null;
      puntoContado = false;
    }
  }

  function victoria() {
    //Hacemos vibrar el telefono, actualizamos el contador y, si es necesario el record.
    vibracion();
    contador += 1;
    if (contador > record) {
      record = contador;
      guardarRecord();
    }
    //Indicamos que el punto ha sido contado, para evitar que se sumen mas puntos según los frames que este
    puntoContado = true;
    //Sustituimos la pelota anterior por una nueva
    nuevaPelota();
  }

  function nuevaPelota() {
    //Creamos una nueva pelota, sustituyendo la anterior. Esta vez se crea con una posicion aleatoria,
    //sin solapar las zonas de las corrientes de agua o supere la posición de la caja
    esfera = new Pelota(p,
      p.random(p.width / 6 + esfera.radio, (5 / 6) * p.width - esfera.radio),
      p.random(score.y + score.height / 2 + esfera.radio + score.grosor, p.height - esfera.radio),
      20);
  }

  function cargarRecord() {
    //Comprobamos si existe un record en el localStorage del dispositivo
    let guardado = p.getItem(claveRecord);
    if (guardado === null) {
      //Si no existe, indicamos que el record es 0
      record = 0;
    } else {
      //Si existe, cargamos el record existente
      record = guardado;
    }
  }

  function guardarRecord() {
    //Guardamos el record en claveRecord
    p.storeItem(claveRecord, record);
  }

  // --------- DIBUJAR INTERFAZ --------- //
  function dibujarScore() {
    p.push();
    p.rectMode(p.CENTER);
    p.noStroke();
    p.fill(score.stroke);
    //Para cada elemento de paredes dentro de cajas es dibujado
    for (const pared of caja.paredes) {
      p.rect(pared.cx, pared.cy, pared.w, pared.h);
    }
    p.pop();
  }

  function dibujarContador() {
    //Dibujamos la información relacionada al puntuaje
    p.push();
    p.noStroke();
    p.textSize(18);
    p.textAlign(p.CENTER);
    p.fill(colores.colorTexto);
    p.text("PUNTOS: " + contador, p.width / 2, 30);
    p.text("RECORD: " + record, p.width / 2, 50);
    p.pop();
  }

  function dibujarChorros() {
    //Dibujamos los chorros
    p.push();
    p.stroke(255, 60);
    for (const c of chorros) {
      //Si uno de los chorros esta activo, su color cambia al aguamarina
      p.fill(c.activo ? colores.colorActivo : colores.colorInactivo);
      p.rect(c.x, 0, c.ancho, p.height);
    }
    p.pop();
  }

  // --------- FUNCIONES DE ENTRADA --------- //

  p.mousePressed = () => {
    //Para facilitar la activacion de los chorros, 
    //estos se activan según cual parte de la pantalla se haya presionado
    if (p.mouseX < p.width / 2) {
      //Si se pulsa la parte de la izquierda de la pantalla, se activa la corriente izquierda
      chorros[0].activo = true;
    } else {
      //Sino, viceversa
      chorros[1].activo = true;
    }
  };

  p.mouseReleased = () => {
    //Si no esta pulsado, ninguno de las corrientes están activados
    chorros[0].activo = false;
    chorros[1].activo = false;
  };

  function leerInclinacion(evento) {
    //Convertimos la aceleración del eje X del dispositivo en un valor entre 1 y -1
    const x = evento.accelerationIncludingGravity.x;
    let valor = p.constrain(-x / 9.8, -1, 1);
    //Creamos una zona muerta, para evitar inclinaciones inferiores al 5%
    if (p.abs(valor) < 0.05) valor = 0;
    inclinacionSensor = valor;
  }

  async function iniciarSensor() {
    //En iOS es necesario pedir permiso para emplear el acelerometro
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const permission = await DeviceMotionEvent.requestPermission();
        if (permission !== 'granted') return;
      } catch (e) {
        // Si salta un error, se impide que el sensor se active para que siga funcionando la aplicación
        return;
      }
    }
    //Iniciamos la detección de la inclinación del dispositivo
    Motion.addListener("accel", leerInclinacion);
  }

  async function vibracion() {
    try {
      await Haptics.impact({ style: ImpactStyle.Heavy });
    } catch (e) {

    }
  }
});