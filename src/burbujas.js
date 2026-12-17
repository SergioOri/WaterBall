export class Burbujas {
  //Este código es una adaptación del codigo realizado de "particulas" del reto 2 de la asignatura
  //Creamos un constructor que recibe las coordenadas X e Y, ademas de p5.js
  constructor(p, x, y) {
    this.p = p;
    //Especificamos un ángulo de salida para la burbuja
    let anguloCentral = -p.HALF_PI;
    let apertura = p.radians(20);
    let anguloAleatorio = p.random(
      anguloCentral - apertura / 2,
      anguloCentral + apertura / 2
    );

    //Indicamos la posición y la velocidad aleatoria
    this.pos = p.createVector(x, y);
    this.vel = p5.Vector.fromAngle(anguloAleatorio);
    this.vel.setMag(p.random(1.5, 3));

    //Indicamos un radio aleatorio a las burbujas
    this.radio = p.random(3, 6);
    //Cada burbuja se balancea de manera distinta
    this.desfase = p.random(p.TWO_PI);
    //Indicamos la vida de la burbuja
    this.vida = 255;
    this.acabado = false;
  }
  update() {
    //Actualizamos la posición de la burbuja usando su velocidad
    const p = this.p;
    this.pos.add(this.vel);
    //Modificamos la posición X de la burbuja teniendo el cuenta el desfase y el frame actual
    this.pos.x += p.sin(p.frameCount * 0.1 + this.desfase) * 0.4;
    this.vida -= 2;
    //La vida de la burbja termina si su vida llega a 0 o si sale del lienzo
    this.acabado = this.vida < 0 || this.pos.y < -this.radio;
  }
  display() {
    const p = this.p;
    p.push();
    //Pintamos el borde y el relleno, pero la transparencia 
    //depende de la vida restante de la burbuja
    p.stroke(255, this.vida * 0.5);   
    p.fill(255, this.vida * 0.2);
    p.ellipse(this.pos.x, this.pos.y, this.radio * 2);
    p.pop();
  }
}