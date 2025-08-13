document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('board');
    const cells = document.querySelectorAll('.cell');
    const status = document.getElementById('status');
    const resetBtn = document.getElementById('reset-btn');
    const gameMode = document.getElementById('game-mode');
    const playerXInfo = document.querySelector('.player-x');
    const playerOInfo = document.querySelector('.player-o');
    const xWinsElement = document.getElementById('x-wins');
    const oWinsElement = document.getElementById('o-wins');
    const drawsElement = document.getElementById('draws');
    
    const clickSound = document.getElementById('click-sound');
    const winSound = document.getElementById('win-sound');
    const drawSound = document.getElementById('draw-sound');
    
    let currentPlayer = 'X';
    let gameState = ['', '', '', '', '', '', '', '', ''];
    let gameActive = true;
    let xWins = 0;
    let oWins = 0;
    let draws = 0;
    
    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], 
        [0, 3, 6], [1, 4, 7], [2, 5, 8], 
        [0, 4, 8], [2, 4, 6]             
    ];
    
    function initGame() {
        cells.forEach(cell => {
            cell.classList.remove('x-move', 'o-move', 'winning-cell');
            cell.textContent = '';
        });
        
        gameState = ['', '', '', '', '', '', '', '', ''];
        gameActive = true;
        currentPlayer = 'X';
        updatePlayerTurn();
        updateStatus(`Player ${currentPlayer}'s turn`);
    }
    
    function handleCellClick(e) {
        const clickedCell = e.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));
        
        if (gameState[clickedCellIndex] !== '' || !gameActive) return;
        
        clickSound.currentTime = 0;
        clickSound.play();
        
        makeMove(clickedCell, clickedCellIndex);
        
        if (gameMode.value === 'computer' && gameActive && currentPlayer === 'O') {
            setTimeout(computerMove, 800);
        }
    }
    
    function makeMove(cell, index) {
        gameState[index] = currentPlayer;
        cell.textContent = currentPlayer;
        cell.classList.add(currentPlayer === 'X' ? 'x-move' : 'o-move');
        
        cell.classList.add('animated');
        setTimeout(() => {
            cell.classList.remove('animated');
        }, 300);
        
        checkResult();
    }
    
    function checkResult() {
        let roundWon = false;
        let winningCombo = [];
        
        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (gameState[a] === '' || gameState[b] === '' || gameState[c] === '') continue;
            
            if (gameState[a] === gameState[b] && gameState[b] === gameState[c]) {
                roundWon = true;
                winningCombo = winningConditions[i];
                break;
            }
        }
        
        if (roundWon) {
            winningCombo.forEach(index => {
                cells[index].classList.add('winning-cell');
            });
            
            if (currentPlayer === 'X') {
                xWins++;
                xWinsElement.textContent = xWins;
                updateStatus('Player X wins!');
            } else {
                oWins++;
                oWinsElement.textContent = oWins;
                updateStatus('Player O wins!');
            }
            
            winSound.currentTime = 0;
            winSound.play();
            
            gameActive = false;
            return;
        }
        
        if (!gameState.includes('')) {
            draws++;
            drawsElement.textContent = draws;
            updateStatus("Game ended in a draw!");
            
            drawSound.currentTime = 0;
            drawSound.play();
            
            gameActive = false;
            return;
        }
        
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        updatePlayerTurn();
        updateStatus(`Player ${currentPlayer}'s turn`);
    }
    
    function computerMove() {
        if (!gameActive) return;
        let move = findWinningMove('O');
        if (move === -1) move = findWinningMove('X');
        if (move === -1 && gameState[4] === '') move = 4;
        if (move === -1) {
            const corners = [0, 2, 6, 8];
            const emptyCorners = corners.filter(index => gameState[index] === '');
            if (emptyCorners.length > 0) {
                move = emptyCorners[Math.floor(Math.random() * emptyCorners.length)];
            }
        }
        if (move === -1) {
            const emptyCells = gameState.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
            move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }
        
        if (move !== undefined && move !== -1) {
            const cell = document.querySelector(`.cell[data-index="${move}"]`);
        
            setTimeout(() => {
                clickSound.currentTime = 0;
                clickSound.play();
                makeMove(cell, move);
            }, 500);
        }
    }
    
    function findWinningMove(player) {
        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (gameState[a] === player && gameState[b] === player && gameState[c] === '') return c;
            if (gameState[a] === player && gameState[c] === player && gameState[b] === '') return b;
            if (gameState[b] === player && gameState[c] === player && gameState[a] === '') return a;
        }
        return -1;
    }
    
    function updatePlayerTurn() {
        if (currentPlayer === 'X') {
            playerXInfo.classList.add('active');
            playerOInfo.classList.remove('active');
        } else {
            playerXInfo.classList.remove('active');
            playerOInfo.classList.add('active');
        }
    }
    
    function updateStatus(message) {
        status.textContent = message;
        
        status.classList.add('animated');
        setTimeout(() => {
            status.classList.remove('animated');
        }, 300);
    }
    
    function resetGame() {
        initGame();
    }
    
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetBtn.addEventListener('click', resetGame);
    gameMode.addEventListener('change', resetGame);
    
    initGame();
});
