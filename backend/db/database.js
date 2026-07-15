// Lightweight JSON-file persistence layer.
// Good enough to run the whole product end-to-end without native DB deps.
// Swap this module out for Postgres/MySQL when you move to production scale.

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.json');

function defaultData() {
  return {
    users: [],       // { id, name, email, passwordHash, credits, plan, createdAt }
    resumes: [],      // { id, userId, originalText, fileName, createdAt }
    tailorings: [],   // { id, userId, resumeId, jobDescription, tailoredText, atsScore, keywords, createdAt }
    coverLetters: [], // { id, userId, content, createdAt }
    chats: [],        // { id, userId, messages: [{role, content}], createdAt }
    payments: []      // { id, userId, orderId, paymentId, amount, status, plan, createdAt }
  };
}

function load() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData(), null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function save(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Generic helpers
function insert(collection, record) {
  const data = load();
  data[collection].push(record);
  save(data);
  return record;
}

function findOne(collection, predicate) {
  const data = load();
  return data[collection].find(predicate) || null;
}

function findMany(collection, predicate) {
  const data = load();
  return data[collection].filter(predicate);
}

function updateOne(collection, predicate, updates) {
  const data = load();
  const idx = data[collection].findIndex(predicate);
  if (idx === -1) return null;
  data[collection][idx] = { ...data[collection][idx], ...updates };
  save(data);
  return data[collection][idx];
}

module.exports = { load, save, insert, findOne, findMany, updateOne };
