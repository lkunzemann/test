var fs = require('fs');
var path = require('path');

function TrainerStore(filePath) {
  this.filePath = filePath || process.env.TRAINER_STORE_PATH || path.join(__dirname, '../../data/trainer-store.json');
  this.state = this.load();
}

TrainerStore.prototype.defaultState = function() {
  return {
    nextGoalId: 1,
    nextWorkoutId: 1,
    users: {}
  };
};

TrainerStore.prototype.load = function() {
  if (!fs.existsSync(this.filePath)) {
    return this.defaultState();
  }

  try {
    var content = fs.readFileSync(this.filePath, 'utf8');
    var parsed = JSON.parse(content);
    parsed.nextGoalId = parsed.nextGoalId || 1;
    parsed.nextWorkoutId = parsed.nextWorkoutId || 1;
    parsed.users = parsed.users || {};
    return parsed;
  } catch (error) {
    console.log('Could not read trainer store, starting with empty state:', error.message);
    return this.defaultState();
  }
};

TrainerStore.prototype.ensureDirectory = function() {
  var directory = path.dirname(this.filePath);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory);
  }
};

TrainerStore.prototype.save = function() {
  this.ensureDirectory();
  fs.writeFileSync(this.filePath, JSON.stringify(this.state, null, 2));
};

TrainerStore.prototype.getUser = function(userId) {
  var normalizedUserId = userId || 'anonymous';

  if (!this.state.users[normalizedUserId]) {
    this.state.users[normalizedUserId] = {
      goals: [],
      workouts: []
    };
  }

  return this.state.users[normalizedUserId];
};

TrainerStore.prototype.addGoal = function(userId, goal) {
  var user = this.getUser(userId);
  var storedGoal = {
    id: 'goal_' + this.state.nextGoalId++,
    sport: goal.sport || 'fitness',
    target: goal.target || goal.description,
    deadline: goal.deadline || null,
    description: goal.description,
    status: 'active',
    createdAt: new Date().toISOString()
  };

  user.goals.push(storedGoal);
  this.save();

  return storedGoal;
};

TrainerStore.prototype.addWorkout = function(userId, workout) {
  var user = this.getUser(userId);
  var storedWorkout = {
    id: 'workout_' + this.state.nextWorkoutId++,
    sport: workout.sport || 'training',
    durationMinutes: workout.durationMinutes || null,
    distanceKm: workout.distanceKm || null,
    notes: workout.notes || '',
    loggedAt: new Date().toISOString()
  };

  user.workouts.push(storedWorkout);
  this.save();

  return storedWorkout;
};

TrainerStore.prototype.getSnapshot = function(userId) {
  var user = this.getUser(userId);

  return {
    userId: userId || 'anonymous',
    goals: user.goals.slice(0),
    workouts: user.workouts.slice(0)
  };
};

module.exports = TrainerStore;
