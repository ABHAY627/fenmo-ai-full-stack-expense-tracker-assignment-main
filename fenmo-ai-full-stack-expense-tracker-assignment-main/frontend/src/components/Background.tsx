/** Animated gradient orbs + grid pattern background */
export function Background() {
  return (
    <>
      <div className="bg-canvas" aria-hidden="true">
        <div className="bg-orb bg-orb--1" />
        <div className="bg-orb bg-orb--2" />
        <div className="bg-orb bg-orb--3" />
      </div>
      <div className="bg-grid" aria-hidden="true" />
    </>
  );
}
