
const menuScreen = document.querySelector(".menu");
const chooseSideScreen = document.querySelector(".choose-side");
const difficultyScreen = document.querySelector(".difficulty-select");
const gameBoard = document.querySelector(".game-board");
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");


let currentPlayer = "X";
let board = ["", "", "", "", "", "", "", "", ""];
let gameActive = false;
let aiMode = false;
let aiDifficulty = "easy";
let playerSide = "X";
let aiSide = "O";





document.getElementById("passPlayBtn").addEventListener("click", () => {
  hideAllScreens();
  gameBoard.style.display = "flex";
  aiMode = false;
  startGame();
});

document.getElementById("computerBtn").addEventListener("click", () => {
  hideAllScreens();
  chooseSideScreen.style.display = "flex";
});


document.querySelectorAll(".side-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    playerSide = btn.dataset.side;
    aiSide = playerSide === "X" ? "O" : "X";
    hideAllScreens();
    difficultyScreen.style.display = "flex";
  });
});


document.querySelectorAll(".difficulty-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    aiDifficulty = btn.dataset.difficulty;
    aiMode = true;
    hideAllScreens();
    gameBoard.style.display = "flex";
    startGame();
  });
});




restartBtn.addEventListener("click", startGame);

// helper func
function hideAllScreens() {
  menuScreen.style.display = "none";
  chooseSideScreen.style.display = "none";
  difficultyScreen.style.display = "none";
  gameBoard.style.display = "none";
}

function startGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  gameActive = true;
  statusText.textContent = `${currentPlayer}'s turn`;
  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove("win");
  });

  if (aiMode && playerSide === "O") {
    aiMove();
  }
}

// click
cells.forEach((cell, index) => {
  cell.addEventListener("click", () => {
    if (!gameActive || board[index] !== "") return;
    if (aiMode && currentPlayer !== playerSide) return;

    cell.textContent = currentPlayer;
    board[index] = currentPlayer;

    if (checkWin(currentPlayer)) {
      endGame(`${currentPlayer} Wins!`);
    } else if (board.every(cell => cell !== "")) {
      endGame("It's a Draw!");
    } else {
      currentPlayer = currentPlayer === "X" ? "O" : "X";
      statusText.textContent = `${currentPlayer}'s turn`;
      if (aiMode && currentPlayer === aiSide) {
        setTimeout(aiMove, 500);
      }
    }
  });
});

// computer
function aiMove() {
  if (!gameActive) return;
  let move;

  if (aiDifficulty === "easy") {
    const empty = board.map((v, i) => (v === "" ? i : null)).filter(i => i !== null);
    move = empty[Math.floor(Math.random() * empty.length)];
  } else if (aiDifficulty === "medium") {
    move = findWinningMove(aiSide) ?? findWinningMove(playerSide);
    if (move === null) {
      const empty = board.map((v, i) => (v === "" ? i : null)).filter(i => i !== null);
      move = empty[Math.floor(Math.random() * empty.length)];
    }
  } else {
    move = bestMove();
  }

  board[move] = aiSide;
  cells[move].textContent = aiSide;

  if (checkWin(aiSide)) {
    endGame("You Lose!");
  } else if (board.every(cell => cell !== "")) {
    endGame("It's a Draw!");
  } else {
    currentPlayer = playerSide;
    statusText.textContent = `${currentPlayer}'s turn`;
  }
}


const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function checkWin(player) {
  return winPatterns.some(pattern =>
    pattern.every(i => board[i] === player)
  );
}

function findWinningMove(player) {
  for (const pattern of winPatterns) {
    const marks = pattern.map(i => board[i]);
    if (marks.filter(m => m === player).length === 2 && marks.includes("")) {
      return pattern[marks.indexOf("")];
    }
  }
  return null;
}


function bestMove() {
  let bestScore = -Infinity;
  let move = null;
  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = aiSide;
      let score = minimax(board, 0, false);
      board[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(board, depth, isMaximizing) {
  if (checkWin(aiSide)) return 10 - depth;
  if (checkWin(playerSide)) return depth - 10;
  if (board.every(c => c !== "")) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") {
        board[i] = aiSide;
        best = Math.max(best, minimax(board, depth + 1, false));
        board[i] = "";
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") {
        board[i] = playerSide;
        best = Math.min(best, minimax(board, depth + 1, true));
        board[i] = "";
      }
    }
    return best;
  }
}


function endGame(message) {
  gameActive = false;
  statusText.textContent = message;

  // Fancy popup (replace alert)
  const popup = document.createElement("div");
  popup.className = "popup";
  popup.innerHTML = `
    <div class="popup-box">
      <h2>${message}</h2>
      <button class="popup-btn" onclick="closePopup()">Play Again</button>
      <button class="popup-btn" onclick="goHome()">Main Menu</button>
    </div>
  `;
  document.body.appendChild(popup);
}


function closePopup() {
  document.querySelector(".popup")?.remove();
  startGame();
}

function goHome() {
  document.querySelector(".popup")?.remove();
  hideAllScreens();
  menuScreen.style.display = "flex";
}
