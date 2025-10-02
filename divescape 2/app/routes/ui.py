# ui.py: UI routes for rendering HTML pages
from flask import Blueprint, render_template, request, abort
from ..services import destinations as svc

# Blueprint for UI endpoints
ui_bp = Blueprint('ui', __name__)

@ui_bp.get('/start')
def start():
    """Render the project start page with personal/project info."""
    return render_template('start.html')

@ui_bp.get('/')
def index():
    """Render the main search/results page."""
    regions = svc.list_regions()           # Get all regions for filter
    species = svc.list_species_names()     # Get all species for filter
    months  = svc.monthly_name_map()       # Get month names for filter
    return render_template('index.html', regions=regions, species=species, months=months)

@ui_bp.get('/compare')
def compare():
    """Render the comparison page for selected destination IDs."""
    ids = request.args.get('ids', '')
    ids = [int(x) for x in ids.split(',') if x.strip().isdigit()]
    return render_template('compare.html', ids=ids[:5])  # Limit to 5 destinations

@ui_bp.get('/destination/<int:dest_id>')
def destination_detail(dest_id: int):
    """Render the detail page for a single destination."""
    d = svc.destination_detail(dest_id)
    if not d:
        abort(404)
    months  = svc.destination_months(dest_id)    # Monthly temp/season data
    species = svc.destination_species(dest_id)   # Species found at destination
    sites   = svc.destination_sites(dest_id)     # Dive sites for destination
    return render_template('destination.html', d=d, months=months, species=species, sites=sites)
