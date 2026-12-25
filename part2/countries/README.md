# Data for countries

Full Stack Open part 2, exercises 2.18 - 2.20.

Search for countries by name. The list of countries is fetched once from `https://studies.cs.helsinki.fi/restcountries/api/all` and filtered in the browser.

- more than 10 matches: asks you to be more specific
- 2 to 10 matches: lists the names, each with a show button
- 1 match (or after pressing show): shows the capital, area, languages, flag and the current weather in the capital

Weather comes from OpenWeatherMap. The API key is read from the `VITE_SOME_KEY` environment variable, so it is not stored in the code. Put it in a `.env` file (which is gitignored):

```
VITE_SOME_KEY=your_key_here
```

or start the dev server with:

```
VITE_SOME_KEY=your_key_here npm run dev
```

## Running

```
npm install
npm run dev
```
