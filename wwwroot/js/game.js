let score = 0;
let timeLeft = 60;
let timerInterval;
let spawnInterval;
let activeProblems = {};
let spawnRate = 2000;

document.getElementById('startBtn').addEventListener('click', startGame);

function startGame() {
    score = 0;
    timeLeft = 60;
    spawnRate = 2000;
    document.getElementById('score').textContent = score;
    document.getElementById('timer').textContent = timeLeft;
    document.getElementById('startBtn').disabled = true;

    clearInterval(timerInterval);
    clearInterval(spawnInterval);

    activeProblems = {};

    timerInterval = setInterval(updateTimer, 1000);
    spawnInterval = setInterval(trySpawnProblem, spawnRate);

    // Spawn an initial problem immediately
    trySpawnProblem();
}

function updateTimer() {
    timeLeft--;
    document.getElementById('timer').textContent = timeLeft;

    // Speed up at 30 seconds left
    if (timeLeft === 30) {
        clearInterval(spawnInterval);
        spawnRate = 1250;
        spawnInterval = setInterval(trySpawnProblem, spawnRate);
    }
    
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        clearInterval(spawnInterval);
        document.getElementById('startBtn').disabled = false;
        clearBoard();
        alert('Game Over! Your score: ' + score);
    }
}

function trySpawnProblem() {
    // Only spawn if fewer than 3 problems are active
    if (Object.keys(activeProblems).length >= 3) return;

    // Find empty slots
    let freeSlots = [];
    for (let i = 1; i <= 6; i++) {
        if (!activeProblems[i]) freeSlots.push(i);
    }
    if (freeSlots.length === 0) return;

    // pick one random free slot
    let slot = freeSlots[Math.floor(Math.random() * freeSlots.length)];
    spawnProblem(slot);
}

function spawnProblem(slot) {
    let problem = generateProblem();
    let box = document.getElementById("slot" + slot);
    box.innerHTML = `
        <p>${problem.q}</p>
        <input type="text" class="answerBox form-control" data-answer="${problem.a}" placeholder="Answer here" />
    `;

    let input = box.querySelector('.answerBox');
    activeProblems[slot] = { answer: problem.a, timeout: null };

    // remove problem after 10 seconds
    activeProblems[slot].timeout = setTimeout(() => {
        removeProblem(slot);
    }, 10_000);

    // event listener for answer box
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            let userAnswer = parseInt(this.value);
            let correctAnswer = parseInt(this.getAttribute('data-answer'));
            if (userAnswer === correctAnswer) {
                score++;
                document.getElementById('score').textContent = score;
                removeProblem(slot);
            } else {
                alert('Wrong answer! Try again.');
                this.value = '';
            }
        }
    });

    // Auto-focus the input box
    if (document.activeElement.classList.contains('answerBox') === false) {
        input.focus();
    } 
}

function removeProblem(slot) {
    if (activeProblems[slot]) {
        clearTimeout(activeProblems[slot].timeout);
        delete activeProblems[slot];
        document.getElementById("slot" + slot).innerHTML = '';
    }
}

function clearBoard() {
    for (let i = 1; i <= 6; i++) {
        removeProblem(i);
    }
}

function generateProblem() {
    let num1 = Math.floor(Math.random() * 10) + 1;
    let num2 = Math.floor(Math.random() * 10) + 1;
    let operations = ['+', '-', '*'];
    let operation = operations[Math.floor(Math.random() * operations.length)];
    let question, answer;

    switch(operation) {
        case '+':
            question = `${num1} + ${num2}`;
            answer = num1 + num2;
            break;
        case '-':
            question = `${num1} - ${num2}`;
            answer = num1 - num2;
            break;
        case '*':
            question = `${num1} * ${num2}`;
            answer = num1 * num2;
            break;
    }

    return { q: question, a: answer };
}