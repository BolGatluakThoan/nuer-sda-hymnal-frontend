export const welcomeSeenKey = "nuer-sda-hymnal.welcome-seen";
export const appStartedKey = "nuer-sda-hymnal.app-started";
export const DEFAULT_WELCOME_FOOTER_TEXT = "Made with love by Bol Gatluak Thoan";

export function markWelcomeSeen(storage = window.sessionStorage) {
  storage.setItem(welcomeSeenKey, "true");
}

export function shouldShowWelcome(config, storage = window.sessionStorage) {
  return config?.welcomePage?.showWelcomePage === true
    && storage.getItem(welcomeSeenKey) !== "true";
}
