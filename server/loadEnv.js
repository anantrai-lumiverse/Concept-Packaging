// Reads ./.env for the Node server. Must be imported before the enquiry modules,
// which read process.env as they load. Variables already set take priority.
try {
  process.loadEnvFile?.('.env');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
