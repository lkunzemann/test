var TrainerAgent = require('../agents/private-trainer/agent');

function processMessagingEvent(event, store) {
  if (!event || !event.message || !event.message.text) {
    return null;
  }

  return TrainerAgent.handleMessage({
    userId: event.sender && event.sender.id ? event.sender.id : 'facebook-user',
    message: event.message.text
  }, store);
}

function processFacebookUpdate(update, store) {
  var responses = [];
  var entries = update && update.entry ? update.entry : [];

  for (var entryIndex = 0; entryIndex < entries.length; entryIndex++) {
    var messaging = entries[entryIndex].messaging || [];

    for (var messageIndex = 0; messageIndex < messaging.length; messageIndex++) {
      var response = processMessagingEvent(messaging[messageIndex], store);

      if (response) {
        responses.push(response);
      }
    }
  }

  return responses;
}

module.exports = {
  processFacebookUpdate: processFacebookUpdate
};
