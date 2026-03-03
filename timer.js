class Timer {
  constructor() {
    this.countDown = 0;
    this.startTime = 0;
    this.isRunning = false;
    this.isFinished = false;
  }

  setCountDown(seconds) {
    this.countDown = seconds;
  }

  start() {
    if (!this.isRunning) {
      this.startTime = millis();
      this.isRunning = true;
      this.isFinished = false;
    }
  }

  stop() {
    if (this.isRunning) {
      // Reduce countDown by how much time has elapsed, then freeze
      this.countDown -= (millis() - this.startTime) / 1000;
      this.startTime = millis(); // reset so remaining time stays correct if resumed
      this.isRunning = false;
    }
  }

  restart() {
    this.isRunning = false;
    this.isFinished = false;
    this.countDown = 0;
    this.startTime = 0;
  }

  // Call this every frame in your draw loop.
  // Handles all expiry logic — draw() only renders.
  update() {
    if (this.isRunning) {
      const elapsed = (millis() - this.startTime) / 1000;
      if (elapsed >= this.countDown) {
        this.isRunning = false;
        this.isFinished = true;
      }
    }
  }

  // Only renders — no state changes here.
  draw() {
    if (this.isRunning || this.isFinished) {
      const remaining = this.isFinished
        ? 0
        : Math.max(0, this.countDown - (millis() - this.startTime) / 1000);

      const displayTime = this.formatTime(remaining);

      push();
      textAlign(CENTER, CENTER);
      textSize(32);
      fill(255);
      text(displayTime, width / 2, height / 2);
      pop();
    }
  }

  formatTime(seconds) {
    if (seconds >= 60) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60);
      return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
    } else {
      return Math.ceil(seconds).toString();
    }
  }
}