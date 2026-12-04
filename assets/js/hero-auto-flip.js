// Counts visible, idle time; the renderer owns this clock, so there is no extra timer.
export class AutoFlipClock {
  constructor(intervalMs = 10000, settleMs = 800) {
    this.intervalMs = intervalMs;
    this.settleMs = settleMs;
    this.reset();
  }
  reset() {
    this.remainingMs = this.intervalMs;
    this.stableMs = 0;
    this.lastTime = null;
  }
  pause() {
    this.lastTime = null;
    this.stableMs = 0;
  }
  update(now, { active = true, interacting = false, settled = false } = {}) {
    if (!active) { this.pause(); return false; }
    const elapsed = this.lastTime === null ? 0 : Math.max(0, now - this.lastTime);
    this.lastTime = now;
    if (interacting) {
      this.remainingMs = this.intervalMs;
      this.stableMs = 0;
      return false;
    }
    this.remainingMs = Math.max(0, this.remainingMs - elapsed);
    this.stableMs = settled ? this.stableMs + elapsed : 0;
    if (this.remainingMs > 0 || this.stableMs < this.settleMs) return false;
    this.remainingMs = this.intervalMs;
    this.stableMs = 0;
    return true;
  }
}
