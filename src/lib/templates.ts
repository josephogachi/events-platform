export type Layout = "band" | "arch" | "editorial" | "showcase";

// Each category and the heading used for its long text
export const categories = {
  wedding: { name: "Wedding", about: "Our story" },
  funeral: { name: "Funeral", about: "Obituary" },
  birthday: { name: "Birthday", about: "About the celebration" },
  meeting: { name: "Meeting", about: "Agenda and notes" },
};
export type Category = keyof typeof categories;

type Design = { id: string; type: Category; name: string; layout: Layout; bg: string; accent: string; intro: string };

export const designs: Design[] = [
  { id: "kanga", type: "wedding", name: "Kanga", layout: "band", bg: "#fbfbf8", accent: "#a61e58", intro: "Together with our families" },
  { id: "garden", type: "wedding", name: "Garden arch", layout: "arch", bg: "#eef4ee", accent: "#1f5c43", intro: "You are warmly invited" },
  { id: "ivory", type: "wedding", name: "Ivory and gold", layout: "editorial", bg: "#fffaf0", accent: "#86600f", intro: "We are getting married" },
  { id: "spotlight", type: "wedding", name: "Spotlight", layout: "showcase", bg: "#fbf7f4", accent: "#5b1747", intro: "Join us as we say I do" },
  { id: "remembrance", type: "funeral", name: "Remembrance", layout: "band", bg: "#f5f5f4", accent: "#16233f", intro: "In loving memory" },
  { id: "quiet", type: "funeral", name: "Quiet", layout: "editorial", bg: "#eef0f2", accent: "#3d4a57", intro: "Celebrating a life" },
  { id: "confetti", type: "birthday", name: "Confetti", layout: "arch", bg: "#fff4f0", accent: "#b03a1a", intro: "Come and celebrate" },
  { id: "boardroom", type: "meeting", name: "Boardroom", layout: "editorial", bg: "#f6f8fa", accent: "#1f4e79", intro: "You are invited to attend" },
];

type Look = { layout: Layout; bg: string; accent: string; intro: string };

export function designFor(event: { type: string; theme: unknown }): Look {
  const saved = event.theme as { design?: string; look?: Look; colors?: { bg: string; accent: string } | null };
  const options = designs.filter((d) => d.type === event.type);
  const look = saved.look ?? options.find((d) => d.id === saved.design) ?? options[0];
  return { ...look, ...saved.colors };
}

export type Details = { message?: string; venue?: string; mapUrl?: string; story?: string; programme?: string };