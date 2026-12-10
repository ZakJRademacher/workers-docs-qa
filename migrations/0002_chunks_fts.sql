-- Keyword index over chunks for hybrid retrieval. External-content FTS5: the text lives in
-- chunks; chunks_fts holds only the index and reads rows back by rowid.
CREATE VIRTUAL TABLE chunks_fts USING fts5(
  page_title, heading_path, text,
  content='chunks', content_rowid='rowid'
);

CREATE TRIGGER chunks_fts_ai AFTER INSERT ON chunks BEGIN
  INSERT INTO chunks_fts(rowid, page_title, heading_path, text)
  VALUES (new.rowid, new.page_title, new.heading_path, new.text);
END;

CREATE TRIGGER chunks_fts_ad AFTER DELETE ON chunks BEGIN
  INSERT INTO chunks_fts(chunks_fts, rowid, page_title, heading_path, text)
  VALUES ('delete', old.rowid, old.page_title, old.heading_path, old.text);
END;

CREATE TRIGGER chunks_fts_au AFTER UPDATE ON chunks BEGIN
  INSERT INTO chunks_fts(chunks_fts, rowid, page_title, heading_path, text)
  VALUES ('delete', old.rowid, old.page_title, old.heading_path, old.text);
  INSERT INTO chunks_fts(rowid, page_title, heading_path, text)
  VALUES (new.rowid, new.page_title, new.heading_path, new.text);
END;

-- One-time: index the rows already in chunks.
INSERT INTO chunks_fts(chunks_fts) VALUES ('rebuild');
