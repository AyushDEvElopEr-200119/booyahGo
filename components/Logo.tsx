/* eslint-disable @next/next/no-img-element */
/** The BooyahGo logo exactly as in the brand artwork (navy + sky blue), on a transparent background. */
export default function Logo({ height = 64 }: { height?: number }) {
  return (
    <img
      src="/booyahgo-logo.png"
      alt="BooyahGo – Making every journey smooth"
      height={height}
      width={Math.round(height * (1491 / 706))}
      style={{ display: "block", height, width: "auto" }}
      draggable={false}
    />
  );
}
