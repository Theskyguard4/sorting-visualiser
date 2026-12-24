// Each sort is a generator. It yields one step at a time so the page can
// play, pause or step through the sort without the algorithms knowing
// anything about drawing.
//
// A step looks like:
//   { type: "compare", indices: [i, j] }
//   { type: "swap", indices: [i, j] }
//   { type: "write", index: i }          (merge and insertion write values)
//   { type: "sorted", index: i }         (this position is final)
//
// The generators change the array they are given.

function* bubbleSort(a) {
  const n = a.length;
  for (let end = n - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      yield { type: "compare", indices: [i, i + 1] };
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swapped = true;
        yield { type: "swap", indices: [i, i + 1] };
      }
    }
    yield { type: "sorted", index: end };
    // Nothing moved, so the rest is already in order.
    if (!swapped) break;
  }
  for (let i = 0; i < n; i++) yield { type: "sorted", index: i };
}

function* insertionSort(a) {
  const n = a.length;
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      yield { type: "compare", indices: [j - 1, j] };
      if (a[j - 1] <= a[j]) break;
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      yield { type: "swap", indices: [j - 1, j] };
      j--;
    }
  }
  for (let i = 0; i < n; i++) yield { type: "sorted", index: i };
}

function* mergeSort(a) {
  yield* mergeSortRange(a, 0, a.length - 1);
  for (let i = 0; i < a.length; i++) yield { type: "sorted", index: i };
}

function* mergeSortRange(a, left, right) {
  if (left >= right) return;
  const mid = Math.floor((left + right) / 2);
  yield* mergeSortRange(a, left, mid);
  yield* mergeSortRange(a, mid + 1, right);
  yield* merge(a, left, mid, right);
}

function* merge(a, left, mid, right) {
  const temp = [];
  let i = left;
  let j = mid + 1;

  while (i <= mid && j <= right) {
    yield { type: "compare", indices: [i, j] };
    if (a[i] <= a[j]) {
      temp.push(a[i++]);
    } else {
      temp.push(a[j++]);
    }
  }
  while (i <= mid) temp.push(a[i++]);
  while (j <= right) temp.push(a[j++]);

  // Copy the merged values back into the main array one at a time.
  for (let k = 0; k < temp.length; k++) {
    a[left + k] = temp[k];
    yield { type: "write", index: left + k };
  }
}

function* quickSort(a) {
  yield* quickSortRange(a, 0, a.length - 1);
  for (let i = 0; i < a.length; i++) yield { type: "sorted", index: i };
}

// Quick sort with Lomuto partitioning, using the last element as the pivot.
function* quickSortRange(a, low, high) {
  if (low > high) return;
  if (low === high) {
    yield { type: "sorted", index: low };
    return;
  }

  const pivot = a[high];
  let i = low;
  for (let j = low; j < high; j++) {
    yield { type: "compare", indices: [j, high] };
    if (a[j] < pivot) {
      if (i !== j) {
        [a[i], a[j]] = [a[j], a[i]];
        yield { type: "swap", indices: [i, j] };
      }
      i++;
    }
  }
  if (i !== high) {
    [a[i], a[high]] = [a[high], a[i]];
    yield { type: "swap", indices: [i, high] };
  }
  yield { type: "sorted", index: i };

  yield* quickSortRange(a, low, i - 1);
  yield* quickSortRange(a, i + 1, high);
}

const sorts = {
  bubble: bubbleSort,
  insertion: insertionSort,
  merge: mergeSort,
  quick: quickSort,
};

// Lets the same file be loaded by the browser and by the Node tests.
if (typeof module !== "undefined") {
  module.exports = { sorts, bubbleSort, insertionSort, mergeSort, quickSort };
}
