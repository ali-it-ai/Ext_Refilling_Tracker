export const DISPLAY_COOKIE = "tfw_display";

export type Display = {
  size: "small" | "normal" | "large" | "xl";
  width: "normal" | "wide" | "full";
  theme: "system" | "light" | "dark";
  accent: "blue" | "teal" | "green" | "purple" | "red";
  bg: "grey" | "white" | "cream" | "blue";
};

export const DEFAULT_DISPLAY: Display = {
  size: "large",
  width: "full",
  theme: "system",
  accent: "blue",
  bg: "grey",
};

export const DISPLAY_OPTIONS = {
  size: [
    { value: "small", label: "Small" },
    { value: "normal", label: "Normal" },
    { value: "large", label: "Large" },
    { value: "xl", label: "XL" },
  ],
  width: [
    { value: "normal", label: "Normal" },
    { value: "wide", label: "Wide" },
    { value: "full", label: "Full screen" },
  ],
  theme: [
    { value: "system", label: "Auto" },
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
  ],
  accent: [
    { value: "blue", label: "Company blue", swatch: "#004890" },
    { value: "teal", label: "Teal", swatch: "#00808c" },
    { value: "green", label: "Green", swatch: "#15803d" },
    { value: "purple", label: "Purple", swatch: "#6d28d9" },
    { value: "red", label: "Fire red", swatch: "#c2410c" },
  ],
  bg: [
    { value: "grey", label: "Soft grey", swatch: "#f5f7fa" },
    { value: "white", label: "White", swatch: "#ffffff" },
    { value: "cream", label: "Cream", swatch: "#fbf7ef" },
    { value: "blue", label: "Light blue", swatch: "#eef4fb" },
  ],
} as const;

export function parseDisplay(raw: string | undefined): Display {
  if (!raw) return DEFAULT_DISPLAY;
  try {
    const v = JSON.parse(raw) as Partial<Display>;
    const pick = <K extends keyof Display>(k: K): Display[K] => {
      const allowed = DISPLAY_OPTIONS[k].map((o) => o.value) as readonly string[];
      return (allowed.includes(v[k] as string) ? v[k] : DEFAULT_DISPLAY[k]) as Display[K];
    };
    return { size: pick("size"), width: pick("width"), theme: pick("theme"), accent: pick("accent"), bg: pick("bg") };
  } catch {
    return DEFAULT_DISPLAY;
  }
}
