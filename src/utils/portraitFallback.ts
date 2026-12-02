/**
 * Draws the neutral studio silhouette onto any 2D canvas of size `size x size`.
 * Used as a resilient fallback if public/images/portrait.png is missing or
 * blocked by file:// / singlefile CORS during pixel sampling.
 */
export function drawFallbackSilhouette(
  ctx: CanvasRenderingContext2D,
  size: number
): void {
  ctx.clearRect(0, 0, size, size);
  const s = size / 600;

  ctx.save();
  ctx.scale(s, s);

  // Circular clip
  ctx.beginPath();
  ctx.arc(300, 300, 294, 0, Math.PI * 2);
  ctx.clip();

  // Studio dark gradient fill for silhouette
  const bodyGrad = ctx.createLinearGradient(160, 110, 430, 560);
  bodyGrad.addColorStop(0, "#46464f");
  bodyGrad.addColorStop(0.38, "#25252b");
  bodyGrad.addColorStop(1, "#121215");

  ctx.fillStyle = bodyGrad;

  // Shoulders
  ctx.beginPath();
  ctx.ellipse(300, 525, 224, 158, 0, 0, Math.PI * 2);
  ctx.fill();

  // Structured collar / neck
  ctx.beginPath();
  ctx.roundRect(256, 286, 88, 128, 38);
  ctx.fill();

  // Head / cranium / jaw
  ctx.beginPath();
  ctx.ellipse(300, 224, 84, 102, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.beginPath();
  ctx.ellipse(214, 236, 12, 24, 0, 0, Math.PI * 2);
  ctx.ellipse(386, 236, 12, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle cream studio rim-light arc on upper-left silhouette edge
  ctx.strokeStyle = "#f2efe6";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.ellipse(300, 224, 81, 99, 0, Math.PI * 0.88, Math.PI * 1.56);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(300, 525, 220, 154, 0, Math.PI * 1.06, Math.PI * 1.44);
  ctx.stroke();

  ctx.restore();
}

export function isPlaceholderToken(val: string | undefined): boolean {
  if (!val) return true;
  return val.includes("[[") && val.includes("]]");
}

export function notifyPlaceholderClick(token: string): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("portfolio:placeholder-click", { detail: { token } })
    );
  }
}
