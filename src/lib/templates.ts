export type Layout = "band" | "arch" | "editorial";
type Design = { id: string; type: "wedding" | "funeral"; name: string; layout: Layout; bg: string; accent: string; intro: string };

export const designs: Design[] = [
  { id: "kanga", type: "wedding", name: "Kanga", layout: "band", bg: "#fbfbf8", accent: "#a61e58", intro: "Together with our families" },
  { id: "garden", type: "wedding", name: "Garden arch", layout: "arch", bg: "#eef4ee", accent: "#1f5c43", intro: "You are warmly invited" },
  { id: "ivory", type: "wedding", name: "Ivory and gold", layout: "editorial", bg: "#fffaf0", accent: "#86600f", intro: "We are getting married" },
  { id: "remembrance", type: "funeral", name: "Remembrance", layout: "band", bg: "#f5f5f4", accent: "#16233f", intro: "In loving memory" },
  { id: "quiet", type: "funeral", name: "Quiet", layout: "editorial", bg: "#eef0f2", accent: "#3d4a57", intro: "Celebrating a life" },
];

export function designFor(event: { type: string; theme: unknown }) {
  const chosen = (event.theme as { design?: string }).design;
  const options = designs.filter((d) => d.type === event.type);
  return options.find((d) => d.id === chosen) ?? options[0];
}

export type Details = { message?: string; venue?: string; mapUrl?: string; story?: string; programme?: string };