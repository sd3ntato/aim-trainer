CREATE TABLE best_scores (
  sub TEXT PRIMARY KEY REFERENCES users (sub) ON DELETE CASCADE,
  level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 10),
  score INTEGER NOT NULL,
  accuracy INTEGER NOT NULL,
  achieved_at INTEGER NOT NULL
);

INSERT INTO best_scores (sub, level, score, accuracy, achieved_at)
SELECT sub, level, score, accuracy, achieved_at
FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY sub ORDER BY score DESC, achieved_at) AS position
  FROM scores
)
WHERE position = 1;

DROP TABLE scores;

ALTER TABLE best_scores RENAME TO scores;

CREATE INDEX scores_by_score ON scores (score DESC);
