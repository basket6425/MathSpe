let v;

function setup() {
  createCanvas(800, 400);
  v = new Vehicle(width / 2, height / 2);
}

function draw() {
  background(230);

  let mouse = createVector(mouseX, mouseY);

  fill(255,165,0);
  stroke(255,99,71)
  strokeWeight(2);
  ellipse(mouse.x, mouse.y, 40, 40);
  v.seek(mouse);
  v.update();
  v.display();
}

class Vehicle {
  constructor(x, y) {
    this.position = createVector(x, y);
    this.velocity = createVector(0, -2);
    this.acceleration = createVector(0, 0);
    this.r = 6;
    this.maxspeed = 4;
    this.maxforce = 0.1;
  }

  update() {
    this.velocity.add(this.acceleration);
    this.velocity.limit(this.maxspeed);
    this.position.add(this.velocity);
    this.acceleration.mult(0);
  }

  applyForce(force) {
    this.acceleration.add(force);
  }

  seek(target) {
    let desired = p5.Vector.sub(target, this.position); 

    desired.setMag(this.maxspeed);

    let steer = p5.Vector.sub(desired, this.velocity);
    steer.limit(this.maxforce);

    this.applyForce(steer);
  }

  follow(path) {
    let future = this.velocity.copy();
    future.setMag(25);
    future.add(this.position);

    let normalPoint = getNormalPoint(future, path.start, path.end);

    let b = p5.Vector.sub(path.end, path.start);
    b.setMag(25);
    let target = p5.Vector.add(normalPoint, b);

    let distance = p5.Vector.dist(normalPoint, future);
    if (distance > path.radius) {
      this.seek(target);
    }
  }

  getNormalPoint(position, a, b) {
    let vectorA = p5.Vector.sub(position, a);

    let vectorB = p5.Vector.sub(b, a);

    vectorB.normalize();
    vectorB.mult(vectorA.dot(vectorB));

    let normalPoint = p5.Vector.add(a, vectorB);

    return normalPoint;
  }

  display() {
    let theta = this.velocity.heading() + PI / 2;
    fill(0,255,255);
    stroke(0, 0, 255);
    strokeWeight(1);
    push();
    translate(this.position.x, this.position.y);
    rotate(theta);
    beginShape();
    vertex(0, -this.r * 2);
    vertex(-this.r, this.r * 2);
    vertex(this.r, this.r * 2);
    endShape(CLOSE);
    pop();
  }
}
