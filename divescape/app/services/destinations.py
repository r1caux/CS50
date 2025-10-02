# destinations.py: Service functions for accessing and querying dive destination data
# Provides helpers for regions, species, monthly data, and search/filter logic

from __future__ import annotations
from typing import Any, Iterable
from flask import current_app

# Internal helper to get the database connection from the Flask app context
def _db():
    return current_app.db  # type: ignore[attr-defined]

# Returns a list of all unique regions from the destinations table
def list_regions() -> list[dict]:
    return _db().execute("SELECT DISTINCT COALESCE(region,'Unknown') AS region FROM destinations ORDER BY region")

# Returns a list of all species names from the species table
def list_species_names() -> list[dict]:
    return _db().execute("SELECT name FROM species ORDER BY name")

# Returns a mapping of month numbers to month names (1-12)
def monthly_name_map():
    import calendar
    return [{"num": i, "name": calendar.month_name[i]} for i in range(1,13)]

# Main search function for destination cards
# Filters by months, seasons, temperature range, regions, species, and search query
def search_cards(months: Iterable[int], seasons: Iterable[str], tmin: float|None, tmax: float|None,
                 regions: Iterable[str], species: Iterable[str], q: str = "", marine_mode: str = "or") -> list[dict]:
    # Build WHERE clauses for monthly_data subquery
    where_md = ["1=1"]
    params: dict[str, Any] = {}

    # Filter by months
    if months:
        ph = ", ".join(f":m{i}" for i,_ in enumerate(months))
        where_md.append(f"md.month IN ({ph})")
        for i,m in enumerate(months): params[f"m{i}"] = int(m)

    # Filter by seasons
    if seasons:
        ph = ", ".join(f":sc{i}" for i,_ in enumerate(seasons))
        where_md.append(f"md.season IN ({ph})")
        for i,s in enumerate(seasons): params[f"sc{i}"] = s

    # Filter by water temperature range
    if tmin is not None:
        where_md.append("md.water_temp >= :tmin"); params["tmin"] = tmin
    if tmax is not None:
        where_md.append("md.water_temp <= :tmax"); params["tmax"] = tmax

    # Subquery for monthly_data with all filters applied
    md_sub = f"""
      SELECT destination_id, month, water_temp, air_temp, season
      FROM monthly_data md
      WHERE {' AND '.join(where_md)}
    """

    # Build WHERE clauses for destinations table
    where_d = ["1=1"]
    # Filter by regions
    if regions:
        ph = ", ".join(f":region_{i}" for i,_ in enumerate(regions))
        where_d.append(f"COALESCE(d.region,'Unknown') IN ({ph})")
        for i,r in enumerate(regions): params[f"region_{i}"] = r

    # Filter by species (exists in related dive sites)
    if species:
        ph = ", ".join(f":sp_{i}" for i,_ in enumerate(species))
        if marine_mode == "and":
            # All selected species must be present (AND)
            where_d.append(f"""
              (
                SELECT COUNT(DISTINCT s.name)
                FROM dive_sites ds
                JOIN dive_site_species dss ON dss.dive_site_id = ds.id
                JOIN species s ON s.id = dss.species_id
                WHERE ds.destination_id = d.id
                  AND s.name IN ({ph})
              ) = {len(species)}
            """)
        else:
            # Any selected species present (OR)
            where_d.append(f"""
              EXISTS (
                SELECT 1 FROM dive_sites ds
                JOIN dive_site_species dss ON dss.dive_site_id = ds.id
                JOIN species s ON s.id = dss.species_id
                WHERE ds.destination_id = d.id
                  AND s.name IN ({ph})
              )
            """)
        for i, sp in enumerate(species): params[f"sp_{i}"] = sp

    # Filter by search query (destination name or region)
    if q:
        where_d.append("(LOWER(d.name) LIKE :q OR LOWER(COALESCE(d.region,'')) LIKE :q)")
        params["q"] = f"%{q.lower().strip()}%"

    # Final SQL query to get destination cards with aggregated monthly data
    sql = f"""
      SELECT
        d.id, d.name, d.region,
        GROUP_CONCAT(m.month)       AS months_csv,
        GROUP_CONCAT(m.water_temp)  AS water_csv,
        GROUP_CONCAT(m.air_temp)    AS air_csv,
        GROUP_CONCAT(m.season)      AS season_csv
      FROM destinations d
      LEFT JOIN ({md_sub}) m ON m.destination_id = d.id
      WHERE {' AND '.join(where_d)}
      GROUP BY d.id, d.name, d.region
      HAVING COUNT(m.month) > 0
      ORDER BY d.name
    """
    return _db().execute(sql, **params)

# Returns detail info for a single destination by ID
def destination_detail(dest_id: int):
    rows = _db().execute("SELECT * FROM destinations WHERE id = :id", id=dest_id)
    return rows[0] if rows else None

# Returns all monthly data for a destination (water/air temp, season)
def destination_months(dest_id: int):
    return _db().execute("""
        SELECT month, water_temp, air_temp, season
        FROM monthly_data
        WHERE destination_id = :id
        ORDER BY month
    """, id=dest_id)

# Returns all species found at a destination
def destination_species(dest_id: int):
    return _db().execute("""
        SELECT DISTINCT s.name
        FROM dive_sites ds
        JOIN dive_site_species dss ON dss.dive_site_id = ds.id
        JOIN species s ON s.id = dss.species_id
        WHERE ds.destination_id = :id
        ORDER BY s.name
    """, id=dest_id)

# Returns all dive sites for a destination, with details
def destination_sites(dest_id: int):
    return _db().execute("""
        SELECT name, description, latitude, longitude, depth_min, depth_max,
               visibility_min, visibility_max
        FROM dive_sites
        WHERE destination_id = :id
        ORDER BY name
    """, id=dest_id)

# Returns preview series (months, water, air) for a destination
def preview_series(dest_id: int):
    rows = _db().execute("""
        SELECT month, water_temp AS water, air_temp AS air
        FROM monthly_data
        WHERE destination_id = :id
        ORDER BY month
    """, id=dest_id)
    return {
        "months": [r["month"] for r in rows],
        "water":  [r["water"] for r in rows],
        "air":    [r["air"]   for r in rows],
    }
