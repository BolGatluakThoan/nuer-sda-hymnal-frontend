import { Capacitor } from "@capacitor/core";
import liveAppConfig from "./generated/app-config.json";
import liveKeyboardConfig from "./generated/keyboard-config.json";
import liveBanners from "./generated/banners.json";
import liveAnnouncements from "./generated/announcements.json";

const isAndroid = Capacitor.getPlatform() === "android";

export const appConfig = isAndroid
  ? {
    ...liveAppConfig,
    welcomePage: {
      ...liveAppConfig.welcomePage,
      backgroundImageUrl: "/offline/media/welcome-background.jpg",
      logoImageUrl: "/offline/media/welcome-logo.png",
    },
  }
  : liveAppConfig;

export const keyboardConfig = liveKeyboardConfig;

export const banners = isAndroid
  ? liveBanners.map((banner, index) => ({
    ...banner,
    imageUrl: `/offline/media/banner-${index + 1}.jpg`,
  }))
  : liveBanners;

export const announcements = liveAnnouncements;
