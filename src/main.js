//GLOBAL:
const canvas= document.getElementById("game");
const ctx= canvas.getContext("2d");

const GAME_W=360;
const GAME_H=640;

const robot={
    x:GAME_W/2-30,
    y:GAME_H-80,
    w:60,
    h:60,
    speed:250
};

const keys={};

const items=[];
let spawnTimer=0;

let lastTime=0;
let score= 0;

const GAMESTATE={
    HOME: "home",
    PLAY: "play",
    GAMEOVER: "gameover"
};
let gameState = GAMESTATE.HOME;



window.addEventListener("keydown", e=>{keys[e.key]=true});
window.addEventListener("keyup", e=>{keys[e.key]=false});

function startRestartTrigger(){
    if (gameState === GAMESTATE.HOME || gameState === GAMESTATE.GAMEOVER){
        restartGame();
    }
}
window.addEventListener("keydown", startRestartTrigger);
canvas.addEventListener("click", startRestartTrigger);

function restartGame(){
    score=0;
    items.length=0;
    spawnTimer=0;
    robot.x= GAME_W/2- robot.w/2;
    gameState= GAMESTATE.PLAY;
}

function resizeCanvas(){
    const scale=Math.min(
        window.innerWidth/GAME_W,
        window.innerHeight/GAME_H
    );
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;
    const offsetX=(canvas.width-GAME_W*scale)/2;
    const offsetY=0;
    ctx.setTransform(scale,0,0,scale,offsetX, offsetY);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
// ctx.fillStyle="white";
// ctx.font= "20px sans-serif";
// ctx.fillText("tes",120,320)


function gameLoop(time){
    const delta=(time-lastTime)/1000;
    lastTime=time;

    if (gameState===GAMESTATE.PLAY){
        update(delta);
    }
    draw();
    requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);


class BitString {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.reset(true);
  }
  reset(initial) {
    const num = 1 + Math.floor(Math.random() * 9);
    this.bits = num.toString(2).split('');
    this.x = 16 + Math.random() * (this.w - 32);
    this.y = initial ? Math.random() * -this.h : -this.bits.length * 18 - 10;
    this.speed = 40 + Math.random() * 60;
    this.alpha = 0.7 + Math.random() * 0.3;
    this.glow = 6 + Math.random() * 10;
  }
  update(dt) { this.y += this.speed * dt; }
  isDead() { return this.y > this.h + 200; }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.font = '700 14px monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#4fffb0';
    ctx.shadowBlur = this.glow;
    this.bits.forEach((b, i) => {
      ctx.fillStyle = b === '1' ? '#ffffff' : '#4fffb0';
      ctx.fillText(b, this.x, this.y + i * 18);
    });
    ctx.restore();
  }
}

const bitStrings = Array.from({length: 14}, () => new BitString(GAME_W, GAME_H));


function update(dt){
    if (keys["ArrowLeft"]) {robot.x-=robot.speed*dt;}
    if (keys["ArrowRight"]) {robot.x+=robot.speed*dt;}
    if (robot.x<0) robot.x=0;
    if (robot.x+robot.w>GAME_W)
        robot.x=GAME_W-robot.w;
    updateItems(dt);

    bitStrings.forEach(s => {
        s.update(dt);
        if (s.isDead()) s.reset(false);
    });
}
function updateItems(dt){
    spawnTimer += dt;
    if (spawnTimer>1.5){
        spawnTimer=0;
        const obstacles= Math.random()<0.25;
        items.push({
            x:Math.random()*(GAME_W-30),
            y:-30,
            w: 30,
            h:30,
            speed: 200,
            obstacle: obstacles
        });
    }
    for (let i= items.length-1; i>=0; i--){
        const it= items[i];
        it.y += it.speed*dt;
        if(itemCollide(robot, it)) {
            if (it.obstacle){
                gameState=GAMESTATE.GAMEOVER;
            }
            else{score++;
            }
            items.splice(i,1);
            continue;
        }
        if (it.y>GAME_H){
            items.splice(i,1);
        }
    }
}

function itemCollide(a,b){
    return(
        a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y 
    );
}


function draw(){
  ctx.clearRect(0, 0, GAME_W, GAME_H);

  ctx.fillStyle = "#28298d";
  ctx.fillRect(0, 0, GAME_W, GAME_H);

  bitStrings.forEach(s => s.draw(ctx));

  ctx.fillStyle = "#757575";
  ctx.fillRect(robot.x,robot.y,robot.w,robot.h);
  // ... sisa draw() sama

  items.forEach(it=>{
    ctx.fillStyle=it.obstacle?"#e032cc":"#4ddba2";
    ctx.fillRect(it.x,it.y,it.w,it.h);
  });

  ctx.fillStyle = "#ff5eec";
  ctx.font="16px monospace";
  ctx.fillText("Score:"+score,10,20); 

  if (gameState === GAMESTATE.HOME){
    ctx.fillStyle= "blue";
    ctx.fillRect(0,0,GAME_W, GAME_H);
    ctx.fillStyle= "white";
    ctx.textAlign="center";
    ctx.font="32px monospace";
    ctx.fillText("GOBBLE 'EM BITS", GAME_W/2, GAME_H/2)
    ctx.font="16px monospace";
    ctx.fillText("press any key to start", GAME_W/2, GAME_H/2+30)
    ctx.textAlign="left";
  };

  if (gameState === GAMESTATE.GAMEOVER){
    ctx.fillStyle= "blue";
    ctx.fillRect(0,0,GAME_W, GAME_H);
    ctx.fillStyle= "white";
    ctx.textAlign="center";
    ctx.font="32px monospace";
    ctx.fillText("GAME OVER", GAME_W/2, GAME_H/2)
    ctx.font="16px monospace";
    ctx.fillText("press any key to start", GAME_W/2, GAME_H/2+30)
    ctx.textAlign="left";
  };
}


// ctx.fillStyle= "hotpink"
// ctx.fillRect(100,100,300,300);

// ctx.fillStyle="white"
// ctx.font= "16px sans-serif";
// ctx.fillText("canvas bs", 200,160);