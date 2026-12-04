import type { AnimationStep } from '../types/visualizer';

export function generateBubbleSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const sorted: number[] = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: 'Initial array ready for Bubble Sort.',
    activeLine: 0,
    comparisons,
    swaps,
  });

  for (let i = 0; i < n - 1; i++) {
    let swappedInPass = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: [],
        sorted: [...sorted],
        description: `Comparing index ${j} (${arr[j]}) and index ${j + 1} (${arr[j + 1]})`,
        activeLine: 2,
        comparisons,
        swaps,
      });

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swappedInPass = true;
        swaps++;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j, j + 1],
          sorted: [...sorted],
          description: `Swapped ${arr[j + 1]} and ${arr[j]}`,
          activeLine: 3,
          comparisons,
          swaps,
        });
      }
    }
    sorted.push(n - 1 - i);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [...sorted],
      description: `Index ${n - 1 - i} is now in its final sorted position.`,
      activeLine: 4,
      comparisons,
      swaps,
    });
    if (!swappedInPass) break;
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Bubble Sort complete! Array is fully sorted.',
    activeLine: -1,
    comparisons,
    swaps,
  });

  return steps;
}

export function generateSelectionSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const sorted: number[] = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: 'Initial array ready for Selection Sort.',
    activeLine: 0,
    comparisons,
    swaps,
  });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [minIdx, j],
        swapping: [],
        sorted: [...sorted],
        description: `Current minimum is ${arr[minIdx]} at index ${minIdx}. Checking index ${j} (${arr[j]})`,
        activeLine: 3,
        comparisons,
        swaps,
      });

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        steps.push({
          array: [...arr],
          comparing: [minIdx],
          swapping: [],
          sorted: [...sorted],
          description: `New minimum found: ${arr[minIdx]} at index ${minIdx}`,
          activeLine: 3,
          comparisons,
          swaps,
        });
      }
    }

    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [i, minIdx],
        sorted: [...sorted],
        description: `Swapped minimum ${arr[i]} into sorted position ${i}`,
        activeLine: 4,
        comparisons,
        swaps,
      });
    }

    sorted.push(i);
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Selection Sort complete! Array is fully sorted.',
    activeLine: -1,
    comparisons,
    swaps,
  });

  return steps;
}

export function generateInsertionSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [0],
    description: 'Index 0 is trivially sorted. Starting Insertion Sort from index 1.',
    activeLine: 0,
    comparisons,
    swaps,
  });

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;

    steps.push({
      array: [...arr],
      comparing: [i],
      swapping: [],
      sorted: Array.from({ length: i }, (_, idx) => idx),
      description: `Selected key ${key} at index ${i} to insert into sorted left portion.`,
      activeLine: 1,
      comparisons,
      swaps,
    });

    while (j >= 0) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: [],
        sorted: Array.from({ length: i }, (_, idx) => idx),
        description: `Comparing ${arr[j]} with key ${key}`,
        activeLine: 2,
        comparisons,
        swaps,
      });

      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        swaps++;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j, j + 1],
          sorted: Array.from({ length: i }, (_, idx) => idx),
          description: `${arr[j]} > ${key}, shifting ${arr[j]} right to index ${j + 1}`,
          activeLine: 3,
          comparisons,
          swaps,
        });
        j--;
      } else {
        break;
      }
    }

    arr[j + 1] = key;
    swaps++;
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [j + 1],
      sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
      description: `Inserted key ${key} at index ${j + 1}`,
      activeLine: 4,
      comparisons,
      swaps,
    });
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Insertion Sort complete! Array is fully sorted.',
    activeLine: -1,
    comparisons,
    swaps,
  });

  return steps;
}

export function generateMergeSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: 'Initial array ready for Merge Sort.',
    activeLine: 0,
    comparisons,
    swaps,
  });

  function merge(left: number, mid: number, right: number) {
    const leftPart = arr.slice(left, mid + 1);
    const rightPart = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;

    while (i < leftPart.length && j < rightPart.length) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [left + i, mid + 1 + j],
        swapping: [],
        sorted: [],
        description: `Comparing ${leftPart[i]} and ${rightPart[j]} while merging [${left}..${right}]`,
        activeLine: 3,
        comparisons,
        swaps,
      });

      if (leftPart[i] <= rightPart[j]) {
        arr[k] = leftPart[i];
        i++;
      } else {
        arr[k] = rightPart[j];
        j++;
      }
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: [],
        description: `Wrote ${arr[k]} into merged position ${k}`,
        activeLine: 4,
        comparisons,
        swaps,
      });
      k++;
    }

    while (i < leftPart.length) {
      arr[k] = leftPart[i];
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: [],
        description: `Placed remaining left element ${arr[k]} at index ${k}`,
        activeLine: 4,
        comparisons,
        swaps,
      });
      i++;
      k++;
    }

    while (j < rightPart.length) {
      arr[k] = rightPart[j];
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: [],
        description: `Placed remaining right element ${arr[k]} at index ${k}`,
        activeLine: 4,
        comparisons,
        swaps,
      });
      j++;
      k++;
    }
  }

  function mergeSortHelper(left: number, right: number) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    mergeSortHelper(left, mid);
    mergeSortHelper(mid + 1, right);
    merge(left, mid, right);
  }

  mergeSortHelper(0, n - 1);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Merge Sort complete! Array is fully sorted.',
    activeLine: -1,
    comparisons,
    swaps,
  });

  return steps;
}

export function generateQuickSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const sortedSet = new Set<number>();
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: 'Initial array ready for Quick Sort.',
    activeLine: 0,
    comparisons,
    swaps,
  });

  function partition(low: number, high: number): number {
    const pivot = arr[high];
    let i = low - 1;

    steps.push({
      array: [...arr],
      comparing: [high],
      swapping: [],
      sorted: Array.from(sortedSet),
      description: `Partitioning [${low}..${high}] using pivot ${pivot} at index ${high}`,
      activeLine: 0,
      comparisons,
      swaps,
    });

    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, high],
        swapping: [],
        sorted: Array.from(sortedSet),
        description: `Comparing ${arr[j]} (index ${j}) against pivot ${pivot}`,
        activeLine: 2,
        comparisons,
        swaps,
      });

      if (arr[j] < pivot) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          steps.push({
            array: [...arr],
            comparing: [high],
            swapping: [i, j],
            sorted: Array.from(sortedSet),
            description: `${arr[i]} < ${pivot}: swapped index ${i} and index ${j}`,
            activeLine: 3,
            comparisons,
            swaps,
          });
        }
      }
    }

    if (i + 1 !== high) {
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [i + 1, high],
        sorted: Array.from(sortedSet),
        description: `Moved pivot ${pivot} to its final sorted index ${i + 1}`,
        activeLine: 4,
        comparisons,
        swaps,
      });
    }

    sortedSet.add(i + 1);
    return i + 1;
  }

  function quickSortHelper(low: number, high: number) {
    if (low < high) {
      const pi = partition(low, high);
      quickSortHelper(low, pi - 1);
      quickSortHelper(pi + 1, high);
    } else if (low === high) {
      sortedSet.add(low);
    }
  }

  quickSortHelper(0, n - 1);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Quick Sort complete! Array is fully sorted.',
    activeLine: -1,
    comparisons,
    swaps,
  });

  return steps;
}

export function generateHeapSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const sorted: number[] = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: 'Building a Max-Heap from the array.',
    activeLine: 0,
    comparisons,
    swaps,
    bucketInfo: 'Phase 1: Build Max-Heap',
  });

  function siftDown(size: number, root: number, phaseLabel: string) {
    let largest = root;
    const left = 2 * root + 1;
    const right = 2 * root + 2;

    if (left < size) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [largest, left],
        swapping: [],
        sorted: [...sorted],
        description: `Heapify: comparing root ${arr[largest]} (idx ${largest}) with left child ${arr[left]} (idx ${left})`,
        activeLine: 3,
        comparisons,
        swaps,
        bucketInfo: phaseLabel,
      });
      if (arr[left] > arr[largest]) largest = left;
    }

    if (right < size) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [largest, right],
        swapping: [],
        sorted: [...sorted],
        description: `Heapify: comparing ${arr[largest]} (idx ${largest}) with right child ${arr[right]} (idx ${right})`,
        activeLine: 3,
        comparisons,
        swaps,
        bucketInfo: phaseLabel,
      });
      if (arr[right] > arr[largest]) largest = right;
    }

    if (largest !== root) {
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [root, largest],
        sorted: [...sorted],
        description: `Swapped ${arr[root]} and ${arr[largest]} to maintain Max-Heap property.`,
        activeLine: 3,
        comparisons,
        swaps,
        bucketInfo: phaseLabel,
      });
      siftDown(size, largest, phaseLabel);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(n, i, 'Phase 1: Build Max-Heap');
  }

  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    sorted.push(end);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [0, end],
      sorted: [...sorted],
      description: `Extracted max element ${arr[end]} to sorted index ${end}.`,
      activeLine: 2,
      comparisons,
      swaps,
      bucketInfo: 'Phase 2: Extract Max & Sift Down',
    });

    siftDown(end, 0, 'Phase 2: Extract Max & Sift Down');
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Heap Sort complete! Array is fully sorted.',
    activeLine: -1,
    comparisons,
    swaps,
  });

  return steps;
}

export function generateRadixSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const n = arr.length;
  let writes = 0;

  const maxVal = Math.max(...arr, 0);
  let exp = 1;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: `Starting LSD Radix Sort (Max value: ${maxVal}). Non-comparison digit distribution.`,
    activeLine: 0,
    comparisons: 0,
    swaps: writes,
    bucketInfo: 'Digit Place: 1s',
  });

  while (Math.floor(maxVal / exp) > 0) {
    const placeName = exp === 1 ? '1s' : exp === 10 ? '10s' : `${exp}s`;
    const buckets: number[][] = Array.from({ length: 10 }, () => []);

    for (let i = 0; i < n; i++) {
      const digit = Math.floor(arr[i] / exp) % 10;
      buckets[digit].push(arr[i]);
      steps.push({
        array: [...arr],
        comparing: [i],
        swapping: [],
        sorted: [],
        description: `Digit (${placeName}) of ${arr[i]} is ${digit} -> placed into Bucket [${digit}]`,
        activeLine: 2,
        comparisons: 0,
        swaps: writes,
        bucketInfo: `Pass: ${placeName} place • Bucket [${digit}]`,
      });
    }

    let idx = 0;
    for (let d = 0; d < 10; d++) {
      for (const val of buckets[d]) {
        arr[idx] = val;
        writes++;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [idx],
          sorted: [],
          description: `Collected ${val} from Bucket [${d}] back into index ${idx}`,
          activeLine: 3,
          comparisons: 0,
          swaps: writes,
          bucketInfo: `Collecting Bucket [${d}] (${placeName} place)`,
        });
        idx++;
      }
    }

    exp *= 10;
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Radix Sort complete! All digit passes finished.',
    activeLine: -1,
    comparisons: 0,
    swaps: writes,
  });

  return steps;
}

export function generateBucketSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const n = arr.length;
  let comparisons = 0;
  let writes = 0;

  const minVal = Math.min(...arr);
  const maxVal = Math.max(...arr);
  const bucketCount = Math.max(Math.min(Math.floor(Math.sqrt(n)), 8), 3);
  const range = (maxVal - minVal + 1) / bucketCount;
  const buckets: number[][] = Array.from({ length: bucketCount }, () => []);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: `Created ${bucketCount} range buckets across [${minVal}..${maxVal}].`,
    activeLine: 0,
    comparisons,
    swaps: writes,
    bucketInfo: `${bucketCount} Range Buckets`,
  });

  for (let i = 0; i < n; i++) {
    const bIdx = Math.min(Math.floor((arr[i] - minVal) / range), bucketCount - 1);
    buckets[bIdx].push(arr[i]);
    steps.push({
      array: [...arr],
      comparing: [i],
      swapping: [],
      sorted: [],
      description: `Placed ${arr[i]} into Bucket ${bIdx + 1} of ${bucketCount}`,
      activeLine: 1,
      comparisons,
      swaps: writes,
      bucketInfo: `Scattering into Bucket ${bIdx + 1}/${bucketCount}`,
    });
  }

  let writeIdx = 0;
  const sortedIndices: number[] = [];

  for (let b = 0; b < bucketCount; b++) {
    const bucket = buckets[b];
    for (let i = 1; i < bucket.length; i++) {
      const key = bucket[i];
      let j = i - 1;
      while (j >= 0) {
        comparisons++;
        if (bucket[j] > key) {
          bucket[j + 1] = bucket[j];
          j--;
        } else {
          break;
        }
      }
      bucket[j + 1] = key;
    }

    for (const val of bucket) {
      arr[writeIdx] = val;
      writes++;
      sortedIndices.push(writeIdx);
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [writeIdx],
        sorted: [...sortedIndices],
        description: `Sorted Bucket ${b + 1} and wrote ${val} to index ${writeIdx}`,
        activeLine: 3,
        comparisons,
        swaps: writes,
        bucketInfo: `Gathering Sorted Bucket ${b + 1}/${bucketCount}`,
      });
      writeIdx++;
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Bucket Sort complete! Array is fully sorted.',
    activeLine: -1,
    comparisons,
    swaps: writes,
  });

  return steps;
}
export function generateShellSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: `Starting Shell Sort with initial gap = ${Math.floor(n / 2)}.`,
    activeLine: 0,
    comparisons,
    swaps,
    bucketInfo: `Gap: ${Math.floor(n / 2)}`,
  });

  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < n; i++) {
      const temp = arr[i];
      let j = i;

      steps.push({
        array: [...arr],
        comparing: [i, j - gap],
        swapping: [],
        sorted: [],
        description: `Gap ${gap}: comparing index ${j - gap} (${arr[j - gap]}) and index ${i} (${temp})`,
        activeLine: 3,
        comparisons,
        swaps,
        bucketInfo: `Gap: ${gap}`,
      });

      while (j >= gap) {
        comparisons++;
        if (arr[j - gap] > temp) {
          arr[j] = arr[j - gap];
          swaps++;
          steps.push({
            array: [...arr],
            comparing: [],
            swapping: [j, j - gap],
            sorted: [],
            description: `Gap ${gap}: shifted ${arr[j]} from index ${j - gap} to ${j}`,
            activeLine: 4,
            comparisons,
            swaps,
            bucketInfo: `Gap: ${gap}`,
          });
          j -= gap;
        } else {
          break;
        }
      }

      if (j !== i) {
        arr[j] = temp;
        swaps++;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j],
          sorted: [],
          description: `Placed ${temp} at index ${j}`,
          activeLine: 5,
          comparisons,
          swaps,
          bucketInfo: `Gap: ${gap}`,
        });
      }
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Shell Sort complete! Array is fully sorted.',
    activeLine: -1,
    comparisons,
    swaps,
  });

  return steps;
}

export function generateCountingSortSteps(initialArray: number[]): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const n = arr.length;
  let writes = 0;

  const minVal = Math.min(...arr);
  const maxVal = Math.max(...arr);
  const range = maxVal - minVal + 1;
  const counts = new Array(range).fill(0);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: `Initialized frequency array for range [${minVal}..${maxVal}] (${range} buckets).`,
    activeLine: 0,
    comparisons: 0,
    swaps: writes,
    bucketInfo: 'Phase 1: Counting Frequencies',
  });

  for (let i = 0; i < n; i++) {
    counts[arr[i] - minVal]++;
    steps.push({
      array: [...arr],
      comparing: [i],
      swapping: [],
      sorted: [],
      description: `Counted value ${arr[i]} (frequency is now ${counts[arr[i] - minVal]}).`,
      activeLine: 1,
      comparisons: 0,
      swaps: writes,
      bucketInfo: `Count[${arr[i]}] = ${counts[arr[i] - minVal]}`,
    });
  }

  let writeIdx = 0;
  const sortedIndices: number[] = [];

  for (let val = minVal; val <= maxVal; val++) {
    let freq = counts[val - minVal];
    while (freq > 0) {
      arr[writeIdx] = val;
      writes++;
      sortedIndices.push(writeIdx);
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [writeIdx],
        sorted: [...sortedIndices],
        description: `Reconstructed sorted value ${val} at index ${writeIdx}`,
        activeLine: 3,
        comparisons: 0,
        swaps: writes,
        bucketInfo: 'Phase 2: Reconstructing Array',
      });
      writeIdx++;
      freq--;
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    description: 'Counting Sort complete! Non-comparison reconstruction finished.',
    activeLine: -1,
    comparisons: 0,
    swaps: writes,
  });

  return steps;
}