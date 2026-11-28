// script.js
const sheets = [
    document.getElementById('sheet0'),
    document.getElementById('sheet1'),
    document.getElementById('sheet2'),
    document.getElementById('sheet3'),
    document.getElementById('sheet4')
];

const book = document.getElementById('book');
const bookWrapper = document.getElementById('bookWrapper');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pageIndicator = document.getElementById('pageIndicator');

let currentSheet = 0;
const totalSheets = sheets.length;

const scores = { add: 0, sub: 0, mul: 0, div: 0 };
const pageLabels = [
    "Cover Page",
    "Page 1: Jod (+)",
    "Page 2: Ghatao (−)",
    "Page 3: Guna (×)",
    "Page 4: Bhag (÷)",
    "Back Cover"
];

// 3D Interactive Mouse Parallax Tilt on Book
document.addEventListener('mousemove', (e) => {
    const xAxis = (window.innerWidth / 2 - e.pageX) / 35;
    const yAxis = (window.innerHeight / 2 - e.pageY) / 35;
    bookWrapper.style.transform = `rotateY(${-xAxis}deg) rotateX(${yAxis}deg)`;
});

document.addEventListener('mouseleave', () => {
    bookWrapper.style.transform = `rotateY(0deg) rotateX(0deg)`;
});

function updateBookState() {
    if (currentSheet > 0 && currentSheet < totalSheets) {
        book.classList.add('open');
    } else {
        book.classList.remove('open');
    }

    sheets.forEach((sheet, index) => {
        if (index < currentSheet) {
            sheet.classList.add('flipped');
            sheet.style.zIndex = index + 1;
        } else {
            sheet.classList.remove('flipped');
            sheet.style.zIndex = totalSheets - index;
        }
    });

    prevBtn.disabled = currentSheet === 0;
    nextBtn.disabled = currentSheet === totalSheets;
    pageIndicator.textContent = pageLabels[currentSheet];

    const total = scores.add + scores.sub + scores.mul + scores.div;
    document.getElementById('totalScore').textContent = total;
}

function flipForward() {
    if (currentSheet < totalSheets) {
        currentSheet++;
        updateBookState();
    }
}

function flipBackward() {
    if (currentSheet > 0) {
        currentSheet--;
        updateBookState();
    }
}

function resetBook() {
    currentSheet = 0;
    updateBookState();
}

prevBtn.addEventListener('click', flipBackward);
nextBtn.addEventListener('click', flipForward);

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') flipForward();
    if (e.key === 'ArrowLeft') flipBackward();
});

// 3D Math Game Logic
function generateQuestion(op) {
    let a, b, answer, symbol;

    if (op === 'add') {
        a = Math.floor(Math.random() * 20) + 1;
        b = Math.floor(Math.random() * 20) + 1;
        answer = a + b;
        symbol = '+';
    } else if (op === 'sub') {
        a = Math.floor(Math.random() * 20) + 10;
        b = Math.floor(Math.random() * a) + 1;
        answer = a - b;
        symbol = '−';
    } else if (op === 'mul') {
        a = Math.floor(Math.random() * 10) + 2;
        b = Math.floor(Math.random() * 10) + 2;
        answer = a * b;
        symbol = '×';
    } else if (op === 'div') {
        b = Math.floor(Math.random() * 9) + 2;
        answer = Math.floor(Math.random() * 10) + 2;
        a = b * answer;
        symbol = '÷';
    }

    document.getElementById(`q-${op}`).textContent = `${a} ${symbol} ${b} = ?`;

    const options = new Set([answer]);
    while (options.size < 4) {
        const offset = Math.floor(Math.random() * 11) - 5;
        const candidate = answer + offset;
        if (candidate >= 0 && candidate !== answer) {
            options.add(candidate);
        }
    }

    const shuffled = Array.from(options).sort(() => Math.random() - 0.5);
    render3DCubes(op, shuffled, answer);
}

function render3DCubes(op, options, correctAnswer) {
    const arena = document.getElementById(`arena-${op}`);
    const feedback = document.getElementById(`fb-${op}`);
    arena.innerHTML = '';

    options.forEach(val => {
        const wrapper = document.createElement('div');
        wrapper.className = 'cube-wrapper';

        const cube = document.createElement('div');
        cube.className = 'cube-3d';

        // All 6 faces of the 3D LED cube carry the number
        cube.innerHTML = `
            <div class="cube-face face-front">${val}</div>
            <div class="cube-face face-back">${val}</div>
            <div class="cube-face face-right">${val}</div>
            <div class="cube-face face-left">${val}</div>
            <div class="cube-face face-top">${val}</div>
            <div class="cube-face face-bottom">${val}</div>
        `;

        wrapper.addEventListener('click', () => {
            if (val === correctAnswer) {
                cube.classList.add('correct');
                scores[op] += 10;
                document.getElementById(`score-${op}`).textContent = scores[op];
                feedback.style.color = '#00ff87';
                feedback.textContent = 'Sahi Jawaab! +10 🎉';
                setTimeout(() => {
                    feedback.textContent = '';
                    generateQuestion(op);
                }, 850);
            } else {
                cube.classList.add('wrong');
                feedback.style.color = '#ff2a5f';
                feedback.textContent = 'Galat! Phir koshish karein ❌';
                setTimeout(() => {
                    cube.classList.remove('wrong');
                }, 500);
            }
        });

        wrapper.appendChild(cube);
        arena.appendChild(wrapper);
    });
}

['add', 'sub', 'mul', 'div'].forEach(op => generateQuestion(op));
updateBookState();