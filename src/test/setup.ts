import "@testing-library/jest-dom/vitest";

// jsdom は要素スクロールを未実装のためスタブする(WheelColumn用)
if (typeof Element !== "undefined") {
  Element.prototype.scrollTo ??= function () {};
}

// jsdom は <dialog> の showModal/close を未実装のためスタブする
if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}
