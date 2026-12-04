import type { AnimationStep } from '../types/visualizer';

export function generateLinearSearchSteps(
  initialArray: number[],
  target: number
): AnimationStep[] {
  const arr = [...initialArray];
  const steps: AnimationStep[] = [];
  const checked: number[] = [];
  let comparisons = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    description: `Starting Linear Search for target: ${target}`,
    activeLine: 0,
    comparisons,
    swaps: 0,
  });

  for (let i = 0; i < arr.length; i++) {
    comparisons++;
    steps.push({
      array: [...arr],
      comparing: [i],
      swapping: [],
      sorted: [],
      eliminated: [...checked],
      description: `Checking index ${i}: value is ${arr[i]} (Target: ${target})`,
      activeLine: 1,
      comparisons,
      swaps: 0,
    });

    if (arr[i] === target) {
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [i],
        eliminated: [...checked],
        description: `Match found! Target ${target} located at index ${i}.`,
        activeLine: 2,
        comparisons,
        swaps: 0,
      });
      return steps;
    }

    checked.push(i);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      eliminated: [...checked],
      description: `${arr[i]} != ${target}, moving to next index.`,
      activeLine: 3,
      comparisons,
      swaps: 0,
    });
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: [...checked],
    description: `Target ${target} was not found in the dataset.`,
    activeLine: 4,
    comparisons,
    swaps: 0,
  });

  return steps;
}

export function generateBinarySearchSteps(
  initialArray: number[],
  target: number
): AnimationStep[] {
  const arr = [...initialArray].sort((a, b) => a - b);
  const steps: AnimationStep[] = [];
  let left = 0;
  let right = arr.length - 1;
  let comparisons = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [left, right],
    sorted: [],
    description: `Dataset sorted in ascending order. Searching for target: ${target}`,
    activeLine: 0,
    comparisons,
    swaps: 0,
  });

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const eliminated = arr
      .map((_, idx) => idx)
      .filter((idx) => idx < left || idx > right);

    comparisons++;
    steps.push({
      array: [...arr],
      comparing: [mid],
      swapping: [left, right],
      sorted: [],
      eliminated,
      description: `Bounds [${left}..${right}] -> Checking middle index ${mid} (value: ${arr[mid]})`,
      activeLine: 3,
      comparisons,
      swaps: 0,
    });

    if (arr[mid] === target) {
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [mid],
        eliminated,
        description: `Target ${target} found at index ${mid}!`,
        activeLine: 3,
        comparisons,
        swaps: 0,
      });
      return steps;
    }

    if (arr[mid] < target) {
      left = mid + 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: left <= right ? [left, right] : [],
        sorted: [],
        eliminated: arr
          .map((_, idx) => idx)
          .filter((idx) => idx < left || idx > right),
        description: `${arr[mid]} < ${target}: eliminating left half, moving left bound to ${left}`,
        activeLine: 4,
        comparisons,
        swaps: 0,
      });
    } else {
      right = mid - 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: left <= right ? [left, right] : [],
        sorted: [],
        eliminated: arr
          .map((_, idx) => idx)
          .filter((idx) => idx < left || idx > right),
        description: `${arr[mid]} > ${target}: eliminating right half, moving right bound to ${right}`,
        activeLine: 5,
        comparisons,
        swaps: 0,
      });
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: arr.map((_, idx) => idx),
    description: `Search bounds crossed. Target ${target} does not exist in the dataset.`,
    activeLine: -1,
    comparisons,
    swaps: 0,
  });

  return steps;
}
export function generateJumpSearchSteps(
  initialArray: number[],
  target: number
): AnimationStep[] {
  const arr = [...initialArray].sort((a, b) => a - b);
  const steps: AnimationStep[] = [];
  const n = arr.length;
  const stepSize = Math.floor(Math.sqrt(n));
  let prev = 0;
  let step = stepSize;
  let comparisons = 0;
  const eliminated = new Set<number>();

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [0, Math.min(step, n) - 1],
    sorted: [],
    description: `Sorted array for Jump Search. Block jump size = √${n} = ${stepSize}. Target: ${target}`,
    activeLine: 0,
    comparisons,
    swaps: 0,
    bucketInfo: `Jump Step: ${stepSize}`,
  });

  while (arr[Math.min(step, n) - 1] < target) {
    const checkIdx = Math.min(step, n) - 1;
    comparisons++;
    for (let k = prev; k <= checkIdx; k++) eliminated.add(k);

    steps.push({
      array: [...arr],
      comparing: [checkIdx],
      swapping: [prev, checkIdx],
      sorted: [],
      eliminated: Array.from(eliminated),
      description: `Block end arr[${checkIdx}] = ${arr[checkIdx]} < ${target}. Jumping forward by ${stepSize}.`,
      activeLine: 2,
      comparisons,
      swaps: 0,
      bucketInfo: `Jump Step: ${stepSize}`,
    });

    prev = step;
    step += stepSize;
    if (prev >= n) {
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [],
        eliminated: arr.map((_, idx) => idx),
        description: `Jumped past end of array. Target ${target} not found.`,
        activeLine: -1,
        comparisons,
        swaps: 0,
      });
      return steps;
    }
  }

  const blockEnd = Math.min(step, n) - 1;
  for (let k = blockEnd + 1; k < n; k++) eliminated.add(k);

  steps.push({
    array: [...arr],
    comparing: [blockEnd],
    swapping: [prev, blockEnd],
    sorted: [],
    eliminated: Array.from(eliminated),
    description: `Target may lie in block [${prev}..${blockEnd}]. Switching to linear scan.`,
    activeLine: 3,
    comparisons,
    swaps: 0,
    bucketInfo: `Scanning Block [${prev}..${blockEnd}]`,
  });

  for (let i = prev; i <= blockEnd; i++) {
    comparisons++;
    steps.push({
      array: [...arr],
      comparing: [i],
      swapping: [prev, blockEnd],
      sorted: [],
      eliminated: Array.from(eliminated),
      description: `Linear scan inside block: checking index ${i} (${arr[i]})`,
      activeLine: 4,
      comparisons,
      swaps: 0,
    });

    if (arr[i] === target) {
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [i],
        eliminated: Array.from(eliminated),
        description: `Target ${target} found at index ${i}!`,
        activeLine: 4,
        comparisons,
        swaps: 0,
      });
      return steps;
    }
    eliminated.add(i);
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: arr.map((_, idx) => idx),
    description: `Target ${target} not found in block [${prev}..${blockEnd}].`,
    activeLine: -1,
    comparisons,
    swaps: 0,
  });

  return steps;
}

export function generateInterpolationSearchSteps(
  initialArray: number[],
  target: number
): AnimationStep[] {
  const arr = [...initialArray].sort((a, b) => a - b);
  const steps: AnimationStep[] = [];
  let low = 0;
  let high = arr.length - 1;
  let comparisons = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [low, high],
    sorted: [],
    description: `Sorted array for Interpolation Search. Estimates target position proportionally. Target: ${target}`,
    activeLine: 0,
    comparisons,
    swaps: 0,
  });

  while (low <= high && target >= arr[low] && target <= arr[high]) {
    const eliminated = arr
      .map((_, idx) => idx)
      .filter((idx) => idx < low || idx > high);

    if (low === high) {
      comparisons++;
      if (arr[low] === target) {
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [],
          sorted: [low],
          eliminated,
          description: `Target ${target} found at index ${low}!`,
          activeLine: 3,
          comparisons,
          swaps: 0,
        });
        return steps;
      }
      break;
    }

    const pos =
      low +
      Math.floor(
        ((target - arr[low]) * (high - low)) / (arr[high] - arr[low])
      );

    comparisons++;
    steps.push({
      array: [...arr],
      comparing: [pos],
      swapping: [low, high],
      sorted: [],
      eliminated,
      description: `Interpolated probe index ${pos} (value: ${arr[pos]}) within [${low}..${high}]`,
      activeLine: 2,
      comparisons,
      swaps: 0,
      bucketInfo: `Probe Index: ${pos}`,
    });

    if (arr[pos] === target) {
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [pos],
        eliminated,
        description: `Target ${target} found at probed index ${pos}!`,
        activeLine: 3,
        comparisons,
        swaps: 0,
      });
      return steps;
    }

    if (arr[pos] < target) {
      low = pos + 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: low <= high ? [low, high] : [],
        sorted: [],
        eliminated: arr
          .map((_, idx) => idx)
          .filter((idx) => idx < low || idx > high),
        description: `${arr[pos]} < ${target}: narrowing lower bound to ${low}`,
        activeLine: 4,
        comparisons,
        swaps: 0,
      });
    } else {
      high = pos - 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: low <= high ? [low, high] : [],
        sorted: [],
        eliminated: arr
          .map((_, idx) => idx)
          .filter((idx) => idx < low || idx > high),
        description: `${arr[pos]} > ${target}: narrowing upper bound to ${high}`,
        activeLine: 4,
        comparisons,
        swaps: 0,
      });
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: arr.map((_, idx) => idx),
    description: `Target ${target} is outside remaining bounds and not in the array.`,
    activeLine: -1,
    comparisons,
    swaps: 0,
  });

  return steps;
}