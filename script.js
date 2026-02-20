const boxes = document.querySelectorAll(".box");
const msgContainer = document.querySelector(".msg-container");
const msg = document.querySelector("#msg");
const newGameBtn = document.querySelector("#new-game");
const resetBtn = document.querySelector("#reset-game");

const pvpBtn = document.querySelector("#pvp");
const aiBtn = document.querySelector("#ai");

const p1ScoreEl = document.querySelector("#player1-score");
const p2ScoreEl = document.querySelector("#player2-score");
const tieScoreEl = document.querySelector("#tie-score");

const topUI = document.querySelector("#top-ui");

const confettiCanvas = document.getElementById("confetti");
const ctx = confettiCanvas.getContext("2d");

function resizeCanvas(){
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

let turnO = true;
let gameOver = false;
let aiMode = false;

let p1Score = 0;
let p2Score = 0;
let tieScore = 0;

let confettiPieces = [];

const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function resetBoard(){
  boxes.forEach(b=>{
    b.innerText="";
    b.disabled=false;
    b.style.boxShadow="";
  });

  turnO=true;
  gameOver=false;

  msgContainer.classList.add("hide");
  topUI.style.display = "block";
  ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
}

function updateScore(){
  p1ScoreEl.innerText = `Player 1: ${p1Score}`;
  p2ScoreEl.innerText = aiMode ? `AI: ${p2Score}` : `Player 2: ${p2Score}`;
  tieScoreEl.innerText = `Ties: ${tieScore}`;
}

function highlight(pattern){
  pattern.forEach(i=>{
    boxes[i].style.boxShadow = "0 0 40px rgba(0,220,255,1)";
  });
}

function showWinner(winner){
  msg.innerText = `${winner} Wins!`;
  msgContainer.classList.remove("hide");
  topUI.style.display = "none";
  startConfetti();
  gameOver = true;
}

function checkWinner(){
  for(let pattern of winPatterns){
    let a = boxes[pattern[0]].innerText;
    let b = boxes[pattern[1]].innerText;
    let c = boxes[pattern[2]].innerText;

    if(a && a===b && b===c){
      highlight(pattern);
      if(a==="O"){
        p1Score++;
        showWinner("Player 1");
      }else{
        p2Score++;
        showWinner(aiMode ? "AI" : "Player 2");
      }
      updateScore();
      return true;
    }
  }

  if([...boxes].every(b=>b.innerText!=="")){
    tieScore++;
    msg.innerText="It's a Tie!";
    msgContainer.classList.remove("hide");
    topUI.style.display = "none";
    updateScore();
    gameOver=true;
    return true;
  }

  return false;
}

function aiMove(){
  let empty = [...boxes].filter(b=>b.innerText==="");
  if(empty.length===0) return;

  let move = empty[Math.floor(Math.random()*empty.length)];
  move.innerText="X";
  move.disabled=true;
  checkWinner();
  turnO=true;
}

boxes.forEach(box=>{
  box.addEventListener("click", ()=>{
    if(box.innerText!=="" || gameOver) return;

    if(turnO){
      box.innerText="O";
      turnO=false;
    }else{
      box.innerText="X";
      turnO=true;
    }

    box.disabled=true;

    if(checkWinner()) return;

    if(aiMode && !turnO){
      setTimeout(aiMove, 400);
    }
  });
});

newGameBtn.addEventListener("click", resetBoard);
resetBtn.addEventListener("click", resetBoard);

pvpBtn.addEventListener("click", ()=>{
  aiMode=false;
  resetBoard();
});

aiBtn.addEventListener("click", ()=>{
  aiMode=true;
  resetBoard();
});

/* 🎊 Confetti */
function startConfetti(){
  confettiPieces = Array.from({length:220}, () => ({
    x: Math.random()*confettiCanvas.width,
    y: Math.random()*confettiCanvas.height - confettiCanvas.height,
    size: Math.random()*6+4,
    speedY: Math.random()*4+2,
    speedX: Math.random()*2-1,
    rotation: Math.random()*360,
    rotationSpeed: Math.random()*6-3,
    shape: ["square","circle","strip"][Math.floor(Math.random()*3)],
    color: ["#e5e5e5", "#cfcfcf", "#bfbfbf", "#f5f5f5", "#d9d9d9"][
   Math.floor(Math.random() * 5)
]

  }));

  animateConfetti();
}

function animateConfetti(){
  ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);

  confettiPieces.forEach(p=>{
    p.y += p.speedY;
    p.x += p.speedX;
    p.rotation += p.rotationSpeed;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation * Math.PI / 180);
    ctx.fillStyle = p.color;

    /* ✨ ADD THESE TWO LINES HERE */
    ctx.shadowColor = "rgba(255,255,255,0.6)";
    ctx.shadowBlur = 8;

    if(p.shape === "circle"){
      ctx.beginPath();
      ctx.arc(0, 0, p.size/2, 0, Math.PI * 2);
      ctx.fill();
    }
    else if(p.shape === "strip"){
      ctx.fillRect(-p.size/2, -p.size, p.size/3, p.size*2);
    }
    else{
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
    }

    ctx.restore();
  });

  confettiPieces = confettiPieces.filter(p => p.y < confettiCanvas.height + 20);

  if(confettiPieces.length){
    requestAnimationFrame(animateConfetti);
  }
}
