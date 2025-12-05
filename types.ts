export enum AppState {
  LANDING = 'LANDING',
  CAMERA = 'CAMERA',
  ANALYZING = 'ANALYZING',
  GENERATING = 'GENERATING',
  RESULT = 'RESULT',
}

export interface EmotionResult {
  emotion: string;
  confidence: number;
  description: string;
}

export interface WebsiteTheme {
  themeName: string;
  colorPalette: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
  content: {
    heroHeadline: string;
    heroSubheadline: string;
    ctaText: string;
    features: Array<{
      title: string;
      description: string;
      icon: string;
    }>;
    footerQuote: string;
  };
}
