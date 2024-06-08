let path;
let creatingPath = false;
let points = [];
let drawingAreaWidth = 600;
let vehicle;
let followPath = false;
let showTrail = false;

// Chronometer variables
let startTime;
let currentTime;
let bestTime;
let lapTime;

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

  let toggleTrailButton = createButton('Toggle Trail');
  toggleTrailButton.position(drawingAreaWidth + 20, 100);
  toggleTrailButton.mousePressed(toggleTrail);

  vehicle = new Vehicle(width / 2, height / 2);

  // Initialize chronometer variables
  startTime = 0;
  currentTime = 0;
  bestTime = null;
  lapTime = 0;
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
    vehicle.adjustSpeed(path);
    fill(0);
    textSize(16);
    text("Current Speed: " + vehicle.maxspeed, drawingAreaWidth + 20, 150);
  }

  vehicle.update();
  vehicle.leaveTrail(); // Leave a trail
  vehicle.display();

  // Draw the trail only if showTrail is true
  if (showTrail) {
    for (let i = 0; i < vehicle.trail.length; i++) {
      let pos = vehicle.trail[i];
      fill(0, 255, 255, 255); // Light blue with transparency
      noStroke();
      ellipse(pos.x, pos.y, 5, 5); // Smaller dots for the trail
    }
  }

  // Update the current time and lap time
  if (followPath) {
    currentTime = millis();
    lapTime = (currentTime - startTime) / 1000; // Convert milliseconds to seconds
  }

  // Display current lap time and best lap time
  fill(0);
  textSize(16);
  text("Current Time: " + lapTime.toFixed(2) + " s", drawingAreaWidth + 20, 170);
  if (bestTime !== null) {
    text("Best Time: " + bestTime.toFixed(2) + " s", drawingAreaWidth + 20, 190);
  }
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
  startTime = 0; // Reset start time
  currentTime = 0;
  lapTime = 0;
}

function startVehicle() {
  if (points.length > 0) {
    vehicle.position = createVector(points[0].x, points[0].y);
    vehicle.velocity = createVector(0, 2); // Initial velocity to start movement
    vehicle.currentPoint = 0;
    followPath = true;
    startTime = millis(); // Start the chronometer
  }
}

function toggleTrail() {
  showTrail = !showTrail; // Toggle the showTrail variable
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
    this.velocity = createVector(0, 0);
    this.acceleration = createVector(0, 0);
    this.r = 6;
    this.maxspeed = 2;
    this.maxforce = 0.2;
    this.currentPoint = 0;
    this.trail = [];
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
        this.currentPoint = 0;

        if (bestTime === null || lapTime < bestTime) {
          bestTime = lapTime;
        }

        startTime = millis();
      }
      target = path.points[this.currentPoint];
    }

    this.adjustSpeed(path);
    this.seek(target);
  }

  adjustSpeed(path) {
    let current = path.points[this.currentPoint];
    let nextIndex = (this.currentPoint + 1) % path.points.length;
    let next = path.points[nextIndex];

    let directionCurrent = p5.Vector.sub(current, this.position);
    let directionNext;

    if (nextIndex === 0) {
      // Le prochain point est le premier point du chemin, donc la direction est différente
      directionNext = p5.Vector.sub(path.points[path.points.length - 2], current);
    } else {
      directionNext = p5.Vector.sub(next, current);
    }

    let angle = directionCurrent.angleBetween(directionNext);

    // Distance jusqu'au prochain virage
    let remainingDistance = p5.Vector.dist(this.position, path.points[nextIndex]);
    
    // Ajustement de la vitesse en fonction de l'angle et de la distance restante
    let speedAdjustment = map(abs(angle), 0, PI, 4, 2);
    let distanceAdjustment = map(remainingDistance, 0, width, 2, 4);

    this.maxspeed = max(speedAdjustment, distanceAdjustment);
}


  seek(target) {
    let desired = p5.Vector.sub(target, this.position);
    desired.setMag(this.maxspeed);
    let steer = p5.Vector.sub(desired, this.velocity);
    steer.limit(this.maxforce);
    this.applyForce(steer);
  }

  leaveTrail() {
    this.trail.push(this.position.copy());
    if (this.trail.length > 100) {
      this.trail.splice(0, 1);
    }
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

