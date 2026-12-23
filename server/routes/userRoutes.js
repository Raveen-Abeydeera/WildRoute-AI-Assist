const router = require('express').Router();
const bcrypt = require('bcryptjs');
const multer = require('multer');
const cloudinary = require('cloudinary');
const cloudinaryStorage = require('multer-storage-cloudinary');
const { query } = require('../db/pool');
const { formatUser, formatSighting } = require('../db/formatters');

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
    folder: 'wildroute_profiles',
    allowedFormats: ['jpg', 'png', 'jpeg'],
  });
  upload = multer({ storage });
} else {
  upload = multer({ dest: 'uploads/' });
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// --- GET USER PROFILE & STATS ---
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const userRes = await query('SELECT * FROM users WHERE id = $1', [id]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const statsRes = await query(
      `SELECT
         COUNT(*)::int AS report_count,
         COUNT(*) FILTER (WHERE status = 'verified')::int AS verified_count
       FROM sightings
       WHERE user_id = $1`,
      [id]
    );

    const recentRes = await query(
      `SELECT
         s.*,
         ST_AsGeoJSON(s.public_location)::json AS public_geojson
       FROM sightings s
       WHERE s.user_id = $1
       ORDER BY s.created_at DESC
       LIMIT 5`,
      [id]
    );

    res.json({
      user: formatUser(userRes.rows[0]),
      stats: {
        reportCount: statsRes.rows[0].report_count,
        verifiedCount: statsRes.rows[0].verified_count,
        zonesCount: 1,
      },
      recentReports: recentRes.rows.map((r) => formatSighting(r, { useExactLocation: false })),
    });
  } catch (err) {
    console.error('Get Profile Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// --- UPDATE USER PROFILE (WITH IMAGE & PASSWORD) ---
router.put('/:id', upload.single('profileImage'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const { email, phone, address, currentPassword, newPassword } = req.body;

    const userRes = await query('SELECT * FROM users WHERE id = $1', [id]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const current = userRes.rows[0];
    let passwordHash = current.password_hash;

    if (currentPassword && newPassword) {
      const isMatch = await bcrypt.compare(currentPassword, current.password_hash);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(newPassword, salt);
    }

    const nextEmail = email ? email.trim().toLowerCase() : current.email;
    const nextPhone = phone ? phone.trim() : current.phone;
    const nextAddress = address !== undefined ? address : current.address;
    const nextProfileImage = req.file
      ? req.file.secure_url || req.file.url || `/uploads/${req.file.filename}`
      : current.profile_image;

    const updatedRes = await query(
      `UPDATE users
       SET email = $1, phone = $2, address = $3, password_hash = $4, profile_image = $5
       WHERE id = $6
       RETURNING *`,
      [nextEmail, nextPhone, nextAddress, passwordHash, nextProfileImage, id]
    );

    res.json(formatUser(updatedRes.rows[0]));
  } catch (error) {
    console.error('Profile update error:', error);
    if (error.code === '23505') {
      return res.status(400).json({ message: 'Email or phone is already in use by another account' });
    }
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
