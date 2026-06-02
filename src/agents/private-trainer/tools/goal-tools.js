function lower(message) {
  return (message || '').toLowerCase();
}

function includesAny(message, words) {
  var text = lower(message);

  for (var index = 0; index < words.length; index++) {
    if (text.indexOf(words[index]) !== -1) {
      return true;
    }
  }

  return false;
}

function detectSport(message) {
  var text = lower(message);

  if (text.indexOf('lauf') !== -1 || text.indexOf('run') !== -1 || text.indexOf('jog') !== -1) {
    return 'running';
  }

  if (text.indexOf('rad') !== -1 || text.indexOf('bike') !== -1 || text.indexOf('cycling') !== -1) {
    return 'cycling';
  }

  if (text.indexOf('schwimm') !== -1 || text.indexOf('swim') !== -1) {
    return 'swimming';
  }

  if (text.indexOf('kraft') !== -1 || text.indexOf('muskel') !== -1 || text.indexOf('strength') !== -1) {
    return 'strength';
  }

  if (text.indexOf('gewicht') !== -1 || text.indexOf('abnehmen') !== -1 || text.indexOf('weight') !== -1) {
    return 'weight-management';
  }

  return 'fitness';
}

function extractDeadline(message) {
  var text = lower(message);
  var weeks = text.match(/(\d+)\s*(woche|wochen|week|weeks)/);
  var months = text.match(/(\d+)\s*(monat|monate|month|months)/);

  if (weeks) {
    return weeks[1] + ' weeks';
  }

  if (months) {
    return months[1] + ' months';
  }

  return null;
}

function extractDistanceKm(message) {
  var text = lower(message).replace(',', '.');
  var km = text.match(/(\d+(\.\d+)?)\s*(km|kilometer|k)/);

  if (km) {
    return parseFloat(km[1]);
  }

  return null;
}

function extractDurationMinutes(message) {
  var text = lower(message);
  var minutes = text.match(/(\d+)\s*(min|minute|minuten)/);
  var hours = text.match(/(\d+)\s*(h|std|stunde|stunden|hour|hours)/);

  if (minutes) {
    return parseInt(minutes[1], 10);
  }

  if (hours) {
    return parseInt(hours[1], 10) * 60;
  }

  return null;
}

function isGoalIntent(message) {
  return includesAny(message, ['ziel', 'goal', 'möchte', 'moechte', 'will ', 'ich will', 'erreichen', 'trainieren für']);
}

function isWorkoutIntent(message) {
  return includesAny(message, ['trainiert', 'training', 'workout', 'gelaufen', 'gefahren', 'geschwommen', 'absolviert', 'logged']);
}

function isProgressIntent(message) {
  return includesAny(message, ['fortschritt', 'progress', 'stand', 'wie läuft', 'wie laeuft', 'status']);
}

function buildGoal(message) {
  var distance = extractDistanceKm(message);
  var sport = detectSport(message);
  var description = message;

  return {
    sport: sport,
    target: distance ? distance + ' km' : description,
    deadline: extractDeadline(message),
    description: description
  };
}

function buildWorkout(message) {
  return {
    sport: detectSport(message),
    distanceKm: extractDistanceKm(message),
    durationMinutes: extractDurationMinutes(message),
    notes: message
  };
}

function latestGoal(snapshot) {
  if (!snapshot.goals.length) {
    return null;
  }

  return snapshot.goals[snapshot.goals.length - 1];
}

function formatSnapshot(snapshot) {
  var activeGoals = snapshot.goals.length;
  var workouts = snapshot.workouts.length;
  var goal = latestGoal(snapshot);

  if (!goal) {
    return 'Du hast noch kein Ziel gespeichert. Schreib mir zum Beispiel: "Ich möchte in 8 Wochen 5 km laufen".';
  }

  return 'Aktueller Stand: ' + activeGoals + ' Ziel(e), ' + workouts + ' Trainingseinheit(en). Fokus: ' + goal.target + ' (' + goal.sport + ').';
}

module.exports = {
  buildGoal: buildGoal,
  buildWorkout: buildWorkout,
  formatSnapshot: formatSnapshot,
  isGoalIntent: isGoalIntent,
  isProgressIntent: isProgressIntent,
  isWorkoutIntent: isWorkoutIntent
};
