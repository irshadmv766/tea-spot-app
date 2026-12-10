/** True only for the first MainApp mount after process launch. */
let launchSplashPending = true;

export function takeLaunchSplash(): boolean {
  if (!launchSplashPending) return false;
  launchSplashPending = false;
  return true;
}

/** Skip animated splash (e.g. login flow or resume from background). */
export function cancelLaunchSplash(): void {
  launchSplashPending = false;
}