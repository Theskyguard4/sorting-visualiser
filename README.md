# Sorting visualiser

A small page that shows bubble sort, insertion sort, merge sort and quick sort working through a bar chart. I made it to see the difference between the algorithms rather than just reading about the number of comparisons each one makes.

It is plain HTML, CSS and JavaScript with no libraries and no build step.

## Running it

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

and go to http://localhost:8000.

## Controls

- **Algorithm** picks the sort. Changing it resets the current array.
- **Size** changes the number of bars, from 10 to 80, and makes a new random array.
- **Speed** sets how long the animation waits between steps.
- **Shuffle** makes a new random array.
- **Start** plays the sort, and turns into **Pause** while it is running.
- **Step** does one comparison, swap or write at a time.
- **Reset** puts the current array back to how it was before sorting.

Comparisons and swaps are counted underneath the controls. Merge sort writes values back from a temporary array instead of swapping, so each write is counted as a swap.

## How it works

Each sort in `sorts.js` is a generator function. It changes the array it is given and yields a small object for every step, such as `{ type: "compare", indices: [2, 3] }`. `script.js` pulls steps from the generator on a timer or one at a time when Step is pressed, and colours the bars to match. Keeping the algorithms as generators means pause, step and reset all work the same way for every sort.

Quick sort uses Lomuto partitioning with the last element as the pivot.

## Tests

The sorts can be checked with Node, without a browser:

```
node tests/test_sorts.js
```

The test runs each algorithm on random arrays of different sizes, plus sorted, reversed, duplicate and single-value arrays, and checks the result is in order and every position ends up marked as sorted.
