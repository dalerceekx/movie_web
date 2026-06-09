-- =============================================
-- KINOPLATFORMA - Database Migration v1
-- =============================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for fast search

-- =============================================
-- USERS
-- =============================================
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fullname    VARCHAR(100) NOT NULL,
  username    VARCHAR(50)  UNIQUE NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    TEXT,                          -- NULL if OAuth user
  avatar      TEXT,
  role        VARCHAR(20)  NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_banned   BOOLEAN      NOT NULL DEFAULT FALSE,
  premium_until TIMESTAMPTZ,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email    ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- =============================================
-- OAUTH ACCOUNTS
-- =============================================
CREATE TABLE IF NOT EXISTS oauth_accounts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider    VARCHAR(20) NOT NULL CHECK (provider IN ('google', 'facebook')),
  provider_id VARCHAR(255) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(provider, provider_id)
);

-- =============================================
-- REFRESH TOKENS (JWT rotation)
-- =============================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id);

-- =============================================
-- CATEGORIES (Janrlar)
-- =============================================
CREATE TABLE IF NOT EXISTS categories (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) UNIQUE NOT NULL,
  slug       VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- COUNTRIES
-- =============================================
CREATE TABLE IF NOT EXISTS countries (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  code VARCHAR(5)   UNIQUE NOT NULL
);

-- =============================================
-- MOVIES (Film va Seriallar)
-- =============================================
CREATE TABLE IF NOT EXISTS movies (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        VARCHAR(500) NOT NULL,
  description  TEXT,
  poster       TEXT,
  trailer      TEXT,
  release_year SMALLINT,
  duration     INT,              -- minutelarda (seriallar uchun NULL)
  type         VARCHAR(10) NOT NULL DEFAULT 'movie' CHECK (type IN ('movie', 'series')),
  country_id   INT REFERENCES countries(id),
  imdb_rating  NUMERIC(3,1),
  views        BIGINT NOT NULL DEFAULT 0,
  is_premium   BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_movies_type        ON movies(type);
CREATE INDEX IF NOT EXISTS idx_movies_release_year ON movies(release_year);
CREATE INDEX IF NOT EXISTS idx_movies_views        ON movies(views DESC);
CREATE INDEX IF NOT EXISTS idx_movies_title_search ON movies USING gin(title gin_trgm_ops);

-- =============================================
-- MOVIE <-> CATEGORIES (Many-to-Many)
-- =============================================
CREATE TABLE IF NOT EXISTS movie_categories (
  movie_id    UUID NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  category_id INT  NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (movie_id, category_id)
);

-- =============================================
-- VIDEO SOURCES (Sifatlar: 480p, 720p, 1080p, 4k)
-- =============================================
CREATE TABLE IF NOT EXISTS video_sources (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  movie_id   UUID NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  quality    VARCHAR(10) NOT NULL CHECK (quality IN ('480p','720p','1080p','4k')),
  url        TEXT NOT NULL,
  hls_url    TEXT,            -- HLS playlist (.m3u8)
  size_bytes BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- SERIES SEASONS
-- =============================================
CREATE TABLE IF NOT EXISTS seasons (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  movie_id   UUID NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  number     SMALLINT NOT NULL,
  title      VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(movie_id, number)
);

-- =============================================
-- SERIES EPISODES
-- =============================================
CREATE TABLE IF NOT EXISTS episodes (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id   UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  number      SMALLINT NOT NULL,
  title       VARCHAR(255),
  description TEXT,
  duration    INT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(season_id, number)
);

CREATE TABLE IF NOT EXISTS episode_sources (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  episode_id  UUID NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  quality     VARCHAR(10) NOT NULL CHECK (quality IN ('480p','720p','1080p','4k')),
  url         TEXT NOT NULL,
  hls_url     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- SUBTITLES
-- =============================================
CREATE TABLE IF NOT EXISTS subtitles (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  movie_id   UUID REFERENCES movies(id) ON DELETE CASCADE,
  episode_id UUID REFERENCES episodes(id) ON DELETE CASCADE,
  language   VARCHAR(10) NOT NULL,
  url        TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (movie_id IS NOT NULL OR episode_id IS NOT NULL)
);

-- =============================================
-- WATCH HISTORY
-- =============================================
CREATE TABLE IF NOT EXISTS watch_history (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id     UUID REFERENCES movies(id) ON DELETE CASCADE,
  episode_id   UUID REFERENCES episodes(id) ON DELETE CASCADE,
  current_time INT  NOT NULL DEFAULT 0,  -- seconds
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, movie_id),
  UNIQUE(user_id, episode_id)
);

CREATE INDEX IF NOT EXISTS idx_watch_history_user ON watch_history(user_id);

-- =============================================
-- FAVORITES
-- =============================================
CREATE TABLE IF NOT EXISTS favorites (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id   UUID NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, movie_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);

-- =============================================
-- PLAYLISTS
-- =============================================
CREATE TABLE IF NOT EXISTS playlists (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      VARCHAR(255) NOT NULL,
  is_public  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS playlist_movies (
  playlist_id UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
  movie_id    UUID NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  position    INT NOT NULL DEFAULT 0,
  added_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (playlist_id, movie_id)
);

-- =============================================
-- SUBSCRIPTIONS (Premium)
-- =============================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount         NUMERIC(10,2) NOT NULL,
  currency       VARCHAR(5) NOT NULL DEFAULT 'UZS',
  payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('payme','click','stripe','paypal')),
  status         VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','expired','failed')),
  expires_at     TIMESTAMPTZ NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);

-- =============================================
-- SEED: Default categories
-- =============================================
INSERT INTO categories (name, slug) VALUES
  ('Drama',      'drama'),
  ('Komediya',   'comedy'),
  ('Triller',    'thriller'),
  ('Jangari',    'action'),
  ('Fantastika', 'sci-fi'),
  ('Horror',     'horror'),
  ('Romantika',  'romance'),
  ('Animatsiya', 'animation'),
  ('Hujjatli',   'documentary'),
  ('Priklyucheniya', 'adventure')
ON CONFLICT (slug) DO NOTHING;

-- Default countries
INSERT INTO countries (name, code) VALUES
  ('O''zbekiston', 'UZ'),
  ('AQSh',         'US'),
  ('Koreya',       'KR'),
  ('Hindiston',    'IN'),
  ('Rossiya',      'RU'),
  ('Turkiya',      'TR'),
  ('Buyuk Britaniya', 'GB'),
  ('Xitoy',        'CN'),
  ('Fransiya',     'FR'),
  ('Yaponiya',     'JP')
ON CONFLICT (code) DO NOTHING;
