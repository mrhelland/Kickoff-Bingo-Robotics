const bingoData = [
    { short: "DK STEM Tangent", long: "Dean Kamen goes on random STEM tangent." },
    { short: "DK Excited to See", long: "Dean Kamen 'excited to see' something happen this year." },
    { short: "DK Hits Table", long: "Dean Kamen repeatedly hits table with hand." },
    { short: "Dozer Animation", long: "Dozer in the game animation." },
    { short: "Opportunity for Everyone", long: "FIRST opportunity for everyone." },
    { short: "Illegal Robots", long: "Game Animation shows illegal robots." },
    { short: "Leaked Game Code", long: "Game code leaked early." },
    { short: "Crowd Interaction", long: "Game has crowd interaction." },
    { short: "No Endgame", long: "Game has no endgame." },
    { short: "No Connection to Theme", long: "Game seemingly has no connection to archaeology." },
    { short: "Swerve Drive Game", long: "Game is great for swerve." },
    { short: "Game with Balls", long: "Game is played with balls." },
    { short: "Artifacts", long: "Game piece is called an 'artifact'." },
    { short: "Dozer Abuse", long: "Game reveal video features dozer abuse." },
    { short: "Unrelated Graphics", long: "Graphics unrelated to the theme of the game." },
    { short: "HAAS Advertisement", long: "HAAS advertisement." },
    { short: "Hardest Fun", long: "Hardest fun you can have." },
    { short: "Terrain Game", long: "It's a terrain game." },
    { short: "Desert Game", long: "Main game is in a desert." },
    { short: "Pick and Place", long: "Pick and place game." },
    { short: "PVC Pipe", long: "PVC pipe is a game piece." },
    { short: "Random Sponsor Ad", long: "Random sponsor commercial." },
    { short: "Robots Build Children", long: "Robots building children." },
    { short: "Shooting Game", long: "Shooting game." },
    { short: "FLL and FTC", long: "Shout out to FLL and FTC." },
    { short: "Rebuilt Pun", long: "Some pun on the name Rebuilt is made." },
    { short: "Space Force Ad", long: "Space Force commercial." },
    { short: "FIRST Employee", long: "Spot light on a FIRST employee." },
    { short: "Student Interview", long: "Student interviews." },
    { short: "Technical Difficulty", long: "Technical difficulties." },
    { short: "Water Game Tease", long: "Water Game Teased." },
    { short: "So Excited!", long: "We are so excited." },
    { short: "will.i.am", long: "will.i.am shows up." },
    { short: "Woodie Flowers", long: "A tribute to Woodie flowers." },
];

const resetMessage = "Are you sure you want to create a new Bingo card?\nThis will reset your progress and generate a new card with different random items!";

let selectedCell = null;
let markedCells = new Set();
let shuffledData = [];
const grid = document.getElementById('bingoGrid');
const panel = document.getElementById('descriptionPanel');
const resetBtn = document.getElementById('resetBtn');

function shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function initializeData() {
    const saved = localStorage.getItem('bingoState');

    if (saved) {
        const state = JSON.parse(saved);
        shuffledData = state.order;
        markedCells = new Set(state.marked);
    } else {
        const freeItem = bingoData[12];
        const otherItems = bingoData.filter((_, i) => i !== 12);
        const shuffledOthers = shuffleArray(otherItems);

        shuffledData = [
            ...shuffledOthers.slice(0, 12),
            freeItem,
            ...shuffledOthers.slice(12)
        ];

        markedCells.add(12);
        saveState();
    }
}

function saveState() {
    const state = {
        order: shuffledData,
        marked: Array.from(markedCells)
    };
    localStorage.setItem('bingoState', JSON.stringify(state));
}

function createGrid() {
    // Only use first 25 elements for 5x5 grid
    for (let i = 0; i < 25; i++) {
        const cell = document.createElement('div');
        cell.className = 'bingo-cell';

        // Center cell (index 12) is FREE
        if (i === 12) {
            cell.textContent = 'FREE';
            cell.classList.add('free');
        } else {
            cell.textContent = shuffledData[i].short;
        }

        cell.dataset.index = i;

        if (markedCells.has(i)) {
            cell.classList.add('marked');
        }

        cell.addEventListener('click', () => selectCell(i));
        grid.appendChild(cell);
    }
}

function resetGrid() {
    if (confirm(resetMessage)) {
        // Clear saved state
        localStorage.removeItem('bingoState');

        // Clear marked cells (important: do this before initializeData)
        markedCells.clear();
        
        // Clear the grid HTML
        grid.innerHTML = '';
        
        // Reset selection
        selectedCell = null;
        
        // Reset description panel
        panel.innerHTML = `
            <h3>Select a cell</h3>
            <p>Click on any cell in the bingo grid to view its description here.</p>
        `;
        
        // Reinitialize and recreate (leverages existing functions)
        initializeData();
        createGrid();
        updateButtons();
    }
}

function selectCell(i) {
    // If clicking the already selected cell
    if (selectedCell === i) {
        // Toggle mark/unmark (unless it's the free cell)
        if (i !== 12) {
            if (markedCells.has(i)) {
                markedCells.delete(i);
                grid.children[i].classList.remove('marked');
            } else {
                markedCells.add(i);
                grid.children[i].classList.add('marked');
            }
            saveState();
            updateButtons();
        }
        return; // Exit early, keep cell selected
    }
    
    // Otherwise, select the new cell
    if (selectedCell !== null) {
        const prevCell = grid.children[selectedCell];
        prevCell.classList.remove('selected');
    }
    
    selectedCell = i;
    const cell = grid.children[i];
    cell.classList.add('selected');
    
    panel.innerHTML = `
        <h3>${shuffledData[i].short}</h3>
        <p>${shuffledData[i].long}</p>
    `;
    
    updateButtons();
}

resetBtn.addEventListener('click', resetGrid);

initializeData();
createGrid();