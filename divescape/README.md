# DivEscape

Welcome to DivEscape — a fast, focused way to discover great diving destinations by season, temperature, and marine life.

## Video Demo

Link: 
> https://youtu.be/csSF6fjKsVU

## Description

DivEscape helps divers and ocean lovers find trips that match their preferences. Filter destinations by month/season, water temperature range, region, and marine species. Results update instantly with clean mini charts; detail pages show full temperature trends; and a compare view lets you evaluate up to five destinations side‑by‑side.

The app uses Flask on the backend with a clear service layer, Bootstrap 5 on the frontend, and Chart.js for charts. The schema supports destinations, dive sites, monthly climate data, and marine species with sensible relations.

## Features

- Live, multi-filter search: month(s), season(s), water temp range, regions, species, and text query
- Species matching mode: OR or AND (require all selected species)
- Instant results with per-card mini water-temperature charts (Chart.js)
- Destination detail: full water + air temperature chart with seasonal shading
- Compare up to five destinations with an aggregate chart and table
- Responsive UI with Bootstrap 5

## Design notes

- Flask with blueprints and a small service layer for queries (see `app/services/`)
- Clean separation of UI routes (`app/routes/ui.py`) and JSON APIs (`app/routes/api.py`)
- JS modules for search, compare UI, layout, and chart helpers
- Chart helpers add seasonal backgrounds and smart Y-axis bounds

## File layout (high level)

- `app/__init__.py`  
  Initializes the Flask application using the factory pattern, configures the database connection, and registers UI and API blueprints. Central to app setup and configuration.

- `app/routes/ui.py`  
  Contains routes for rendering HTML pages, including the main search/results page, comparison page, and destination detail page. Handles user-facing navigation and template rendering.

- `app/routes/api.py`  
  Provides API endpoints for JSON data, such as search/filter and destination detail. Consumed by frontend JavaScript for live search and comparison features.

- `app/services/destinations.py`  
  Implements service functions for querying and aggregating data from the database. Includes logic for searching destinations, listing regions and species, and retrieving monthly climate and site data.

- `app/static/js/app.js`  
  Main JavaScript entry point. Initializes filters, search logic, and layout synchronization for the frontend, ensuring the UI responds to user actions and window events.

- `app/static/js/search.js`  
  Handles search/filter logic, result rendering, and filter bindings for the main results page. Manages live updates to the results grid and integrates with the backend API.

- `app/static/js/destination.js`  
  Manages the destination detail page, including toggling between graph and table views and rendering temperature charts for selected destinations.

- `app/static/js/compare.js`  
  Implements the comparison page logic, including multi-destination temperature charts and comparison tables. Fetches data from the API and renders interactive visualizations.

- `app/static/js/compare_ui.js`  
  Handles the compare drawer UI and localStorage state for destination comparison selection. Allows users to select and manage destinations for side-by-side comparison.

- `app/static/js/layout.js`  
  Synchronizes layout variables and aligns the navbar search box with the results grid, ensuring a consistent and polished appearance across devices.

- `app/static/js/modules/`  
  Contains reusable JS modules for utilities, slider controls, chart helpers, and live search, promoting code reuse and maintainability.

- `app/static/css/`  
  Stylesheets for layout, filters, cards, results grid, navbar, slider, and compare drawer, providing a cohesive and attractive visual design.

- `app/templates/layout.html`  
  Base HTML template providing the navbar, main container, and script/style includes.

- `app/templates/index.html`  
  Main search and results page template with filters, results grid, and compare drawer.

- `app/templates/start.html`  
  A simple, polished start/landing page with project info and a link to the main app.

- `app/templates/destination.html`  
  Destination detail page template, showing destination info, temperature graph/table, species, and dive sites.

- `app/templates/compare.html`  
  Comparison page template for selected destinations, with temperature chart and comparison table.

- `schema.sql`  
  Defines the SQLite database schema, including tables for destinations, dive sites, monthly data, and species, as well as indexes and constraints for data integrity and performance.

- `requirements.txt`  
  Lists Python dependencies required to run the application, including Flask, CS50 SQL library, and others.

- `run.py`  
  Entry point for running the Flask app. Loads the application and starts the development server.

- `README.md`  
  Project documentation, including overview, features, usage instructions, API details, and file descriptions.

## API endpoints

- `GET /search`  
  Search/filter destinations. Accepts query parameters for months, seasons, temperature range, regions, species, and search query. Returns a JSON array of destination cards.

- `GET /api/destinations/<id>`  
  Get destination detail and preview data. Returns destination info, monthly temperature series, and metadata including site and species counts.

## Run it locally

### Quickstart (macOS/Linux)

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export DIVESCAPE_DB="$(pwd)/divescape.db"
python run.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser.

### Database

The database path can be set via the `DIVESCAPE_DB` environment variable.  
Initialize the schema with:
```bash
sqlite3 divescape.db < schema.sql
```
Add sample data as needed.

### Contributing

- All dependencies are listed in `requirements.txt`.
- Code follows Flask best practices: blueprints, app factory, service modules.
- UI uses Bootstrap 5 and Chart.js.
- For feature requests or bug reports, open an issue or pull request.

### Notes

- Template links use `ui.*` endpoints for navigation.
- All static assets are in `app/static/`.
- For development, use `debug=True` in `run.py`.

### Acknowledgements

- Built for CS50x final project. The start page includes a link to CS50 on edX.
- Uses [Bootstrap](https://getbootstrap.com/) and [Chart.js](https://www.chartjs.org/).
- Inspired by dive travel and marine conservation resources.
- Supported by ChatGPT and Copilot
