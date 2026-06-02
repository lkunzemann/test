var assert = require('assert');
var fs = require('fs');
var os = require('os');
var path = require('path');

var TrainerAgent = require('../src/agents/private-trainer/agent');
var TrainerStore = require('../src/services/trainer-store');
var WebhookTrainer = require('../src/services/webhook-trainer');

function createStore() {
  var filePath = path.join(os.tmpdir(), 'private-trainer-agent-test-' + process.pid + '-' + Date.now() + '.json');

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  return new TrainerStore(filePath);
}

function runTests() {
  var store = createStore();
  var goalResult = TrainerAgent.handleMessage({
    userId: 'u1',
    message: 'Ich möchte in 8 Wochen 5 km laufen'
  }, store);

  assert.strictEqual(goalResult.actions[0].type, 'set_goal');
  assert.strictEqual(goalResult.state.goals.length, 1);
  assert.strictEqual(goalResult.state.goals[0].sport, 'running');
  assert.strictEqual(goalResult.state.goals[0].target, '5 km');

  var workoutResult = TrainerAgent.handleMessage({
    userId: 'u1',
    message: 'Heute bin ich 3 km gelaufen und habe 25 Minuten trainiert'
  }, store);

  assert.strictEqual(workoutResult.actions[0].type, 'log_workout');
  assert.strictEqual(workoutResult.state.workouts.length, 1);
  assert.strictEqual(workoutResult.state.workouts[0].distanceKm, 3);
  assert.strictEqual(workoutResult.state.workouts[0].durationMinutes, 25);

  var progressResult = TrainerAgent.handleMessage({
    userId: 'u1',
    message: 'Wie ist mein Fortschritt?'
  }, store);

  assert.strictEqual(progressResult.actions[0].type, 'get_progress');
  assert(progressResult.reply.indexOf('1 Ziel') !== -1);
  assert(progressResult.reply.indexOf('1 Training') !== -1);

  var webhookResponses = WebhookTrainer.processFacebookUpdate({
    entry: [
      {
        messaging: [
          {
            sender: {
              id: 'fb-user-1'
            },
            message: {
              text: 'Mein Ziel ist 10 km laufen in 12 Wochen'
            }
          }
        ]
      }
    ]
  }, store);

  assert.strictEqual(webhookResponses.length, 1);
  assert.strictEqual(webhookResponses[0].userId, 'fb-user-1');
  assert.strictEqual(webhookResponses[0].actions[0].type, 'set_goal');
}

runTests();
console.log('private trainer agent tests passed');
