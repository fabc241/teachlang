// The Apple Team ID is personal to whoever signs the build, so it is not committed.
// Put APPLE_TEAM_ID=<your team id> in .env.local (ignored by git); Expo loads it before reading this file.
module.exports = ({ config }) => ({
  ...config,
  ios: {
    ...config.ios,
    ...(process.env.APPLE_TEAM_ID ? { appleTeamId: process.env.APPLE_TEAM_ID } : {}),
  },
});
