export class Pelota {
  constructor(p, x, y, r) {
    //Construimos la pelota, indicando p (p5,js), la posicion y el radio de la pelota
    this.p = p;
    this.pos = p.createVector(x, y); //Creamos un vector para la posición, velocidad y aceleración
    this.vel = p.createVector(0, 0);
    this.ace = p.createVector(0, 0);
    this.radio = r;
    this.rebote = 0.3; //Indicamos la cantidad de rebote que sufre la pelota
  }
  aplicarFuerza(fuerza) {
    this.ace.add(fuerza); //A la aceleracion añadimos la suma de las diferentes fuerzas que sufre la pelota
  }
  fuerzaArrastre() {
    //La fuerza de arrastre es el coeficiente * velocidad al cuadrado
    let veloCuadrado = this.vel.magSq();
    let c = 0.1; //Indicamos el coficiente de rozamiento, mu

    //Creamos el vector de arrastre, que tiene el sentido contrario a la velocidad
    const arrastre = this.vel.copy();
    arrastre.mult(-1);

    //Escalamos el vector de la arrastre con la magnitud de la fuerza de arrastre
    arrastre.setMag(c * veloCuadrado);

    //Aplicamos la fuerza de arrastre
    this.aplicarFuerza(arrastre);
  }
  actualizar() {
    //Actualizamos la velocidad y posicion
    this.vel.add(this.ace);
    this.pos.add(this.vel);
    //Reseteamos la aceleración para que las fuerzas no se acumulen entre varios fotogramas
    this.ace.mult(0);
  }
  margenes() {
    const p = this.p;
    //Comprobamos si la pelota toca los bordes izquierdo y derechos, haciendo que cambie de sentido y rebote un poco
    if (this.pos.x < this.radio || this.pos.x > p.width - this.radio) {
      this.pos.x = p.constrain(this.pos.x, this.radio, p.width - this.radio);
      this.vel.x *= -this.rebote;
    }
    //Comprobamos si la pelota toca el suelo y el techo, haciendo que cambie de sentido y rebote un poco
    if (this.pos.y < this.radio || this.pos.y > p.height - this.radio) {
      this.pos.y = p.constrain(this.pos.y, this.radio, p.height - this.radio);
      this.vel.y *= -this.rebote;
    }
  }

  choqueRect(cx, cy, rw, rh) {
    const p = this.p;
    //Como el rectangulo esta en modo CENTER, debemos conseguir la posicion real para que la pelota se comporte como es debido
    const rx = cx - rw / 2;
    const ry = cy - rh / 2;

    //Buscamos el punto del rectangulo más cercano a la pelota. Limitando la posicion de la pelota al borde del rectangulo
    const proximidad = p.createVector(
      p.constrain(this.pos.x, rx, rx + rw),
      p.constrain(this.pos.y, ry, ry + rh)
    );

    //Buscamos el vector normal, restando los vectores de la posición de la pelota y el punto mas cercano del rectangulo
    const normal = p5.Vector.sub(this.pos, proximidad);
    //Conseguimos la distancia real entre ambos puntos
    const distanciaN = normal.mag();

    //Si la distancia es superior al radio de la esfera, no sucede nada
    if (distanciaN >= this.radio) return;

    //Si la distancia es 0, el centro de la pelota esta dentro del rectangulo, la empujamos hacia arriba para sacarla
    if (distanciaN === 0) {
      normal.set(0, -1);
    } else {
      normal.normalize();
    }
    //Si la pelota se ha metido en la pared, la sacamos mediante la normal
    const cuantoEntro = this.radio - distanciaN;
    this.pos.add(p5.Vector.mult(normal, cuantoEntro));

    //Si la pelota se acerca a la pared, rebota
    const nCopia = normal.copy().normalize();
    const vn = this.vel.dot(nCopia); //Proyección escalar de la velocidad sobre la normal

    if (vn < 0) {
      nCopia.mult(vn * (1 + this.rebote)); //Cambio de velocidad, anulando parte que va hacia la pared
      this.vel.sub(nCopia); //Velocidad que queda tras el rebote con la pared
    }
  }
  mostrar() {
    //Dibujamos la pelota
    const p = this.p;
    p.push();
    p.noStroke();
    p.fill(204, 85, 0);
    p.ellipse(this.pos.x, this.pos.y, this.radio * 2);
    p.pop();
  }
}
