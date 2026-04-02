"use client";

interface ShareControlsProps {
  printPath: string;
}

export function ShareControls({ printPath }: ShareControlsProps): React.JSX.Element {
  async function copyUrl(): Promise<void> {
    try {
      await navigator.clipboard.writeText(window.location.href);
      window.alert("Link copied to clipboard.");
    } catch {
      window.alert("Could not copy link. Copy it from the address bar.");
    }
  }

  function printCurrentPage(): void {
    window.print();
  }

  return (
    <div className="control-row screen-only">
      <button type="button" onClick={copyUrl} className="ghost-button">
        Copy Share Link
      </button>
      <button type="button" onClick={printCurrentPage}>
        Export as PDF / Print
      </button>
      <a href={printPath} target="_blank" rel="noreferrer" className="inline-link-button ghost-button">
        Open Clean Print View
      </a>
    </div>
  );
}
