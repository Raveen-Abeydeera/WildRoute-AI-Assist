const router = require('express').Router();
const { query } = require('../db/pool');
const { formatRiskZone } = require('../db/formatters');
const { verifyTokenOptional } = require('../middleware/authMiddleware');

// @route   GET /api/risk-zones
// @desc    Get active PostGIS elephant risk corridors / zones
router.get('/', async (_req, res) => {
  try {
    const result = await query(
      `SELECT id, name, risk_level, is_active, description, created_by, created_at,
              ST_AsGeoJSON(geom)::json AS geom_geojson
       FROM risk_zones
       WHERE is_active = TRUE
       ORDER BY created_at DESC`
    );
    res.json(result.rows.map(formatRiskZone));
  } catch (error) {
    console.error('Get Risk Zones Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   POST /api/risk-zones
// @desc    Create a new PostGIS Polygon risk zone (Ranger / Moderator)
router.post('/', verifyTokenOptional, async (req, res) => {
  try {
    const { name, location, riskLevel = 'High', description = '', createdBy } = req.body;
    if (!name || !location || location.type !== 'Polygon') {
      return res.status(400).json({ message: 'Valid name and GeoJSON Polygon location required' });
    }

    const creatorId = createdBy || req.authUser?.id || null;
    const inserted = await query(
      `INSERT INTO risk_zones (name, geom, risk_level, description, created_by)
       VALUES ($1, ST_SetSRID(ST_GeomFromGeoJSON($2), 4326), $3, $4, $5)
       RETURNING id, name, risk_level, is_active, description, created_by, created_at,
                 ST_AsGeoJSON(geom)::json AS geom_geojson`,
      [name.trim(), JSON.stringify(location), riskLevel, description, creatorId]
    );

    res.status(201).json(formatRiskZone(inserted.rows[0]));
  } catch (error) {
    console.error('Create Risk Zone Error:', error);
    res.status(500).json({ message: 'Database Error', error: error.message });
  }
});

module.exports = router;
