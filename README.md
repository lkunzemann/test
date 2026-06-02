# Graph API Webhooks Samples

These are sample clients for Facebook's [Webhooks](https://developers.facebook.com/docs/graph-api/webhooks/) product and Instagram's [Subscriptions API](https://www.instagram.com/developer/subscriptions/).

1. [Heroku](heroku) - A sample client that receives Webhook events.
1. [Hubot](hubot) - A script that messages a chat room when a Facebook Page post is published using Webhooks.

## Private trainer agent

This fork also includes a small private trainer agent that can store sports goals, log workouts, and summarize progress. It is intentionally dependency-free and uses the existing Express app.

### Start the app

```sh
npm start
```

The server listens on `PORT` or `5000`.

### Chat with the trainer

```sh
curl -X POST http://localhost:5000/api/trainer/chat \
  -H "Content-Type: application/json" \
  -d '{"userId":"u1","message":"Ich möchte in 8 Wochen 5 km laufen"}'
```

Example follow-ups:

```sh
curl -X POST http://localhost:5000/api/trainer/chat \
  -H "Content-Type: application/json" \
  -d '{"userId":"u1","message":"Heute bin ich 3 km gelaufen und habe 25 Minuten trainiert"}'

curl -X POST http://localhost:5000/api/trainer/chat \
  -H "Content-Type: application/json" \
  -d '{"userId":"u1","message":"Wie ist mein Fortschritt?"}'
```

You can inspect stored state for a user:

```sh
curl http://localhost:5000/api/trainer/users/u1
```

Trainer state is stored in `data/trainer-store.json` by default. Set `TRAINER_STORE_PATH` to use a different file.

Facebook Messenger-style webhook events that include `entry[].messaging[].message.text` are also passed to the trainer agent after signature validation. The sample stores the agent response locally; it does not send outbound Graph API messages.

### Test

```sh
npm test
```
