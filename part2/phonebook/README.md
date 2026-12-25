# Phonebook

Full Stack Open part 2, exercises 2.6 - 2.17.

A small phonebook app. You can add people with a name and number, filter the list by name, change the number of someone who is already in the book, and delete entries. The data is stored on a json-server backend and all requests go through `src/services/persons.js` (axios).

The UI is split into `Filter`, `PersonForm`, `Persons` and `Notification`. Successful adds and updates show a green notification for a few seconds. If a person was already removed on the server (for example deleted from another browser), the failed update or delete shows a red notification instead.

## Running

Start the backend (serves `db.json` on port 3001):

```
npm install
npm run server
```

Then in another terminal start the frontend:

```
npm run dev
```
