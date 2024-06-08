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
  if (points.length > 1) {
    // Add the first point at the end to close the path
    points.push(points[0]);
  }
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
    let target = path.points[this.currentPoint];
    let distance = p5.Vector.dist(this.position, target);

    if (distance < path.radius) {
      this.currentPoint++;
      if (this.currentPoint >= path.points.length) {
        this.currentPoint = 0; // Loop back to the start of the path
      }
      target = path.points[this.currentPoint];
    }

    this.seek(target);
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
