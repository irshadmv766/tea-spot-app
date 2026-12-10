export type MeasurableNode = {
  measureInWindow: (
    callback: (x: number, y: number, width: number, height: number) => void
  ) => void;
};

export function asMeasurable(node: unknown): MeasurableNode | null {
  if (
    node &&
    typeof node === "object" &&
    "measureInWindow" in node &&
    typeof (node as MeasurableNode).measureInWindow === "function"
  ) {
    return node as MeasurableNode;
  }
  return null;
}