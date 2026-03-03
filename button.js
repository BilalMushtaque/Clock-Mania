class Button {
  constructor(x, y, w = 165, h = 48) {
    this.x = x;
    this.y = y;
    this.drawWidth  = w;
    this.drawHeight = h;
    this.width      = w;
    this.height     = h;
    this.image      = null;
    this.scale      = 1;
    this.listeners  = [];
    this.isPressed  = false;
    this.isEnabled  = true;
    this.opacity    = 255;

    this._onPress   = this._handlePress.bind(this);
    this._onRelease = this._handleRelease.bind(this);
    this._addEventListeners();
  }

  async setImage(imagePath, w = null, h = null) {
    if (w !== null) { this.drawWidth  = w; this.width  = w; }
    if (h !== null) { this.drawHeight = h; this.height = h; }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const p5Img = createImage(img.width, img.height);
        p5Img.drawingContext.drawImage(img, 0, 0);
        this.image = p5Img;
        resolve();
      };
      img.onerror = reject;
      img.src = imagePath;
    });
  }

  setSize(w, h) {
    this.drawWidth  = w;
    this.drawHeight = h;
    this.width      = w;
    this.height     = h;
  }

  addListener(listener) {
    this.listeners.push(listener);
  }

  isMouseOver() {
    const hw = (this.drawWidth  / 2) * this.scale;
    const hh = (this.drawHeight / 2) * this.scale;
    return (
      mouseX > this.x - hw &&
      mouseX < this.x + hw &&
      mouseY > this.y - hh &&
      mouseY < this.y + hh
    );
  }

  _handlePress() {
    if (this.isEnabled && this.isMouseOver()) {
      this.isPressed = true;
      this.scale     = 0.9;
    }
  }

  _handleRelease() {
    if (this.isEnabled && this.isPressed) {
      this.isPressed = false;
      this.scale     = 1;
      if (this.isMouseOver()) {
        this._dispatch();
      }
    }
  }

  _dispatch() {
    for (const listener of this.listeners) {
      listener();
    }
  }

  draw() {
    push();
    translate(this.x, this.y);
    scale(this.scale);
    if (this.image) {
      tint(255, this.opacity);
      imageMode(CENTER);
      image(this.image, 0, 0, this.drawWidth, this.drawHeight);
      noTint();
    } else {
      rectMode(CENTER);
      fill(255, this.opacity);
      noStroke();
      rect(0, 0, this.drawWidth, this.drawHeight);
    }
    pop();
  }

  enable() {
    this.isEnabled = true;
    this.opacity   = 255;
  }

  disable() {
    this.isEnabled = false;
    this.opacity   = 100;
  }

  _addEventListeners() {
    window.addEventListener("mousedown",  this._onPress);
    window.addEventListener("mouseup",    this._onRelease);
    window.addEventListener("touchstart", this._onPress);
    window.addEventListener("touchend",   this._onRelease);
  }

  destroy() {
    window.removeEventListener("mousedown",  this._onPress);
    window.removeEventListener("mouseup",    this._onRelease);
    window.removeEventListener("touchstart", this._onPress);
    window.removeEventListener("touchend",   this._onRelease);
  }
}