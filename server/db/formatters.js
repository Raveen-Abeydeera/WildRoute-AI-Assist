// Normalizes PostgreSQL rows into the JSON shape expected by the WildRoute React PWA
// Preserves both `id` and `_id` aliases so existing client pages remain 100% compatible.

function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    _id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    departmentId: row.department_id || undefined,
    assignedZone: row.assigned_zone || null,
    isVerified: Boolean(row.is_verified),
    points: row.points ?? 0,
    badges: row.badges || [],
    reportsCount: row.reports_count ?? 0,
    preferences: row.preferences || {
      pushNotifications: true,
      proximityAlerts: true,
      mapLayer: 'default',
    },
    address: row.address || '',
    profileImage: row.profile_image || null,
    createdAt: row.created_at,
  };
}

function parseGeoJson(value) {
  if (!value) return null;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return value;
}

function formatSighting(row, { useExactLocation = false } = {}) {
  if (!row) return null;

  const exactGeo = parseGeoJson(row.exact_geojson);
  const publicGeo = parseGeoJson(row.public_geojson);
  const chosenGeo = useExactLocation ? (exactGeo || publicGeo) : (publicGeo || exactGeo);

  const userObj = row.reporter_full_name
    ? {
        id: row.user_id,
        _id: row.user_id,
        fullName: row.reporter_full_name,
        phone: row.reporter_phone || undefined,
        points: row.reporter_points ?? undefined,
        role: row.reporter_role || undefined,
      }
    : row.user_id;

  return {
    id: row.id,
    _id: row.id,
    user: userObj,
    location: chosenGeo || { type: 'Point', coordinates: [0, 0] },
    areaName: row.area_name || null,
    description: row.description,
    behaviour: row.behaviour || 'crossing',
    herdSize: row.herd_size ?? 1,
    imageUrl: row.image_url || null,
    status: row.status,
    verifiedBy: row.verified_by || null,
    verifiedAt: row.verified_at || null,
    ingestedToRag: Boolean(row.ingested_to_rag),
    ingestedAt: row.ingested_at || null,
    expiresAt: row.expires_at,
    confirmations: row.confirmations || [],
    safeVotes: row.safe_votes || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatRiskZone(row) {
  if (!row) return null;
  return {
    id: row.id,
    _id: row.id,
    name: row.name,
    location: parseGeoJson(row.geom_geojson),
    riskLevel: row.risk_level,
    isActive: Boolean(row.is_active),
    description: row.description || '',
    createdBy: row.created_by || null,
    createdAt: row.created_at,
  };
}

module.exports = {
  formatUser,
  formatSighting,
  formatRiskZone,
};
