const productionOrigins = [
  'https://www.corece-cmr.org',
  'https://corece-cmr.org',
];

function createCorsOptions(env = process.env) {
  const configuredOrigins = (env.FRONTEND_URL || '')
    .split(',')
    .map(value => value.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const developmentOrigins = env.NODE_ENV === 'production'
    ? []
    : ['http://localhost:5173', 'http://127.0.0.1:5173'];
  const allowedOrigins = new Set([
    ...productionOrigins,
    ...configuredOrigins,
    ...developmentOrigins,
  ]);

  return {
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.has(origin));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
}

module.exports = { createCorsOptions };
