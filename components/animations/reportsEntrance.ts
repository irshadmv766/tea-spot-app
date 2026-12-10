let played = false;

export function shouldPlayReportsEntrance(): boolean {
  return !played;
}

export function markReportsEntrancePlayed(): void {
  played = true;
}