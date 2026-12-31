# Kickoff Bingo

Bingo cards for watching the FIRST Robotics Competition kickoff stream, from the Scalawags, FRC Team 1359.

The site has three pages:

- **`index.html`**: a start page with buttons for the other two.
- **`play/`**: an interactive bingo card for phones and computers.
- **`generate/`**: makes printable bingo cards, two per landscape page.

It is plain HTML, CSS and JavaScript. There is nothing to install or build.

## Web addresses

The site is hosted in `/static/kickoffbingo/` on scalawags.org. The web server (nginx) redirects these short addresses to it:

| Short address | Opens |
|---|---|
| `scalawags.org/kickoffbingo` | Start page |
| `scalawags.org/kickoffbingo/play` | Play page |
| `scalawags.org/kickoffbingo/generate` | Card generator |

The QR code on the printed cards contains the play page's full address, `https://scalawags.org/static/kickoffbingo/play/`. Moving the site to another folder would break cards that are already printed.

## Setting up a new year

Using 2027 as the example:

1. **Add the bingo items.** Create or edit `data/2027.json` (see [Bingo data](#bingo-data)).
2. **Add the header logos** to `images/`:
   - `2027_season.png`: season logo, shown on the left
   - `2027_game.png`: game logo, shown on the right

   If a logo is missing, the header is shown without it.
3. **Switch the play page to the new year.** Set `active_year` to `"2027"` in `data/settings.json`.
4. **Check the year list on the generator.** The dropdown in `generate/index.html` needs an option for the year, with the right game name:
   ```html
   <option value="2027">2027 - BIOCORE</option>
   ```
5. **Check the QR code.** The center square of the printed cards uses `generate/images/play-qr-code.png`. Scan it to make sure it opens the play page, and replace the image if the address has changed.
6. **Upload the site** and try both pages.

The 2028–2030 data files are placeholders: they contain the 2027 items with the game name "TBD".

## Folders

| Item | Contents | Upload? |
|---|---|---|
| `index.html`, `styles.css` | Start page and its own styles. It also uses `play/bingo.css`, so changes there affect both pages. The bingo squares are fixed text, not read from `data/`. | Yes |
| `data/` | One JSON file of bingo items per year, used by both pages, and `settings.json` | Yes |
| `images/` | Header logos for each year, used by both pages | Yes |
| `play/` | Interactive card | Yes |
| `generate/` | Printable card generator, plus its footer logos and QR code | Yes |
| `design/` | Editable Affinity Designer logo files | No |
| `old_files/`, `play/old_files/` | Earlier versions, kept for reference | No |

Keep `data`, `images`, `play` and `generate` side by side on the web server. Both pages look one level up for the shared folders.

## Play page settings

`data/settings.json` controls the play page. The generator uses only `active_year`, as the year selected when the page opens.

| Setting | What it does |
|---|---|
| `active_year` | Year to play. Selects the data file and header logos. |
| `card_title` | Large title in the header |
| `free_text` | Text on the center square |
| `free_description` | Description shown when the center square is selected |

The text in the Instructions popup is in `play/index.html`, under "Instructions popup".

## Bingo data

Each bingo data file in `data/` is named for its year and looks like this:

```json
{
  "game_name": "BIOCORE",
  "game_year": "2027",
  "bingo_items": [
    {
      "name": "Terrain game",
      "long_description": "Robots encounter bumps, ramps, or other obstacles while navigating the field."
    }
  ]
}
```

- `name` is the text on the square. Keep it short so that it fits.
- `long_description` appears on the play page when a square is selected. It is not printed.
- Each file needs at least 24 items. More items make the cards more varied.
- JSON does not allow a comma after the last item in a list.

## How the pages work

### Play

- Tap a square to select it and read its description. Tap it again to mark or unmark it.
- The center square is free and always marked.
- The card is saved in the player's browser, so it survives closing the page. **New Card** clears it and deals another.
- A saved card belongs to one year. Changing `active_year` gives every player a new card.
- Editing a year's items does not change cards already saved for that year. Players see the edits after pressing **New Card**.
- The page does not detect a bingo. Players call it themselves.

### Generate

1. Choose a year and the number of cards (1–100).
2. Click **Generate Bingo Cards**.
3. Print from the browser (Ctrl+P or Cmd+P). The controls are left out of the printout.

If the gray header and footer backgrounds don't print, turn on "Background graphics" in the print dialog.

To change the printed card's layout, edit the `<template>` blocks in `generate/index.html` and the styles in `generate/generate.css`.

## Running it on your computer

Opening the HTML files directly will not work, because browsers block pages opened that way from loading the JSON files. Run a small web server from the project folder instead. With Python installed:

```
python -m http.server 8000
```

Then open:

- <http://localhost:8000/play/>
- <http://localhost:8000/generate/>

## Troubleshooting

| Problem | Likely cause |
|---|---|
| "Technical Difficulties!" over the board | The page was opened as a file, the year's JSON file is missing or has a typo, or `data/` wasn't uploaded next to `play/` |
| Header logos are missing | The files in `images/` are missing or named differently, for example `2027_Game.png` instead of `2027_game.png` |
| Wrong year on the play page | `active_year` in `data/settings.json` |

## License

Free to use and modify for FIRST Robotics events.
