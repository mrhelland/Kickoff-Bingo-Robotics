const resetMessage = "Are you sure you want to create a new Bingo card?\nThis will reset your progress and generate a new card with different random items!";

let selectedCell = null;
let markedCells = new Set();
let shuffledData = [];
let bingoData = [];
let currentYear = new Date().getFullYear().toString();
let gameName = '';
let isChangingYear = false;

const grid = document.getElementById('bingoGrid');
const panel = document.getElementById('descriptionPanel');
const resetBtn = document.getElementById('resetBtn');
const yearSelect = document.getElementById('yearSelect');
const gameNameElement = document.getElementById('gameName');

// Template references
const cellTemplate = document.getElementById('cellTemplate');
const descriptionTemplate = document.getElementById('descriptionTemplate');
const defaultDescriptionTemplate = document.getElementById('defaultDescriptionTemplate');

// Load JSON data for a specific year
async function loadYearData(year) {
    try {
        const response = await fetch(`${year}.json`);
        if (!response.ok) {
            throw new Error(`Failed to load ${year}.json`);
        }
        const data = await response.json();
        
        // Store the game name
        gameName = data.game_name;
        
        // Update the UI with the game name
        gameNameElement.textContent = gameName;
        
        // Transform the JSON data to match the format expected by the rest of the code
        bingoData = data.bingo_items.map(item => ({
            short: item.name,
            long: item.long_description
        }));
        
        return true;
    } catch (error) {
        console.error(`Error loading data for year ${year}:`, error);
        alert(`Failed to load data for year ${year}. Please ensure ${year}.json exists.`);
        return false;
    }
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
    const stateKey = `bingoState_${currentYear}`;
    const saved = localStorage.getItem(stateKey);

    if (saved) {
        const state = JSON.parse(saved);
        shuffledData = state.order;
        markedCells = new Set(state.marked);
    } else {
        // Ensure we have at least 25 items
        if (bingoData.length < 25) {
            console.warn(`Only ${bingoData.length} items available, need at least 25 for a 5x5 grid`);
        }
        
        const freeItemIndex = 12; // Use item at index 12 as the FREE space
        const freeItem = bingoData[Math.min(freeItemIndex, bingoData.length - 1)];
        const otherItems = bingoData.filter((_, i) => i !== Math.min(freeItemIndex, bingoData.length - 1));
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
    const stateKey = `bingoState_${currentYear}`;
    const state = {
        order: shuffledData,
        marked: Array.from(markedCells)
    };
    localStorage.setItem(stateKey, JSON.stringify(state));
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
            cellText.textContent = 'FREE';
            cell.classList.add('free');
        } else {
            cellText.textContent = shuffledData[i].short;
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
        // Clear saved state for current year
        const stateKey = `bingoState_${currentYear}`;
        localStorage.removeItem(stateKey);

        // Clear marked cells (important: do this before initializeData)
        markedCells.clear();
        
        // Clear the grid HTML
        grid.innerHTML = '';
        
        // Reset selection
        selectedCell = null;
        
        // Reset description panel using template
        resetDescriptionPanel();
        
        // Reinitialize and recreate (leverages existing functions)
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
    // Don't allow selection during year changes
    if (isChangingYear) {
        return;
    }
    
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

async function changeYear(year) {
    // If year hasn't actually changed, do nothing
    if (year === currentYear) {
        return;
    }
    
    // Show confirmation dialog
    if (!confirm(resetMessage)) {
        // User cancelled, revert the dropdown to current year
        yearSelect.value = currentYear;
        return;
    }
    
    // Set flag to prevent cell selection during change
    isChangingYear = true;
    
    // Clear markedCells and selectedCell
    markedCells.clear();
    selectedCell = null;
    
    currentYear = year;
    
    // Clear the saved state for this year to ensure a fresh card
    const stateKey = `bingoState_${currentYear}`;
    localStorage.removeItem(stateKey);
    
    // Load the data for the new year
    const loaded = await loadYearData(year);
    if (!loaded) {
        // If loading failed, revert to previous year
        currentYear = year;
        yearSelect.value = currentYear;
        isChangingYear = false;
        return;
    }
    
    // Clear the grid HTML
    grid.innerHTML = '';
    
    // Reset description panel
    resetDescriptionPanel();
    
    // Initialize and create grid
    // This will create new state with only FREE cell marked (since we cleared localStorage)
    initializeData();
    createGrid();
    
    // Use setTimeout to ensure DOM is fully updated before clearing the flag
    setTimeout(() => {
        isChangingYear = false;
    }, 0);
}

// Event listeners
resetBtn.addEventListener('click', resetGrid);

yearSelect.addEventListener('change', (e) => {
    changeYear(e.target.value);
});

// Initialize on page load
(async function init() {
    // Set the dropdown to match the current year
    yearSelect.value = currentYear;
    
    // Load initial year data
    const loaded = await loadYearData(currentYear);
    if (loaded) {
        initializeData();
        createGrid();
    }
})();
