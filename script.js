const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const turnSpan = document.getElementById('turn');
const statusDiv = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const modePvp = document.getElementById('modePvp');
const modePvc = document.getElementById('modePvc');

let currentPlayer = 'X';
let gameActive = true;
let gameState = Array(9).fill(null);
let gameMode = 'pvp';
let computerTimeout = null;

const winPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function checkWinner() {
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
      return { winner: gameState[a], pattern };
    }
  }
  return gameState.every(cell => cell !== null) ? { winner: 'draw', pattern: null } : null;
}

function getAvailableMoves() {
  return gameState.reduce((moves, cell, i) => {
    if (!cell) moves.push(i);
    return moves;
  }, []);
}

function minimax(board, depth, isMaximizing) {
  const result = checkWinner();
  if (result) {
    if (result.winner === 'X') return 10 - depth;
    if (result.winner === 'O') return depth - 10;
    return 0;
  }

  const moves = getAvailableMoves();

  if (isMaximizing) {
    let best = -Infinity;
    for (const i of moves) {
      board[i] = 'X';
      const score = minimax(board, depth + 1, false);
      board[i] = null;
      best = Math.max(score, best);
    }
    return best;
  } else {
    let best = Infinity;
    for (const i of moves) {
      board[i] = 'O';
      const score = minimax(board, depth + 1, true);
      board[i] = null;
      best = Math.min(score, best);
    }
    return best;
  }
}

function getBestComputerMove() {
  let bestScore = Infinity;
  let bestMove = null;
  const moves = getAvailableMoves();

  for (const i of moves) {
    gameState[i] = 'O';
    const score = minimax(gameState, 0, true);
    gameState[i] = null;
    if (score < bestScore) {
      bestScore = score;
      bestMove = i;
    }
  }
  return bestMove;
}

function makeComputerMove() {
  if (!gameActive || currentPlayer !== 'O' || gameMode !== 'pvc') return;

  computerTimeout = setTimeout(() => {
    if (!gameActive) return;
    const index = getBestComputerMove();
    if (index === null) return;

    const cell = cells[index];
    gameState[index] = 'O';
    cell.textContent = 'O';
    cell.classList.add('o');

    const result = checkWinner();
    if (result) {
      gameActive = false;
      if (result.winner === 'draw') {
        statusDiv.textContent = '¡Empate!';
      } else {
        statusDiv.textContent = `¡Ganó ${result.winner}! 🎉`;
        result.pattern.forEach(i => cells[i].classList.add('win'));
      }
      turnSpan.textContent = '-';
      return;
    }

    currentPlayer = 'X';
    turnSpan.textContent = 'X';
  }, 400);
}

function handleCellClick(e) {
  const cell = e.currentTarget;
  const index = parseInt(cell.dataset.index);

  if (!gameActive || gameState[index]) return;
  if (gameMode === 'pvc' && currentPlayer !== 'X') return;

  gameState[index] = currentPlayer;
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer.toLowerCase());

  const result = checkWinner();
  if (result) {
    gameActive = false;
    if (result.winner === 'draw') {
      statusDiv.textContent = '¡Empate!';
    } else {
      statusDiv.textContent = `¡Ganó ${result.winner}! 🎉`;
      result.pattern.forEach(i => cells[i].classList.add('win'));
    }
    turnSpan.textContent = '-';
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  turnSpan.textContent = currentPlayer;

  if (gameMode === 'pvc') {
    makeComputerMove();
  }
}

function setMode(mode) {
  gameMode = mode;
  modePvp.classList.toggle('active', mode === 'pvp');
  modePvc.classList.toggle('active', mode === 'pvc');
  resetGame();
}

function resetGame() {
  if (computerTimeout) {
    clearTimeout(computerTimeout);
    computerTimeout = null;
  }
  currentPlayer = 'X';
  gameActive = true;
  gameState = Array(9).fill(null);
  turnSpan.textContent = 'X';
  statusDiv.textContent = '';
  cells.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
  });

  if (gameMode === 'pvc') {
    statusDiv.textContent = 'Tu turno (X)';
  }
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
modePvp.addEventListener('click', () => setMode('pvp'));
modePvc.addEventListener('click', () => setMode('pvc'));
