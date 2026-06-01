module.exports = {
  TOKEN_IDS: ['0.0.8357917', '0.0.9474754'],
  // Legacy support for existing code
  TOKEN_ID: '0.0.8357917',
  // New token for daily messages and public displays
  NEW_TOKEN_ID: '0.0.9474754',
  HEDERA_MIRROR_NODE_URL: process.env.HEDERA_MIRROR_NODE_URL || 'https://mainnet-public.mirrornode.hedera.com',
  // SentX API configuration
  SENTX_API_BASE_URL: 'https://api.sentx.io',
  SENTX_API_KEY: process.env.SENTX_API_KEY,
  SENTX_AUTH_TOKEN: process.env.SENTX_AUTH_TOKEN
};
