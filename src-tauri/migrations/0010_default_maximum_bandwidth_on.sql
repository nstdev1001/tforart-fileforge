INSERT INTO settings (key, value, value_type)
VALUES ('maximum_bandwidth', 'true', 'boolean')
ON CONFLICT(key) DO UPDATE SET
  value = 'true',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');
