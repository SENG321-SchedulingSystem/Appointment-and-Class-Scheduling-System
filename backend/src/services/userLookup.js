'use strict';

// Loads the users referenced by a list response (GET /appointments,
// GET /assignments) once each, so names and emails can be joined in.
async function loadUsersById(userRepo, ids) {
  const unique = [...new Set(ids)];
  const users = await Promise.all(unique.map((id) => userRepo.findById(id)));
  return new Map(unique.map((id, i) => [id, users[i]]));
}

module.exports = { loadUsersById };
