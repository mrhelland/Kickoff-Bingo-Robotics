// DOM Elements
const yearSelect = document.getElementById('year-select');
const cardCountInput = document.getElementById('card-count');
const generateBtn = document.getElementById('generate-btn');
const cardsContainer = document.getElementById('cards-container');
const errorMessage = document.getElementById('error-message');

// Template Elements
const pageTemplate = document.getElementById('page-template');
const bingoCardTemplate = document.getElementById('bingo-card-template');
const bingoCellTemplate = document.getElementById('bingo-cell-template');
const freeCellTemplate = document.getElementById('free-cell-template');

// Configuration
const CARDS_PER_PAGE = 2;
const FREE_SPACE_INDEX = 12; // Center of 5x5 grid (index 12 out of 0-24)
const GRID_SIZE = 25; // 5x5 grid

// Event Listeners
generateBtn.addEventListener('click', generateCards);

// Preselect the active year when the page loads
selectActiveYear();

// Set the dropdown to active_year from settings.json.
// If that fails, the first year in the list stays selected.
async function selectActiveYear() {
    try {
        const response = await fetch('../data/settings.json', { cache: 'no-cache' });
        if (!response.ok) {
            throw new Error('Could not load data/settings.json');
        }
        
        const settings = await response.json();
        const year = String(settings.active_year);
        
        if ([...yearSelect.options].some(option => option.value === year)) {
            yearSelect.value = year;
        } else {
            console.warn(`No dropdown option for active year ${year}`);
        }
    } catch (error) {
        console.warn('Could not preselect the active year:', error);
    }
}

// Main function to generate cards
async function generateCards() {
    try {
        // Clear previous cards and errors
        cardsContainer.innerHTML = '';
        hideError();
        
        // Get user inputs
        const year = yearSelect.value;
        const cardCount = parseInt(cardCountInput.value);
        
        // Validate inputs
        if (cardCount < 1 || cardCount > 100) {
            showError('Please enter a number of cards between 1 and 50.');
            return;
        }
        
        // Load JSON data
        const gameData = await loadGameData(year);
        
        // Generate the requested number of cards
        createBingoCards(gameData, cardCount, year);
        
    } catch (error) {
        showError(`Error: ${error.message}`);
        console.error(error);
    }
}

// Load game data from JSON file
async function loadGameData(year) {
    try {
        const response = await fetch(`../data/${year}.json`, { cache: 'no-cache' });
        
        if (!response.ok) {
            throw new Error(`Could not load data for year ${year}. Make sure data/${year}.json exists.`);
        }
        
        const data = await response.json();
        
        // Validate data structure
        if (!data.game_name || !data.game_year || !data.bingo_items) {
            throw new Error('Invalid JSON structure. Missing required fields.');
        }
        
        if (!Array.isArray(data.bingo_items) || data.bingo_items.length < 24) {
            throw new Error('Need at least 24 bingo items to generate cards.');
        }
        
        return data;
        
    } catch (error) {
        throw error;
    }
}

// Create multiple bingo cards using templates
function createBingoCards(gameData, count, year) {
    const totalPages = Math.ceil(count / CARDS_PER_PAGE);
    
    for (let pageNum = 0; pageNum < totalPages; pageNum++) {
        const page = createPage(pageNum);
        const cardsOnThisPage = Math.min(CARDS_PER_PAGE, count - (pageNum * CARDS_PER_PAGE));
        
        for (let i = 0; i < cardsOnThisPage; i++) {
            const card = createSingleBingoCard(gameData, year);
            page.appendChild(card);
        }
        
        cardsContainer.appendChild(page);
    }
}

// Create a page element from template
function createPage(num) {
    const pageClone = pageTemplate.content.cloneNode(true);

    return pageClone.querySelector('.page');
}

// Point a header image at a year's file; hide it if that file doesn't exist
function setHeaderImage(img, src, alt) {
    img.onerror = () => { img.style.visibility = 'hidden'; };
    img.alt = alt;
    img.src = src;
}

// Create a single bingo card from template
function createSingleBingoCard(gameData, year) {
    // Clone the card template
    const cardClone = bingoCardTemplate.content.cloneNode(true);
    const card = cardClone.querySelector('.bingo-card');
    
    // Set game info in subtitle
    const subtitle = card.querySelector('[data-game-info]');
    subtitle.textContent = `${gameData.game_name} ${gameData.game_year}`;
    
    // Set the year's header images
    setHeaderImage(card.querySelector('[data-season-logo]'), `../images/${year}_season.png`, `${year} season logo`);
    setHeaderImage(card.querySelector('[data-game-logo]'), `../images/${year}_game.png`, `${gameData.game_name} logo`);
    
    // Get the grid container
    const grid = card.querySelector('.bingo-grid');
    
    // Get 24 random items (excluding center which will be FREE)
    const shuffledItems = shuffleArray([...gameData.bingo_items]);
    const selectedItems = shuffledItems.slice(0, 24);
    
    // Create 25 cells (5x5)
    for (let i = 0; i < GRID_SIZE; i++) {
        let cell;
        
        // Center cell is FREE
        if (i === FREE_SPACE_INDEX) {
            cell = createFreeCell();
        } else {
            // Adjust index for items (accounting for FREE space)
            const itemIndex = i < FREE_SPACE_INDEX ? i : i - 1;
            cell = createRegularCell(selectedItems[itemIndex].name);
        }
        
        grid.appendChild(cell);
    }
    
    return card;
}

// Create a regular cell from template
function createRegularCell(text) {
    const cellClone = bingoCellTemplate.content.cloneNode(true);
    const cell = cellClone.querySelector('.bingo-cell');
    cell.textContent = text;
    return cell;
}

// Create a free cell from template
function createFreeCell() {
    const cellClone = freeCellTemplate.content.cloneNode(true);
    return cellClone.querySelector('.bingo-cell');
}

// Shuffle array using Fisher-Yates algorithm
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Error handling
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
}

function hideError() {
    errorMessage.textContent = '';
    errorMessage.classList.remove('show');
}
