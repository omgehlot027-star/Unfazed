const Therapist = require('../models/Therapist');

/**
 * Generates a URL-safe, unique slug from a therapist's name (e.g., "Dr. Ananya Sharma" -> "dr-ananya-sharma").
 */
async function generateUniqueSlug(name) {
  const base = String(name || 'therapist')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'therapist';

  let candidate = base;
  let counter = 1;

  while (await Therapist.exists({ slug: candidate })) {
    counter += 1;
    candidate = `${base}-${counter}`;
  }

  return candidate;
}

module.exports = { generateUniqueSlug };
