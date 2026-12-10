let played = false;

export function shouldPlayDashboardEntrance(): boolean {
  return !played;
}

export function markDashboardEntrancePlayed(): void {
  played = true;
}