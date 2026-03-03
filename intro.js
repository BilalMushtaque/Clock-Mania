class intro {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.width = 0;
    this.height = 0;
    this.img = null;
  }

  display() {
    if (this.img == null) return;

    const canvasW = width;
    const canvasH = height;

    // Scale factor: whichever axis needs to grow MORE to fill the canvas
    const scale = Math.max(canvasW / this.width, canvasH / this.height);

    const drawW = this.width  * scale;
    const drawH = this.height * scale;

    // Center the scaled image so it crops evenly on both sides
    const offsetX = (canvasW - drawW) / 2;
    const offsetY = (canvasH - drawH) / 2;

    image(this.img, offsetX, offsetY, drawW, drawH);
  }

  async setImage(imagePath) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const p5Img = createImage(img.width, img.height);
        p5Img.drawingContext.drawImage(img, 0, 0);
        this.img    = p5Img;
        this.width  = img.width;
        this.height = img.height;
        resolve();
      };
      img.onerror = reject;
      img.src = imagePath;
    });
  }
}