var express = require('express');
var TrainerAgent = require('../agents/private-trainer/agent');
var TrainerStore = require('../services/trainer-store');

module.exports = function(options) {
  var router = express.Router();
  var store = options && options.store ? options.store : new TrainerStore();

  router.post('/chat', function(req, res) {
    try {
      res.json(TrainerAgent.handleMessage(req.body || {}, store));
    } catch (error) {
      console.log('Private trainer agent failed:', error);
      res.status(500).json({
        error: 'private_trainer_agent_failed',
        message: error.message
      });
    }
  });

  router.get('/users/:userId', function(req, res) {
    res.json(store.getSnapshot(req.params.userId));
  });

  return router;
};
