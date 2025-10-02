# api.py: API routes for JSON endpoints
from flask import Blueprint, request, jsonify, abort
from ..services import destinations as svc

# Blueprint for API endpoints
api_bp = Blueprint('api', __name__)

@api_bp.get('/search')
def search():
    """API endpoint for searching/filtering destinations. Returns JSON."""
    months  = request.args.getlist('months', type=int)
    seasons = request.args.getlist('seasons')
    tmin    = request.args.get('tmin', type=float)
    tmax    = request.args.get('tmax', type=float)
    regions = request.args.getlist('regions')
    species = request.args.getlist('species')
    marine_mode = request.args.get('marine_mode', 'or')
    q       = request.args.get('q', '', type=str)  # Search query

    rows = svc.search_cards(months, seasons, tmin, tmax, regions, species, q=q, marine_mode=marine_mode)
    return jsonify(rows)

@api_bp.get('/api/destinations/<int:dest_id>')
def api_destination_detail(dest_id: int):
    """API endpoint for destination detail and preview data."""
    dest = svc.destination_detail(dest_id)
    if not dest:
        abort(404)
    preview = svc.preview_series(dest_id)
    species = svc.destination_species(dest_id)
    sites   = svc.destination_sites(dest_id)
    return jsonify({
        'id': dest['id'],
        'name': dest['name'],
        'region': dest.get('region') if isinstance(dest, dict) else None,
        'preview': preview,
        'meta': {
            'sites_count': len(sites),
            'species_count': len(species),
            'species': species
        }
    })
