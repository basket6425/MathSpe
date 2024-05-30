let path;
let creatingPath = false;
let points = [];
let drawingAreaWidth = 600;
let vehicle;
let followPath = false;

function setup() {
  createCanvas(800, 400);

  let createPathButton = createButton('Create Path');
  createPathButton.position(drawingAreaWidth + 20, 10);
  createPathButton.mousePressed(createPath);

  let clearPathButton = createButton('Clear Path');
  clearPathButton.position(drawingAreaWidth + 20, 40);
  clearPathButton.mousePressed(clearPath);

  let startVehicleButton = createButton('Start Vehicle');
  startVehicleButton.position(drawingAreaWidth + 20, 70);
  startVehicleButton.mousePressed(startVehicle);

  vehicle = new Vehicle(width / 2, height / 2);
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
      path.addPoint(points[0].x, points[0].y); // Close the loop
    }
    path.display();
  }

  if (followPath && path && path.points.length > 0) {
    vehicle.follow(path);
  }

  vehicle.update();
  vehicle.display();
}

function mousePressed() {
  if (!creatingPath && mouseX < drawingAreaWidth && mouseButton === LEFT) {
    points.push(createVector(mouseX, mouseY));
  }
}

function createPath() {
  creatingPath = true;
}

function clearPath() {
  creatingPath = false;
  followPath = false;
  points = [];
  vehicle = new Vehicle(width / 2, height / 2); // Reset vehicle position
}

function startVehicle() {
  if (points.length > 0) {
    vehicle.position = createVector(points[0].x, points[0].y);
    vehicle.velocity = createVector(0, 2); // Initial velocity to start movement
    vehicle.currentPoint = 0;
    followPath = true;
  }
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
    this.velocity = createVector(0, 0); // Initially stationary
    this.acceleration = createVector(0, 0);
    this.r = 6;
    this.maxspeed = 2; // Reduce max speed
    this.maxforce = 0.2; // Increase max force
    this.currentPoint = 0;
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

  follow(path) {
    let predict = this.velocity.copy();
    predict.normalize();
    predict.mult(10); // Shorter prediction distance
    let future = p5.Vector.add(this.position, predict);

    let target = null;
    let worldRecord = Infinity;

    for (let i = 0; i < path.points.length - 1; i++) {
      let a = path.points[i];
      let b = path.points[i + 1];
      let normalPoint = this.getNormalPoint(future, a, b);

      if (normalPoint.x < min(a.x, b.x) || normalPoint.x > max(a.x, b.x) || 
          normalPoint.y < min(a.y, b.y) || normalPoint.y > max(a.y, b.y)) {
        normalPoint = b.copy();
      }

      let distance = p5.Vector.dist(future, normalPoint);
      if (distance < worldRecord) {
        worldRecord = distance;
        target = normalPoint.copy();
        let dir = p5.Vector.sub(b, a);
        dir.setMag(10); // Shorter lookahead distance
        target.add(dir);
      }
    }

    if (worldRecord > path.radius) {
      this.seek(target);
    } else {
      this.velocity.setMag(this.maxspeed); // Maintain speed on the path
    }
  }

  getNormalPoint(p, a, b) {
    let ap = p5.Vector.sub(p, a);
    let ab = p5.Vector.sub(b, a);
    ab.normalize();
    ab.mult(ap.dot(ab));
    return p5.Vector.add(a, ab);
  }

  seek(target) {
    let desired = p5.Vector.sub(target, this.position);
    desired.setMag(this.maxspeed);
    let steer = p5.Vector.sub(desired, this.velocity);
    steer.limit(this.maxforce);
    this.applyForce(steer);
  }

  display() {
    let theta = this.velocity.heading() + PI / 2;
    fill(0, 255, 255);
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
