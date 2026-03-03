class outro {
  constructor() {
    this.winImg  = null;
    this.loseImg = null;
    this.result  = null;
    this.restartButton = null; // created later in init()
  }

  
  init() {
    this.restartButton = new Button(width / 2, height * 0.72, 165, 48);
    this.restartButton.setImage('restart_button.png');
  }

  
  // result = 'win' or 'lose', onRestart = function to call on click
  setup(result, onRestart) {
    this.result = result;
    this.restartButton.listeners = [];
    this.restartButton.addListener(onRestart);
  }

  setWinImage(imagePath) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const p5Img = createImage(img.width, img.height);
        p5Img.drawingContext.drawImage(img, 0, 0);
        this.winImg = p5Img;
        resolve();
      };
      img.onerror = reject;
      img.src = imagePath;
    });
  }

  setLoseImage(imagePath) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const p5Img = createImage(img.width, img.height);
        p5Img.drawingContext.drawImage(img, 0, 0);
        this.loseImg = p5Img;
        resolve();
      };
      img.onerror = reject;
      img.src = imagePath;
    });
  }

  display() {
    
    // ── Background ──
    const bg = this.result === 'win' ? this.winImg : this.loseImg;

    if (bg) {
      const scaleF  = Math.max(width / bg.width, height / bg.height);
      const drawW   = bg.width  * scaleF;
      const drawH   = bg.height * scaleF;
      const offsetX = (width  - drawW) / 2;
      const offsetY = (height - drawH) / 2;
      image(bg, offsetX, offsetY, drawW, drawH);
    } else {
      if (this.result === 'win') {
        background(20, 80, 40);
        fill(255);
        textAlign(CENTER, CENTER);
        textSize(48);
        text('YOU WIN!', width / 2, height * 0.35);
      } else {
        background(80, 20, 20);
        fill(255);
        textAlign(CENTER, CENTER);
        textSize(48);
        text('GAME OVER', width / 2, height * 0.35);
      }
    }

    // ── Restart button ──
    this.restartButton.draw();
  }
}