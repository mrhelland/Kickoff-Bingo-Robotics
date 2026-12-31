const resetMessage = "Are you sure you want to create a new Bingo card?\nThis will reset your progress and generate a new card with different random items!";

let selectedCell = null;
let markedCells = new Set();
let shuffledData = [];
let bingoData = [];
let settings = {};

const grid = document.getElementById('bingoGrid');
const panel = document.getElementById('descriptionPanel');
const resetBtn = document.getElementById('resetBtn');
const instructionsBtn = document.getElementById('instructionsBtn');
const instructionsDialog = document.getElementById('instructionsDialog');

// Template references
const cellTemplate = document.getElementById('cellTemplate');
const descriptionTemplate = document.getElementById('descriptionTemplate');
const defaultDescriptionTemplate = document.getElementById('defaultDescriptionTemplate');

// Fetch a JSON file, checking with the server so edits show up right away
async function fetchJson(path) {
    const response = await fetch(path, { cache: 'no-cache' });
    if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
    }
    return response.json();
}

// Point a header image at a year's file; hide it if that file doesn't exist
function setHeaderImage(img, src, alt) {
    img.onerror = () => { img.style.visibility = 'hidden'; };
    img.alt = alt;
    img.src = src;
}

// Load data/settings.json, then the active year's data and header
async function loadBingoData() {
    try {
        settings = await fetchJson('../data/settings.json');
        const year = settings.active_year;
        const data = await fetchJson(`../data/${year}.json`);

        document.getElementById('cardTitle').textContent = settings.card_title;
        document.getElementById('cardSubtitle').textContent = `${data.game_year} ${data.game_name}`;
        setHeaderImage(document.getElementById('seasonLogo'), `../images/${year}_season.png`, `${year} season logo`);
        setHeaderImage(document.getElementById('gameLogo'), `../images/${year}_game.png`, `${data.game_name} logo`);

        // Transform the JSON data to match the format expected by the rest of the code
        bingoData = data.bingo_items.map(item => ({
            short: item.name,
            long: item.long_description
        }));
        
        return true;
    } catch (error) {
        console.error('Error loading bingo data:', error);
        showLoadError(error);
        return false;
    }
}

// Show the error message in front of a blank board
function showLoadError(error) {
    grid.innerHTML = '';
    for (let i = 0; i < 25; i++) {
        grid.appendChild(cellTemplate.content.cloneNode(true));
    }
    document.getElementById('errorDetail').textContent = error.message;
    document.getElementById('errorMessage').hidden = false;

    // Without data, New Card would only erase the player's saved card
    resetBtn.disabled = true;
}

function shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function initializeData() {
    const freeItem = { short: settings.free_text, long: settings.free_description };
    const saved = localStorage.getItem('bingoState');
    const state = saved ? JSON.parse(saved) : null;

    // Only restore a saved card if it belongs to the active year
    if (state && state.year === String(settings.active_year)) {
        shuffledData = state.order;
        shuffledData[12] = freeItem;
        markedCells = new Set(state.marked);
    } else {
        // Ensure we have enough items to fill the grid around the FREE space
        if (bingoData.length < 24) {
            console.warn(`Only ${bingoData.length} items available, need at least 24 for a 5x5 grid`);
        }
        
        const shuffledItems = shuffleArray(bingoData);

        shuffledData = [
            ...shuffledItems.slice(0, 12),
            freeItem,
            ...shuffledItems.slice(12)
        ];

        markedCells.add(12);
        saveState();
    }
}

function saveState() {
    const state = {
        year: String(settings.active_year),
        order: shuffledData,
        marked: Array.from(markedCells)
    };
    localStorage.setItem('bingoState', JSON.stringify(state));
}

function createGrid() {
    grid.innerHTML = ''; // Clear existing grid
    
    // Only use first 25 elements for 5x5 grid
    for (let i = 0; i < 25; i++) {
        // Clone the cell template
        const cellClone = cellTemplate.content.cloneNode(true);
        const cell = cellClone.querySelector('.bingo-cell');
        const cellText = cellClone.querySelector('.cell-text');

        // Center cell (index 12) is FREE
        if (i === 12) {
            cell.classList.add('free');
        }
        cellText.textContent = shuffledData[i].short;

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

        // Clear marked cells
        markedCells.clear();
        
        // Clear the grid HTML
        grid.innerHTML = '';
        
        // Reset selection
        selectedCell = null;
        
        // Reset description panel
        resetDescriptionPanel();
        
        // Reinitialize and recreate
        initializeData();
        createGrid();
    }
}

function resetDescriptionPanel() {
    panel.innerHTML = '';
    const defaultClone = defaultDescriptionTemplate.content.cloneNode(true);
    panel.appendChild(defaultClone);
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
        }
        return; // Exit early, keep cell selected
    }
    
    // Otherwise, select the new cell
    if (selectedCell !== null) {
        const prevCell = grid.children[selectedCell];
        if (prevCell) {
            prevCell.classList.remove('selected');
        }
    }
    
    selectedCell = i;
    const cell = grid.children[i];
    if (cell) {
        cell.classList.add('selected');
    }
    
    // Update description panel using template
    panel.innerHTML = '';
    const descClone = descriptionTemplate.content.cloneNode(true);
    descClone.querySelector('.description-title').textContent = shuffledData[i].short;
    descClone.querySelector('.description-text').textContent = shuffledData[i].long;
    panel.appendChild(descClone);
}

// Event listeners
resetBtn.addEventListener('click', resetGrid);
document.getElementById('retryBtn').addEventListener('click', () => location.reload());
instructionsBtn.addEventListener('click', () => instructionsDialog.showModal());

// Close the instructions when the backdrop is clicked
instructionsDialog.addEventListener('click', (event) => {
    const box = instructionsDialog.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right &&
                   event.clientY >= box.top && event.clientY <= box.bottom;
    // Keyboard-triggered clicks report 0,0, so only check the dialog itself
    if (event.target === instructionsDialog && !inside) {
        instructionsDialog.close();
    }
});

// Initialize on page load
(async function init() {
    // Load bingo data
    const loaded = await loadBingoData();
    if (loaded) {
        initializeData();
        createGrid();
    }
})();
