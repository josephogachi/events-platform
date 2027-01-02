// Invitation card designs. They render to images, so use inline styles and display: flex.
export type CardProps = {
  title: string; intro: string; bg: string; accent: string;
  guest?: string; when?: string; venue?: string; photo?: string;
};

function Lines({ guest, intro, title, when, venue, colour, align }: CardProps & { colour: string; align: "center" | "flex-start" }) {
  const line = { display: "flex", fontSize: 40 } as const;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align, gap: 36 }}>
      {guest && <div style={line}>Dear {guest},</div>}
      <div style={line}>{intro}</div>
      <div style={{ display: "flex", fontSize: 96, lineHeight: 1.1, color: colour }}>{title}</div>
      {when && <div style={line}>{when}</div>}
      {venue && <div style={line}>{venue}</div>}
    </div>
  );
}

const page = { display: "flex", flexDirection: "column", width: "100%", height: "100%", color: "#16233f" } as const;

function Framed(p: CardProps) {
  return (
    <div style={{ ...page, background: p.bg, padding: 40 }}>
      <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", textAlign: "center", padding: 60, border: `10px double ${p.accent}` }}>
        <Lines {...p} colour={p.accent} align="center" />
      </div>
    </div>
  );
}

function Arched(p: CardProps) {
  return (
    <div style={{ ...page, background: p.bg, padding: 50 }}>
      <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "center", textAlign: "center", padding: "0 60px 120px", border: `4px solid ${p.accent}`, borderRadius: "480px 480px 0 0" }}>
        <Lines {...p} colour={p.accent} align="center" />
      </div>
    </div>
  );
}

function Bold(p: CardProps) {
  return (
    <div style={{ ...page, background: p.accent, color: "#fff", justifyContent: "flex-end", padding: 90 }}>
      <Lines {...p} colour="#fff" align="flex-start" />
    </div>
  );
}

function Photo(p: CardProps) {
  return (
    <div style={{ ...page, background: p.bg }}>
      {p.photo && <img src={p.photo} width={1080} height={600} style={{ objectFit: "cover" }} alt="" />}
      <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", textAlign: "center", padding: 60 }}>
        <Lines {...p} colour={p.accent} align="center" />
      </div>
    </div>
  );
}

// To add a card: write its component, then add it here
export const cards = {
  framed: { name: "Framed", premium: false, Card: Framed },
  arched: { name: "Arched", premium: false, Card: Arched },
  bold: { name: "Bold", premium: false, Card: Bold },
  photo: { name: "Photo", premium: true, Card: Photo },
};
export type CardKey = keyof typeof cards;
export const isCard = (key: unknown): key is CardKey => typeof key === "string" && Object.hasOwn(cards, key);