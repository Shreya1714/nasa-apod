# NASA Picture of the Day

A web page that shows NASA's Astronomy Picture of the Day (APOD).

- Shows today's picture when the page loads.
- Pick a date in the form to see that day's picture.
- Searched dates are saved in local storage and listed under **Search History**; click one to load it again.

Built with plain HTML, CSS and JavaScript using the [NASA APOD API](https://api.nasa.gov/).

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 5173
```

## API key

`script.js` uses `DEMO_KEY`, which is rate-limited. Get a free key at https://api.nasa.gov/ and set it in `API_KEY` at the top of `script.js`.
