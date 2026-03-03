class game {
  constructor() {
    // ── Level config ───────────────────────────────────────
    this.levels = [
      { dots: 7,  timeSeconds: 60, handSpeed: 2.0 },
      { dots: 10, timeSeconds: 50, handSpeed: 3.0 },
      { dots: 13, timeSeconds: 40, handSpeed: 4.0 },
    ];
    this.currentLevel = 0;

    // ── Clock geometry ─────────────────────────────────────
    this.clockX         = width  / 2;
    this.clockY         = height / 2;
    this.clockRadius    = 200;
    this.dotRadius      = 12;
    this.captureTolerance = 30; // degrees

    // ── Minute hand (player controlled) ───────────────────
    this.handAngle  = -90;   // degrees, -90 = 12 o'clock
    this.handLength = this.clockRadius * 0.78;

    // ── Hour hand (moves automatically with minute hand) ───
    // Real clocks: hour hand moves 1/12 the speed of minute hand
    this.hourHandLength = this.clockRadius * 0.55;

    // ── Dot state ──────────────────────────────────────────
    this.dotAngle        = 0;
    this.dotMoveTimer    = 0;
    this.dotMoveInterval = 2000;

    // ── Score / progress ───────────────────────────────────
    this.dotsRemaining = 0;
    this.dotsCaptured  = 0;

    // ── Timer ──────────────────────────────────────────────
    this.timer = new Timer();

    // ── Input ──────────────────────────────────────────────
    this.upHeld   = false;
    this.downHeld = false;

    // ── Assets ─────────────────────────────────────────────
    this.bgImage    = null;  // game background PNG
    this.clockImage = null;  // clock face PNG
    this.handImage  = null;  // minute hand PNG (optional)
    this.dotImage   = null;  // dot / ball PNG

    // ── Result ─────────────────────────────────────────────
    this.result = null;
  }

  // ── Start / restart a level ───────────────────────────────
  startLevel(levelIndex) {
    this.currentLevel  = levelIndex;
    const cfg          = this.levels[levelIndex];
    this.dotsRemaining = cfg.dots;
    this.dotsCaptured  = 0;
    this.handAngle     = -90;
    this.result        = null;
    this.upHeld        = false;
    this.downHeld      = false;

    this.spawnDot();
    this.dotMoveTimer = millis();

    this.timer = new Timer();
    this.timer.setCountDown(cfg.timeSeconds);
    this.timer.start();
  }

  // ── Spawn dot at a random angle on the clock ring ────────
  spawnDot() {
    this.dotAngle = random(0, 360);
  }

  // ── Update — called every frame from display() ───────────
  update() {
    if (this.result) return;

    this.timer.update();

    const speed = this.levels[this.currentLevel].handSpeed;
    if (this.upHeld)   this.handAngle -= speed;
    if (this.downHeld) this.handAngle += speed;

    // Reposition dot every 5 seconds
    if (millis() - this.dotMoveTimer >= this.dotMoveInterval) {
      this.spawnDot();
      this.dotMoveTimer = millis();
    }

    if (this.timer.isFinished) {
      this.result = 'lose';
    }
  }

  // ── SPACEBAR capture ─────────────────────────────────────
  tryCapture() {
    if (this.result) return;

    // Normalise both angles to 0–360
    const hand = ((this.handAngle % 360) + 360) % 360;
    const dot  = ((this.dotAngle  % 360) + 360) % 360;

    // Shortest angular distance
    let diff = Math.abs(hand - dot);
    if (diff > 180) diff = 360 - diff;

    // Visual debug — print to console so you can see what's happening
    console.log('hand:', hand.toFixed(1), '  dot:', dot.toFixed(1), '  diff:', diff.toFixed(1), '  tolerance:', this.captureTolerance);

    if (diff <= this.captureTolerance) {
      this.dotsCaptured++;
      this.dotsRemaining--;

      if (this.dotsRemaining <= 0) {
        this.timer.stop();
        this.result = 'win';
      } else {
        this.spawnDot();
        this.dotMoveTimer = millis();
      }
    }
  }

  // ── Key handlers — called from sketch.js using keyCode ───
  // Use keyCode (numbers) not key (strings) for reliable detection
  handleKeyPressed(kCode) {
    if (kCode === 38) this.upHeld   = true;  // UP arrow
    if (kCode === 40) this.downHeld = true;  // DOWN arrow
    if (kCode === 32) this.tryCapture();     // SPACEBAR
  }

  handleKeyReleased(kCode) {
    if (kCode === 38) this.upHeld   = false;
    if (kCode === 40) this.downHeld = false;
  }

  // ── Draw ─────────────────────────────────────────────────
  display() {
    this.update();

    // ── Background ──
    if (this.bgImage) {
      image(this.bgImage, 0, 0, width, height);
    } else {
      background(20, 20, 20);
    }

    // ── Clock face ──
    if (this.clockImage) {
      imageMode(CENTER);
      image(this.clockImage, this.clockX, this.clockY,
            this.clockRadius * 2, this.clockRadius * 2);
    } else {
      push();
      fill(50, 52, 62);
      stroke(160);
      strokeWeight(6);
      ellipse(this.clockX, this.clockY,
              this.clockRadius * 2, this.clockRadius * 2);
      for (let i = 0; i < 12; i++) {
        const a  = radians(i * 30 - 90);
        const x1 = this.clockX + cos(a) * (this.clockRadius - 5);
        const y1 = this.clockY + sin(a) * (this.clockRadius - 5);
        const x2 = this.clockX + cos(a) * (this.clockRadius - 18);
        const y2 = this.clockY + sin(a) * (this.clockRadius - 18);
        stroke(180);
        strokeWeight(3);
        line(x1, y1, x2, y2);
      }
      pop();
    }

    // ── Hour hand (moves at 1/12 the speed of minute hand) ──
    // handAngle is in degrees; hour hand covers 360° per 12 full minute rotations
    const hourAngle  = radians(this.handAngle / 12);
    const hourTipX   = this.clockX + cos(hourAngle) * this.hourHandLength;
    const hourTipY   = this.clockY + sin(hourAngle) * this.hourHandLength;

    push();
    stroke(200, 200, 200);
    strokeWeight(6);
    strokeCap(ROUND);
    line(this.clockX, this.clockY, hourTipX, hourTipY);
    pop();

    // ── Minute hand (player controlled) ──
    const minuteRad  = radians(this.handAngle);
    const minuteTipX = this.clockX + cos(minuteRad) * this.handLength;
    const minuteTipY = this.clockY + sin(minuteRad) * this.handLength;

    if (this.handImage) {
      push();
      imageMode(CENTER);
      translate(this.clockX, this.clockY);
      rotate(minuteRad + HALF_PI);
      image(this.handImage, 0, -this.handLength / 2, 10, this.handLength);
      pop();
    } else {
      push();
      stroke(255, 200, 0);
      strokeWeight(4);
      strokeCap(ROUND);
      line(this.clockX, this.clockY, minuteTipX, minuteTipY);
      fill(255, 200, 0);
      noStroke();
      ellipse(this.clockX, this.clockY, 12, 12); // center pin
      pop();
    }

    // ── Dot — placed at exact same radius as minute hand tip ──
    const dotRad = radians(this.dotAngle);
    const dotX   = this.clockX + cos(dotRad) * this.handLength;
    const dotY   = this.clockY + sin(dotRad) * this.handLength;

    if (this.dotImage) {
      imageMode(CENTER);
      image(this.dotImage, dotX, dotY,
            this.dotRadius * 2, this.dotRadius * 2);
    } else {
      push();
      fill(255, 80, 80);
      noStroke();
      ellipse(dotX, dotY, this.dotRadius * 2, this.dotRadius * 2);
      pop();
    }

    // ── HUD: Timer top-left ──
    push();
    fill(255);
    noStroke();
    textSize(28);
    textAlign(LEFT, TOP);
    const cfg       = this.levels[this.currentLevel];
    const elapsed   = (millis() - this.timer.startTime) / 1000;
    const remaining = this.timer.isFinished
      ? 0
      : Math.max(0, cfg.timeSeconds - elapsed);
    text(this.formatTime(remaining), 30, 30);
    pop();

    // ── HUD: Dots remaining top-right ──
    push();
    fill(255);
    noStroke();
    textSize(28);
    textAlign(RIGHT, TOP);
    text('Dots: ' + this.dotsRemaining, width - 30, 30);
    pop();

    // ── HUD: Level top-center ──
    push();
    fill(255);
    noStroke();
    textSize(20);
    textAlign(CENTER, TOP);
    text('Level ' + (this.currentLevel + 1), width / 2, 30);
    pop();
  }

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.ceil(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
}