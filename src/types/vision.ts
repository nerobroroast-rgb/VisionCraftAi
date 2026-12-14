export type Answers = Record<string, string>;

export type BoardFormat =
  | "a4-portrait"
  | "a4-landscape"
  | "mobile"
  | "desktop"
  | "square";

export type VisualStyle =
  | "Luxury aesthetic"
  | "Pinterest aesthetic"
  | "Minimalist"
  | "Cinematic"
  | "Modern editorial"
  | "Realistic photography"
  | "Vision board collage";

export type Palette =
  | "Beige and cream"
  | "Black and gold"
  | "White and grey"
  | "Pink and lavender"
  | "Earthy tones"
  | "Pastel"
  | "Let AI decide";

export type PeoplePreference = "lifestyle" | "reference" | "none";

export interface VisualPreferences {
  style: VisualStyle;
  palette: Palette;
  format: BoardFormat;
  people: PeoplePreference;
  useReferencePhoto: boolean;
  referencePhotoIds: string[];
}

export interface BoardImage {
  id: string;
  category: string;
  label: string;
  sourceUrl?: string;
  assetId?: string;
  demo?: boolean;
}

export interface VisionBoard {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  answers: Answers;
  preferences: VisualPreferences;
  affirmations: string[];
  images: BoardImage[];
}

export interface StoredAsset {
  id: string;
  blob: Blob;
  createdAt: string;
}

export const defaultPreferences: VisualPreferences = {
  style: "Modern editorial",
  palette: "Beige and cream",
  format: "a4-portrait",
  people: "lifestyle",
  useReferencePhoto: false,
  referencePhotoIds: [],
};

export const demoImages: BoardImage[] = [
  {
    id: "demo-career",
    category: "Career",
    label: "A new chapter of meaningful work",
    sourceUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
    demo: true,
  },
  {
    id: "demo-home",
    category: "Home & lifestyle",
    label: "A place that feels like you",
    sourceUrl:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85",
    demo: true,
  },
  {
    id: "demo-travel",
    category: "Travel",
    label: "Room for wonder",
    sourceUrl:
      "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=85",
    demo: true,
  },
  {
    id: "demo-wellness",
    category: "Wellbeing",
    label: "Small steps, a softer life",
    sourceUrl:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=85",
    demo: true,
  },
];
