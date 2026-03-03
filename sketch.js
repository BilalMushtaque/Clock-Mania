// AI has been used in this assignment

var sceneGame;
var sceneIntro;
var sceneOutro;
let restartButton;


var currentScene;



function setup() {
  createCanvas(800, 800);

  sceneIntro = new intro();
  sceneIntro.setImage('intro_bg.png');

  sceneGame = new game();

  sceneOutro = new outro();
  sceneOutro.init();                       
  sceneOutro.setWinImage('outro_win.png');
  sceneOutro.setLoseImage('outro_fail.png');

  restartButton = new Button(width / 2, height * 0.72, 165, 48);
  restartButton.setImage('start_button.png');
  restartButton.addListener(startGame);

  currentScene = 'intro';
}

function startGame() {
  sceneGame.startLevel(0);
  currentScene = 'game';
}

function draw() {
  background(250);

  if (currentScene === 'intro') {
    sceneIntro.display();
    restartButton.draw();
  }

  if (currentScene === 'game') {
    sceneGame.display();

    if (sceneGame.result === 'win') {
      let next = sceneGame.currentLevel + 1;
      if (next < sceneGame.levels.length) {
        sceneGame.startLevel(next);
      } else {
        sceneOutro.setup('win', startGame);
        currentScene = 'end';
      }
    }

    if (sceneGame.result === 'lose') {
      sceneOutro.setup('lose', startGame);
      currentScene = 'end';
    }
  }

 
  
  if (currentScene === 'end') {
  sceneOutro.display();
  console.log(sceneOutro.restartButton.width, sceneOutro.restartButton.height);
}
}



function keyPressed() {
  if (key === "s") {
    saveCanvas("week4-assignment-bilalmushtaque.jpg");
  }
  if (currentScene === 'game') sceneGame.handleKeyPressed(keyCode);
}

function keyReleased() {
  if (currentScene === 'game') sceneGame.handleKeyReleased(keyCode);
}