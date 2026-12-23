const router = require('express').Router();
const multer = require('multer');
const cloudinary = require('cloudinary');
const cloudinaryStorage = require('multer-storage-cloudinary');
const { query } = require('../db/pool');
const { formatSighting } = require('../db/formatters');
const { triggerRagIngestion } = require('../services/ingestionHook');
const { verifyTokenOptional } = require('../middleware/authMiddleware');

// Configure Cloudinary (v2.2.1 multer-storage-cloudinary syntax)
const hasCloudinary =
  Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
  Boolean(process.env.CLOUDINARY_API_KEY) &&
  Boolean(process.env.CLOUDINARY_API_SECRET);

let upload;
if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const storage = cloudinaryStorage({
    cloudinary,
    folder: 'wildroute_sightings',
  });
  upload = multer({ storage });
} else {
  upload = multer({ dest: 'uploads/' });
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const SIGHTING_SELECT = `
  SELECT
    s.*,
    ST_AsGeoJSON(s.location)::json AS exact_geojson,
    ST_AsGeoJSON(s.public_location)::json AS public_geojson,
    u.full_name AS reporter_full_name,
    u.phone AS reporter_phone,
    u.points AS reporter_points,
    u.role AS reporter_role,
    COALESCE(
      (SELECT array_agg(v.user_id) FROM sighting_votes v WHERE v.sighting_id = s.id AND v.vote_type = 'confirm'),
      '{}'
    ) AS confirmations,
    COALESCE(
      (SELECT array_agg(v.user_id) FROM sighting_votes v WHERE v.sighting_id = s.id AND v.vote_type = 'safe'),
      '{}'
    ) AS safe_votes
  FROM sightings s
  LEFT JOIN users u ON u.id = s.user_id
`;

// @route   POST /api/sightings
// @desc    Submit a new community elephant sighting (stores exact + ~500m generalized public point)
router.post('/', verifyTokenOptional, (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      console.error('MULTER UPLOAD ERROR:', err);
      return res.status(400).json({
        message: 'Image upload failed. File too large or unsupported format.',
        error: err.message,
      });
    }

    try {
      const {
        userId: bodyUserId,
        latitude,
        longitude,
        description,
        behaviour,
        herdSize,
        areaName,
      } = req.body;

      const userId = bodyUserId || req.authUser?.id;
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);

      if (!userId || !UUID_REGEX.test(userId)) {
        return res.status(400).json({ message: 'Valid userId is required.' });
      }
      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        return res.status(400).json({ message: 'Invalid coordinates provided.' });
      }
      if (!description || !description.trim()) {
        return res.status(400).json({ message: 'Sighting description is required.' });
      }

      const parsedHerdSize = Math.max(1, parseInt(herdSize, 10) || 1);
      const imageUrl = req.file
        ? req.file.secure_url || req.file.url || `/uploads/${req.file.filename}`
        : null;

      // Exact location saved for rangers; public_location snapped to ~0.005 deg (~500m) grid for anti-poaching
      const inserted = await query(
        `INSERT INTO sightings (
           user_id, location, public_location, area_name, description,
           behaviour, herd_size, image_url, status, expires_at
         )
         VALUES (
           $1,
           ST_SetSRID(ST_MakePoint($2, $3), 4326),
           ST_SnapToGrid(ST_SetSRID(ST_MakePoint($2, $3), 4326), 0.005),
           $4, $5, $6, $7, $8, 'pending', NOW() + INTERVAL '4 hours'
         )
         RETURNING id`,
        [
          userId,
          lng,
          lat,
          areaName ? areaName.trim() : null,
          description.trim(),
          behaviour ? behaviour.trim() : 'crossing',
          parsedHerdSize,
          imageUrl,
        ]
      );

      await query(
        'UPDATE users SET points = points + 10, reports_count = reports_count + 1 WHERE id = $1',
        [userId]
      );

      const full = await query(`${SIGHTING_SELECT} WHERE s.id = $1`, [inserted.rows[0].id]);
      res.status(201).json(formatSighting(full.rows[0], { useExactLocation: false }));
    } catch (error) {
      console.error('Error saving sighting to PostgreSQL:', error);
      res.status(500).json({ message: 'Database Error', error: error.message });
    }
  });
});

// @route   GET /api/sightings
// @desc    Get active non-expired sightings (generalized public coordinates for conservation safety)
router.get('/', async (_req, res) => {
  try {
    const result = await query(
      `${SIGHTING_SELECT}
       WHERE s.status IN ('verified', 'pending')
         AND s.expires_at > NOW()
       ORDER BY s.created_at DESC`
    );
    res.json(result.rows.map((row) => formatSighting(row, { useExactLocation: false })));
  } catch (error) {
    console.error('Error fetching sightings:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   GET /api/sightings/geojson
// @desc    RFC 7946 GeoJSON FeatureCollection of active sightings for Leaflet.js
router.get('/geojson', async (req, res) => {
  try {
    const onlyVerified = req.query.verifiedOnly === 'true';
    const statusClause = onlyVerified
      ? "s.status = 'verified'"
      : "s.status IN ('verified', 'pending')";

    const result = await query(
      `${SIGHTING_SELECT}
       WHERE ${statusClause}
         AND s.expires_at > NOW()
       ORDER BY s.created_at DESC`
    );

    const features = result.rows.map((row) => {
      const s = formatSighting(row, { useExactLocation: false });
      return {
        type: 'Feature',
        id: s.id,
        geometry: s.location,
        properties: {
          id: s.id,
          areaName: s.areaName,
          description: s.description,
          behaviour: s.behaviour,
          herdSize: s.herdSize,
          status: s.status,
          imageUrl: s.imageUrl,
          confirmationsCount: s.confirmations.length,
          safeVotesCount: s.safeVotes.length,
          createdAt: s.createdAt,
          expiresAt: s.expiresAt,
        },
      };
    });

    res.json({ type: 'FeatureCollection', features });
  } catch (error) {
    console.error('GeoJSON Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   GET /api/sightings/pending
// @desc    Get ALL pending sightings (for Moderator / Ranger Dashboard — includes exact location)
router.get('/pending', async (_req, res) => {
  try {
    const result = await query(
      `${SIGHTING_SELECT}
       WHERE s.status = 'pending'
       ORDER BY s.created_at DESC`
    );
    res.json(result.rows.map((row) => formatSighting(row, { useExactLocation: true })));
  } catch (error) {
    console.error('Error fetching pending sightings:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   GET /api/sightings/nearby
// @desc    PostGIS ST_DWithin geospatial query (default 2km radius) for Drive Mode proximity alerts
router.get('/nearby', async (req, res) => {
  try {
    const lng = parseFloat(req.query.lng);
    const lat = parseFloat(req.query.lat);
    const radiusMeters = Math.min(25000, Math.max(250, parseFloat(req.query.radius) || 2000));

    if (Number.isNaN(lng) || Number.isNaN(lat)) {
      return res.status(400).json({ message: 'Missing or invalid coordinates' });
    }

    const result = await query(
      `${SIGHTING_SELECT}
       WHERE s.status IN ('verified', 'pending')
         AND s.expires_at > NOW()
         AND ST_DWithin(
           s.public_location::geography,
           ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
           $3
         )
       ORDER BY ST_Distance(
         s.public_location::geography,
         ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
       ) ASC`,
      [lng, lat, radiusMeters]
    );

    res.json(result.rows.map((row) => formatSighting(row, { useExactLocation: false })));
  } catch (error) {
    console.error('Proximity Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   PATCH /api/sightings/:id/verify
// @desc    Verify, Reject, Merge, or Resolve a sighting & trigger live ChromaDB ingestion if verified
router.patch('/:id/verify', verifyTokenOptional, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const allowedStatuses = ['verified', 'rejected', 'merged', 'resolved'];

    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ message: 'Invalid sighting ID' });
    }
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status' });
    }

    const moderatorId = req.authUser?.id && UUID_REGEX.test(req.authUser.id) ? req.authUser.id : null;

    const updated = await query(
      `UPDATE sightings
       SET status = $1,
           verified_by = COALESCE($2, verified_by),
           verified_at = CASE WHEN $1 = 'verified' THEN NOW() ELSE verified_at END,
           expires_at = CASE WHEN $1 = 'verified' THEN GREATEST(expires_at, NOW() + INTERVAL '4 hours') ELSE expires_at END,
           updated_at = NOW()
       WHERE id = $3
       RETURNING id`,
      [status, moderatorId, id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: 'Sighting not found' });
    }

    await query(
      `INSERT INTO verification_logs (sighting_id, moderator_id, action, notes)
       VALUES ($1, $2, $3, $4)`,
      [id, moderatorId, status, notes || null]
    );

    const full = await query(`${SIGHTING_SELECT} WHERE s.id = $1`, [id]);
    const formatted = formatSighting(full.rows[0], { useExactLocation: false });

    // Non-blocking real-time ChromaDB ingestion when moderator verifies a sighting
    if (status === 'verified') {
      triggerRagIngestion(formatted).catch(() => {});
    }

    res.json(formatted);
  } catch (error) {
    console.error('Verification Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   POST /api/sightings/:id/confirm
// @desc    "I See It Too" — corroborates sighting and extends 4-hour expiry window
router.post('/:id/confirm', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!UUID_REGEX.test(id) || !userId || !UUID_REGEX.test(userId)) {
      return res.status(400).json({ message: 'Invalid sighting or user ID' });
    }

    const existing = await query('SELECT id, user_id FROM sightings WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: 'Sighting not found' });
    }
    if (existing.rows[0].user_id === userId) {
      return res.status(400).json({ message: 'You cannot confirm your own sighting.' });
    }

    const vote = await query(
      `INSERT INTO sighting_votes (sighting_id, user_id, vote_type)
       VALUES ($1, $2, 'confirm')
       ON CONFLICT (sighting_id, user_id, vote_type) DO NOTHING
       RETURNING id`,
      [id, userId]
    );

    if (vote.rows.length > 0) {
      await query(
        `UPDATE sightings
         SET expires_at = NOW() + INTERVAL '4 hours', updated_at = NOW()
         WHERE id = $1`,
        [id]
      );
    }

    const full = await query(`${SIGHTING_SELECT} WHERE s.id = $1`, [id]);
    res.json(formatSighting(full.rows[0], { useExactLocation: false }));
  } catch (error) {
    console.error('Confirm Vote Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// @route   POST /api/sightings/:id/safe
// @desc    "Safe Now" — resolves alert automatically once 3 community members confirm clear
router.post('/:id/safe', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!UUID_REGEX.test(id) || !userId || !UUID_REGEX.test(userId)) {
      return res.status(400).json({ message: 'Invalid sighting or user ID' });
    }

    const existing = await query('SELECT id, user_id FROM sightings WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: 'Sighting not found' });
    }
    if (existing.rows[0].user_id === userId) {
      return res.status(400).json({ message: 'You cannot mark your own sighting as safe.' });
    }

    await query(
      `INSERT INTO sighting_votes (sighting_id, user_id, vote_type)
       VALUES ($1, $2, 'safe')
       ON CONFLICT (sighting_id, user_id, vote_type) DO NOTHING`,
      [id, userId]
    );

    const countRes = await query(
      `SELECT COUNT(*)::int AS cnt FROM sighting_votes WHERE sighting_id = $1 AND vote_type = 'safe'`,
      [id]
    );

    if (countRes.rows[0].cnt >= 3) {
      await query(
        `UPDATE sightings SET status = 'resolved', updated_at = NOW() WHERE id = $1`,
        [id]
      );
    }

    const full = await query(`${SIGHTING_SELECT} WHERE s.id = $1`, [id]);
    res.json(formatSighting(full.rows[0], { useExactLocation: false }));
  } catch (error) {
    console.error('Safe Vote Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// @route   GET /api/sightings/:id
// @desc    Get a single sighting's details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ message: 'Invalid sighting ID' });
    }

    const result = await query(`${SIGHTING_SELECT} WHERE s.id = $1`, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Sighting not found' });
    }

    res.json(formatSighting(result.rows[0], { useExactLocation: false }));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
