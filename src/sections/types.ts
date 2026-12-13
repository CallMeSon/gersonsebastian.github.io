/** Contract every section module implements. */
export interface Section {
  /** Static HTML for the section (rendered before fonts/motion). Must be valid without JS-enhancement. */
  render(): string;
  /** Wire up motion and interaction after the DOM exists. `root` is document.body. */
  enhance?(root: HTMLElement): void;
}
