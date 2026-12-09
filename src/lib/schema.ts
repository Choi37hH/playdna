/** 물리 스키마. 도메인 모델(과제4) 클래스 → 테이블로 옮긴 결과. CREATE ... IF NOT EXISTS 로 멱등 실행 */
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nickname TEXT NOT NULL UNIQUE,
  bio TEXT NOT NULL DEFAULT '',
  main_platform TEXT NOT NULL DEFAULT 'PC',
  dev_mode BOOLEAN NOT NULL DEFAULT FALSE,
  failed_logins INT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS games (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  title_ko TEXT NOT NULL,
  genre TEXT NOT NULL,
  platforms TEXT NOT NULL,
  release_year INT NOT NULL,
  tags TEXT NOT NULL,
  dna JSONB NOT NULL,
  popularity INT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS survey_answers (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_no INT NOT NULL,
  choice INT NOT NULL,
  PRIMARY KEY (user_id, question_no)
);
CREATE TABLE IF NOT EXISTS ratings (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id INT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  score INT NOT NULL CHECK (score BETWEEN 1 AND 5),
  PRIMARY KEY (user_id, game_id)
);
CREATE TABLE IF NOT EXISTS taste_profiles (
  user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  scores JSONB NOT NULL,
  type_name TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS feedbacks (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id INT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('wish','pass')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, game_id)
);
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id INT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  score INT NOT NULL CHECK (score BETWEEN 1 AND 5),
  one_liner TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  play_hours INT NOT NULL DEFAULT 0,
  spoiler BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, game_id)
);
CREATE INDEX IF NOT EXISTS reviews_game_idx ON reviews(game_id);
CREATE TABLE IF NOT EXISTS review_likes (
  review_id INT NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (review_id, user_id)
);
CREATE TABLE IF NOT EXISTS showcases (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  theme TEXT NOT NULL DEFAULT 'night',
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  share_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS showcase_items (
  showcase_id INT NOT NULL REFERENCES showcases(id) ON DELETE CASCADE,
  slot INT NOT NULL CHECK (slot BETWEEN 1 AND 5),
  game_id INT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  story TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (showcase_id, slot)
);
CREATE TABLE IF NOT EXISTS showcase_likes (
  showcase_id INT NOT NULL REFERENCES showcases(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (showcase_id, user_id)
);
CREATE TABLE IF NOT EXISTS ref_boards (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  share_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ref_items (
  board_id INT NOT NULL REFERENCES ref_boards(id) ON DELETE CASCADE,
  game_id INT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  memo TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (board_id, game_id)
)
`;
