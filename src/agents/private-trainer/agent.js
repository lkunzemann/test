var GoalTools = require('./tools/goal-tools');
var TrainerStore = require('../../services/trainer-store');

function normalizePayload(payload) {
  payload = payload || {};

  return {
    userId: payload.userId || payload.senderId || 'anonymous',
    message: payload.message || payload.text || ''
  };
}

function safetyNote() {
  return 'Hinweis: Ich ersetze keine medizinische Beratung. Bei Schmerzen, Verletzungen oder Vorerkrankungen bitte mit Arzt oder Physiotherapeut abklären.';
}

function nextStepForGoal(goal) {
  if (goal.sport === 'running') {
    return 'Starte mit 3 lockeren Einheiten pro Woche: 2 kurze Läufe, 1 längerer Lauf, dazwischen Ruhetage.';
  }

  if (goal.sport === 'strength') {
    return 'Beginne mit 2-3 Ganzkörpereinheiten pro Woche und steigere Gewicht oder Wiederholungen nur schrittweise.';
  }

  if (goal.sport === 'weight-management') {
    return 'Kombiniere regelmäßige Bewegung mit einem realistischen Ernährungsprotokoll und tracke Energie, Schlaf und Hunger.';
  }

  return 'Wir starten mit einem realistischen Wochenrhythmus, messen deinen Fortschritt und passen die Belastung schrittweise an.';
}

function handleGoal(payload, store) {
  var goal = store.addGoal(payload.userId, GoalTools.buildGoal(payload.message));

  return {
    reply: 'Alles klar, ich habe dein Ziel gespeichert: ' + goal.description + '. ' + nextStepForGoal(goal) + ' ' + safetyNote(),
    actions: [
      {
        type: 'set_goal',
        goal: goal
      }
    ],
    state: store.getSnapshot(payload.userId)
  };
}

function handleWorkout(payload, store) {
  var workout = store.addWorkout(payload.userId, GoalTools.buildWorkout(payload.message));
  var summary = 'Training gespeichert';

  if (workout.distanceKm) {
    summary += ': ' + workout.distanceKm + ' km';
  }

  if (workout.durationMinutes) {
    summary += ', ' + workout.durationMinutes + ' Minuten';
  }

  return {
    reply: summary + '. Gute Arbeit. Achte jetzt auf Regeneration und notiere kurz, wie sich die Einheit angefühlt hat.',
    actions: [
      {
        type: 'log_workout',
        workout: workout
      }
    ],
    state: store.getSnapshot(payload.userId)
  };
}

function handleProgress(payload, store) {
  var snapshot = store.getSnapshot(payload.userId);

  return {
    reply: GoalTools.formatSnapshot(snapshot),
    actions: [
      {
        type: 'get_progress'
      }
    ],
    state: snapshot
  };
}

function handleFallback(payload, store) {
  var snapshot = store.getSnapshot(payload.userId);

  return {
    reply: 'Ich bin dein privater Sport-Trainer-Agent. Nenne mir dein konkretes Ziel, deinen aktuellen Stand und wie oft du pro Woche trainieren kannst. Beispiel: "Ich möchte in 8 Wochen 5 km laufen".',
    actions: [
      {
        type: 'ask_goal_details'
      }
    ],
    state: snapshot
  };
}

function handleMessage(input, trainerStore) {
  var payload = normalizePayload(input);
  var store = trainerStore || new TrainerStore();
  var result;

  if (!payload.message) {
    result = handleFallback(payload, store);
  } else if (GoalTools.isWorkoutIntent(payload.message)) {
    result = handleWorkout(payload, store);
  } else if (GoalTools.isProgressIntent(payload.message)) {
    result = handleProgress(payload, store);
  } else if (GoalTools.isGoalIntent(payload.message)) {
    result = handleGoal(payload, store);
  } else {
    result = handleFallback(payload, store);
  }

  result.userId = payload.userId;
  return result;
}

module.exports = {
  handleMessage: handleMessage
};
