const backendApp = require('../backend/server');

module.exports = async (req, res) => {
  await backendApp.initializeApp();
  return backendApp(req, res);
};
