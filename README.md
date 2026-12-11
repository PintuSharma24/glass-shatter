# Glass Shatter

An interactive browser experience that creates a glass-shattering effect
wherever the cursor moves quickly or the user clicks.

## Features

- Creates spiderweb-style cracks at the cursor position
- Produces animated glass shards that fall with gravity
- Plays a short glass-like sound using the Web Audio API
- Supports fast cursor movement and mouse clicks
- Includes a repair button to clear all cracks and shards
- Runs entirely in the browser with no external dependencies

## Technologies Used

- HTML5 Canvas
- CSS
- JavaScript
- Python standard library HTTP server

## Getting Started

### Prerequisites

- Python 3
- A modern web browser

### Run the Project

1. Clone the repository:

   ```bash
   git clone https://github.com/PintuSharma24/glass-shatter.git
   ```

2. Enter the project directory:

   ```bash
   cd glass-shatter
   ```

3. Start the local server:

   ```bash
   python server.py
   ```

4. Open [http://localhost:8000](http://localhost:8000) in your browser.

## How to Use

- Move the cursor quickly across the screen to create cracks and shards.
- Click anywhere on the screen for a stronger shattering effect.
- Select **Repair Glass** to clear the canvas.

## Project Structure

```text
glass-shatter/
|-- server.py
|-- static/
|   |-- index.html
|   `-- shatter.js
|-- .gitignore
`-- README.md
```

## License

This project is currently unlicensed. Add a license file if you want others to
use, modify, or distribute the project.
