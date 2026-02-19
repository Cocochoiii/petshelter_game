import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { ANIMAL_TEMPLATES, ADOPTER_TEMPLATES, AGES } from '../utils/constants.js';
import { randInt, pick } from '../utils/helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let _db = null;
export const getDB = () => _db;

export function initDB() {
  _db = new Database(path.join(__dirname, '..', 'shelter.db'));
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  _db.exec(`
    CREATE TABLE IF NOT EXISTS game_state (
      id INTEGER PRIMARY KEY DEFAULT 1 CHECK(id=1),
      player_name TEXT DEFAULT 'Director', day INTEGER DEFAULT 1,
      coins INTEGER DEFAULT 600, reputation INTEGER DEFAULT 10,
      total_adopted INTEGER DEFAULT 0, total_rescued INTEGER DEFAULT 0,
      total_cleaned INTEGER DEFAULT 0, total_walked INTEGER DEFAULT 0,
      total_fed INTEGER DEFAULT 0, total_healed INTEGER DEFAULT 0, total_trained INTEGER DEFAULT 0,
      best_match_score INTEGER DEFAULT 0,
      shelter_level INTEGER DEFAULT 1, max_capacity INTEGER DEFAULT 6,
      has_garden INTEGER DEFAULT 0, has_clinic INTEGER DEFAULT 0,
      has_playground INTEGER DEFAULT 0, has_grooming_station INTEGER DEFAULT 0,
      has_training_center INTEGER DEFAULT 0, has_kitchen INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS animals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, species TEXT NOT NULL, breed TEXT NOT NULL,
      coat TEXT DEFAULT 'brown', age TEXT NOT NULL, personality TEXT NOT NULL,
      rarity TEXT DEFAULT 'common',
      hygiene INTEGER DEFAULT 50, happiness INTEGER DEFAULT 40,
      health INTEGER DEFAULT 60, hunger INTEGER DEFAULT 50,
      adoptability INTEGER DEFAULT 0, days_in_shelter INTEGER DEFAULT 0,
      times_cleaned INTEGER DEFAULT 0, times_walked INTEGER DEFAULT 0, times_fed INTEGER DEFAULT 0,
      is_adopted INTEGER DEFAULT 0, adopted_by TEXT, adopted_at DATETIME, match_score INTEGER,
      arrived_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_cleaned DATETIME, last_walked DATETIME, last_fed DATETIME
    );
    CREATE INDEX IF NOT EXISTS idx_anim_adopt ON animals(is_adopted);
    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, message TEXT NOT NULL,
      animal_id INTEGER, coins_change INTEGER DEFAULT 0, reputation_change INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS adopters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, emoji TEXT NOT NULL,
      preference_species TEXT, preference_personality TEXT,
      patience INTEGER DEFAULT 50, love_level INTEGER DEFAULT 50,
      description TEXT, available INTEGER DEFAULT 1, days_waiting INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY, unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  if (!_db.prepare('SELECT id FROM game_state WHERE id=1').get()) {
    _db.prepare('INSERT INTO game_state(id) VALUES(1)').run();
    seed(_db);
  }
  return _db;
}

function seed(db) {
  const ins = db.prepare(`INSERT INTO animals(name,species,breed,coat,age,personality,rarity,hygiene,happiness,health,hunger,adoptability) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`);
  const starters = [
    { ...ANIMAL_TEMPLATES[0], age:'Adult', hygiene:42, happiness:35, health:68, hunger:55 },
    { ...ANIMAL_TEMPLATES[1], age:'Young', hygiene:28, happiness:22, health:52, hunger:38 },
    { ...ANIMAL_TEMPLATES[2], age:'Baby', hygiene:50, happiness:28, health:62, hunger:48 },
  ];
  for (const a of starters) {
    const ad = Math.round(a.hygiene*0.25+a.happiness*0.3+a.health*0.3+a.hunger*0.15);
    ins.run(a.name,a.species,a.breed,a.coat,a.age,a.personality,a.rarity,a.hygiene,a.happiness,a.health,a.hunger,ad);
  }
  const insA = db.prepare(`INSERT INTO adopters(name,emoji,preference_species,preference_personality,patience,love_level,description) VALUES(?,?,?,?,?,?,?)`);
  for (let i=0;i<3;i++) { const t=ADOPTER_TEMPLATES[i]; insA.run(t.name,t.emoji,t.preference_species,t.preference_personality,t.patience,t.love_level,t.description); }
  db.prepare('UPDATE game_state SET total_rescued=3 WHERE id=1').run();
  db.prepare(`INSERT INTO activity_log(type,message) VALUES('system','Welcome to Paws & Hearts!')`).run();
}

export function resetDB() {
  const db = getDB();
  db.exec('DELETE FROM animals;DELETE FROM activity_log;DELETE FROM adopters;DELETE FROM achievements;DELETE FROM game_state;');
  db.prepare('INSERT INTO game_state(id) VALUES(1)').run();
  seed(db);
}
