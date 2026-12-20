export class MinHeap {
  #items = [];
  #compare;

  constructor(compare = (a, b) => a - b) {
    this.#compare = compare;
  }

  get size() {
    return this.#items.length;
  }

  isEmpty() {
    return this.#items.length === 0;
  }

  push(item) {
    this.#items.push(item);
    this.#bubbleUp(this.#items.length - 1);
  }

  peek() {
    return this.#items.length > 0 ? this.#items[0] : null;
  }

  pop() {
    if (this.#items.length === 0) return null;

    const top = this.#items[0];
    const last = this.#items.pop();

    if (this.#items.length > 0) {
      this.#items[0] = last;
      this.#bubbleDown(0);
    }

    return top;
  }

  #bubbleUp(index) {
    let idx = index;
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      if (this.#compare(this.#items[idx], this.#items[parentIdx]) >= 0) break;

      [this.#items[idx], this.#items[parentIdx]] = [
        this.#items[parentIdx],
        this.#items[idx],
      ];
      idx = parentIdx;
    }
  }

  #bubbleDown(index) {
    let idx = index;
    const length = this.#items.length;

    while (true) {
      const left = idx * 2 + 1;
      const right = idx * 2 + 2;
      let smallest = idx;

      if (
        left < length &&
        this.#compare(this.#items[left], this.#items[smallest]) < 0
      ) {
        smallest = left;
      }

      if (
        right < length &&
        this.#compare(this.#items[right], this.#items[smallest]) < 0
      ) {
        smallest = right;
      }

      if (smallest === idx) break;

      [this.#items[idx], this.#items[smallest]] = [
        this.#items[smallest],
        this.#items[idx],
      ];
      idx = smallest;
    }
  }
}
