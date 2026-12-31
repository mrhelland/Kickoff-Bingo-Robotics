# FIRST Robotics Bingo Card Generator

A customizable bingo card generator for FIRST Robotics game reveals using HTML templates.

## Files
- `index.html` - Main page with HTML templates
- `styles.css` - Styling with customization comments
- `script.js` - Logic for generating cards from templates
- `2026.json` - Game data for 2026 season

## How to Use
1. Open `index.html` in a web browser
2. Select the year and number of cards to generate
3. Click "Generate Bingo Cards"
4. Print using browser's print function (Ctrl+P or Cmd+P)

## Customizing Templates

### HTML Templates (in index.html)

All templates are located at the bottom of `index.html` inside `<template>` tags. This makes them easy to find and modify.

#### 1. Page Template
Controls the container for 2 cards side-by-side:
```html
<template id="page-template">
    <div class="page"></div>
</template>
```

#### 2. Bingo Card Template
Main structure of each bingo card:
```html
<template id="bingo-card-template">
    <div class="bingo-card">
        <div class="card-header">
            <div class="card-title">BINGO</div>
            <div class="card-subtitle" data-game-info></div>
        </div>
        <div class="bingo-grid"></div>
    </div>
</template>
```
**Customization tips:**
- Change "BINGO" to any text you want
- Add additional header elements (logos, images, etc.)
- Add footer elements if needed
- The `data-game-info` attribute is populated with game name and year

#### 3. Regular Cell Template
Template for standard bingo cells:
```html
<template id="bingo-cell-template">
    <div class="bingo-cell" data-cell-text></div>
</template>
```
**Customization tips:**
- Add icons or emoji before/after the text
- Add additional classes for special styling
- Wrap content in additional elements if needed

#### 4. Free Space Template
Template for the center FREE space:
```html
<template id="free-cell-template">
    <div class="bingo-cell free">FREE</div>
</template>
```
**Customization tips:**
- Change "FREE" text to anything you want
- Add an image or icon
- Modify the styling class

### CSS Customization (in styles.css)

The CSS file is heavily commented with customization points. Key areas:

#### Card Appearance
```css
.card-title {
    font-size: 24px;
    font-weight: bold;
    /* Change font, size, color here */
}

.card-subtitle {
    font-size: 14px;
    /* Change subtitle styling here */
}
```

#### Cell Styling
```css
.bingo-cell {
    border: 2px solid #000;
    font-size: 11px;
    background-color: white;
    /* Customize borders, fonts, colors */
}

.bingo-cell.free {
    background-color: #f5f5f5;
    font-size: 16px;
    /* Customize free space appearance */
}
```

#### Print Settings
All print-specific styles are in the `@media print` section at the bottom of the CSS file.

### JavaScript Configuration (in script.js)

Configuration constants at the top of the file:
```javascript
const CARDS_PER_PAGE = 2;      // Number of cards per page
const FREE_SPACE_INDEX = 12;   // Position of FREE space (12 = center of 5x5)
const GRID_SIZE = 25;          // Total cells (5x5 = 25)
```

### Adding Game Years

1. Create a new JSON file (e.g., `2027.json`) with the same structure as `2026.json`
2. Add an option to the year selector in `index.html`:
```html
<select id="year-select">
    <option value="2026">2026 - Rebuilt</option>
    <option value="2027">2027 - Your Game Name</option>
</select>
```

### JSON Data Format

```json
{
  "game_name": "Rebuilt",
  "game_year": "2026",
  "bingo_items": [
    {
      "name": "Short Name",
      "long_description": "Detailed description (not currently used but available)"
    }
  ]
}
```

## Template Benefits

Using HTML templates provides several advantages:

1. **Easy Maintenance**: All card structure is defined in HTML, not JavaScript
2. **Visual Editing**: Templates can be modified with standard HTML editors
3. **Separation of Concerns**: Structure (HTML) is separate from logic (JS) and style (CSS)
4. **Reusability**: Templates can be cloned multiple times efficiently
5. **Flexibility**: Easy to add new elements, classes, or attributes

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 `<template>` element
- CSS Grid
- ES6 JavaScript

## License

Free to use and modify for FIRST Robotics events.
