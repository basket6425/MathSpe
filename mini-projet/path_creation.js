let path;
let v;
let creatingPath = false;
let creatingVehicle = false;
let points = [];
let drawingAreaWidth = 600;

function setup() {
  createCanvas(800, 400);

  let createPathButton = createButton('Create Path');
  createPathButton.position(drawingAreaWidth + 20, 10);
  createPathButton.mousePressed(createPath);

  let clearPathButton = createButton('Clear Path');
  clearPathButton.position(drawingAreaWidth + 20, 40);
  clearPathButton.mousePressed(clearPath);

  let createVehicleButton = createButton('Create Vehicle');
  createVehicleButton.position(drawingAreaWidth + 20, 70);
  createVehicleButton.mousePressed(createVehicle);

}

function draw() {
  background(230);

  stroke(200);
  line(drawingAreaWidth, 0, drawingAreaWidth, height);

  for (let point of points) {
    fill(0);
    noStroke();
    ellipse(point.x, point.y, 8, 8);
  }

  if (creatingPath && points.length > 0) {
    path = new Path();
    for (let point of points) {
      path.addPoint(point.x, point.y);
    }
    if (points.length > 1) {
      path.addPoint(points[0].x, points[0].y);
    }
    path.display();
  }

  if (creatingVehicle && creatingPath) {
    if (!v) {
      v = new Vehicle(10, 10);
    }
    if (path) {
      v.follow(path);
      v.update();
      v.display();
    } else {
      console.log("Path is not defined");
    }
  }
}

function mousePressed() {
  if (!creatingPath && mouseX < drawingAreaWidth && mouseButton === LEFT) {
    points.push(createVector(mouseX, mouseY));
  }
}

function createPath() {
  creatingPath = true;
  creatingVehicle = false; // Ensure vehicle is not being created until the path is created
  v = null; // Reset vehicle when a new path is created
}

function clearPath() {
  creatingPath = false;
  points = [];
  v = null; // Reset vehicle when path is cleared
}

function createVehicle() {
  creatingVehicle = true;
}

class Path {
  constructor() {
    this.radius = 20;
    this.points = [];
  }

  addPoint(x, y) {
    let point = createVector(x, y);
    this.points.push(point);
  }

  getStart() {
    return this.points[0];
  }

  getEnd() {
    return this.points[this.points.length - 1];
  }
  
  getPoints() {
    return this.points;
  }

  display() {
    stroke(175);
    strokeWeight(this.radius * 2);
    noFill();
    beginShape();
    for (let v of this.points) {
      vertex(v.x, v.y);
    }
    endShape();
    stroke(0);
    strokeWeight(1);
    noFill();
    beginShape();
    for (let v of this.points) {
      vertex(v.x, v.y);
    }
    endShape();
  }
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
    let b = p5.Vector.sub(path.getEnd(), path.getStart());

    for (let i = 0; i < path.points.length - 1; i++) {
      let a = path.points[i];
      let b = path.points[i + 1];
      
      let normalPoint = this.getNormalPoint(future, a, b);
      if (normalPoint.x < a.x || normalPoint.x > b.x) {
        normalPoint = b.copy();
      }
    }

    b = p5.Vector.sub(path.getEnd(), path.getStart());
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
