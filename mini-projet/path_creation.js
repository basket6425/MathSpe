let path;
let creatingPath = false;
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
    print("test");
    for (let point of points) {
      print(point);
      path.addPoint(point.x, point.y);
    }
    if (points.length > 1) {
      path.addPoint(points[0].x, points[0].y);
    }
    path.display();
  }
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
  points = [];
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