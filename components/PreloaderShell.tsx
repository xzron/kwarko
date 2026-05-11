export function PreloaderShell() {
  return (
    <>
      <div id="overlayer" />
      <div className="loader">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    </>
  );
}
