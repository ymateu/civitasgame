import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Plus, BarChart3, FileText, Skull, Gavel, Trophy, Award, Newspaper, Vote, Repeat } from "lucide-react";
import logo from "@/assets/civitas-logo.jpg.asset.json";
import bg from "@/assets/planalto.jpg.asset.json";
import p1 from "@/assets/politico1.jpg.asset.json";
import p2 from "@/assets/politico2.jpg.asset.json";
import {
  INITIAL_STATS, STAT_INFO, LAWS, ENDINGS, TERM_MONTHS, applyEffects, nextEvent, scheduleFollowUp, headlineFor, toneOf, CAMPAIGNS, electionVotes, electionEnding, checkEnding, lawPassChance, diffStats,
  type GameEvent, type Effects, type EndingId, type Stats, type News, type Campaign,
} from "@/game/data";
import { loadGame, saveGame, clearGame, type SaveGame } from "@/game/storage";
import { playClick } from "@/game/sound";
import { StatBar } from "@/components/StatBar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Civitas — Simulador político" },
      { name: "description", content: "Escolha seu candidato e governe o país por 4 anos. Cada decisão muda tudo." },
      { property: "og:title", content: "Civitas — Simulador político" },
      { property: "og:description", content: "Escolha seu candidato e governe o país por 4 anos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
});

const PORTRAITS = { 1: p1.url, 2: p2.url } as const;
const btn = "rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50";
const title = "font-title text-title";

type Screen = "menu" | "setup" | "credits" | "game";
type Tab = "home" | "stats" | "laws";

function Game() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [save, setSave] = useState<SaveGame | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadGame().then((g) => { if (g) setSave(g); setLoaded(true); }).catch(() => setLoaded(true));
    const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("button")) playClick(); };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const update = (g: SaveGame) => { setSave(g); void saveGame(g); };

  return (
    <div className="relative min-h-screen bg-background font-sans text-foreground">
      <img src={bg.url} alt="" className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-40" />
      <div className="relative">
        {screen === "menu" && (
          <Center>
            <img src={logo.url} alt="Civitas" className="w-64 rounded-full shadow-2xl" />
            <div className="flex w-64 flex-col gap-3">
              {loaded && save && !save.ending && <button className={btn} onClick={() => setScreen("game")}>Continuar</button>}
              <button className={btn} onClick={() => setScreen("setup")}>Novo jogo</button>
              <button className="rounded-xl border border-border px-5 py-3 font-semibold hover:bg-secondary" onClick={() => setScreen("credits")}>Créditos</button>
            </div>
          </Center>
        )}
        {screen === "credits" && (
          <Center>
            <h1 className={`${title} text-4xl`}>Créditos</h1>
            <ul className="space-y-2 text-center text-xl">
              {["Mateus Antônio", "Davi Neres", "Leticia Domingos", "Henrique Samuel", "Brenda Vilaça"].map((n) => <li key={n}>{n}</li>)}
            </ul>
            <button className={btn} onClick={() => setScreen("menu")}>Voltar</button>
          </Center>
        )}
        {screen === "setup" && (
          <Setup onBack={() => setScreen("menu")} onStart={(g) => { update(g); setScreen("game"); }} />
        )}
        {screen === "game" && save && (
          <Playing save={save} update={update} onNew={() => { void clearGame(); setSave(null); setScreen("setup"); }} onMenu={() => setScreen("menu")} />
        )}
      </div>
    </div>
  );
}

function Center({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-10">{children}</div>;
}

function Setup({ onStart, onBack }: { onStart: (g: SaveGame) => void; onBack: () => void }) {
  const [candidate, setCandidate] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [party, setParty] = useState("");
  const [country, setCountry] = useState("");
  const ok = name.trim() && party.trim() && country.trim();
  const field = "w-full rounded-lg border border-input bg-card px-4 py-3 outline-hidden focus:ring-2 focus:ring-ring";
  return (
    <Center>
      <h1 className={`${title} text-3xl`}>Escolha seu candidato</h1>
      <div className="flex gap-4">
        {([1, 2] as const).map((c) => (
          <button key={c} aria-label={`Candidato ${c}`} onClick={() => setCandidate(c)}
            className={`overflow-hidden rounded-2xl border-4 transition ${candidate === c ? "border-primary scale-105" : "border-transparent opacity-60"}`}>
            <img src={PORTRAITS[c]} alt={`Candidato ${c}`} className="h-36 w-36 object-cover sm:h-44 sm:w-44" />
          </button>
        ))}
      </div>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <label className="text-sm text-muted-foreground">Nome do candidato<input className={field} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="text-sm text-muted-foreground">Nome do partido<input className={field} value={party} onChange={(e) => setParty(e.target.value)} /></label>
        <label className="text-sm text-muted-foreground">Nome do país<input className={field} value={country} onChange={(e) => setCountry(e.target.value)} /></label>
        <button className={btn} disabled={!ok} onClick={() => onStart({ candidate, name: name.trim(), party: party.trim(), country: country.trim(), stats: { ...INITIAL_STATS }, month: 0, recent: [], passedLaws: [], ending: null })}>Tomar posse</button>
        <button className="text-sm text-muted-foreground underline" onClick={onBack}>Voltar</button>
      </div>
    </Center>
  );
}

function EffectList({ effects }: { effects: Effects }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {STAT_INFO.filter((s) => effects[s.key]).map((s) => {
        const v = effects[s.key] ?? 0;
        return <span key={s.key} className="rounded-full bg-secondary px-2 py-0.5 text-xs" style={{ color: s.color }}>{s.label} {v > 0 ? "+" : ""}{v}</span>;
      })}
    </div>
  );
}

function Playing({ save, update, onNew, onMenu }: { save: SaveGame; update: (g: SaveGame) => void; onNew: () => void; onMenu: () => void }) {
  const [tab, setTab] = useState<Tab>("home");
  const [event, setEvent] = useState<GameEvent | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fly, setFly] = useState<{ id: number; effects: Effects } | null>(null);
  const [lastAction, setLastAction] = useState<Effects | null>(null);
  const flyTimer = useRef(0);

  const showFly = (before: Stats, after: Stats) => {
    const effects = diffStats(before, after);
    if (!Object.keys(effects).length) return;
    setLastAction(effects);
    setFly({ id: Date.now(), effects });
    window.clearTimeout(flyTimer.current);
    flyTimer.current = window.setTimeout(() => setFly(null), 2200);
  };

  const advance = (stats: SaveGame["stats"], extra: Partial<SaveGame>, headline: string, forced?: EndingId) => {
    const month = save.month + 1;
    const item: News = { month, headline, tone: toneOf(diffStats(save.stats, stats)) };
    const news = [item, ...(save.news ?? [])].slice(0, 30);
    update({ ...save, ...extra, stats, month, news, ending: forced ?? checkEnding(stats, month) });
  };

  const startAction = () => {
    setMessage(null); setTab("home");
    const r = nextEvent(save.stats, save.recent, save.pending ?? [], save.month);
    update({ ...save, pending: r.pending });
    setEvent(r.event);
  };

  const runElection = (c: Campaign) => {
    const votes = electionVotes(save.stats, c);
    update({ ...save, votes, ending: electionEnding(save.stats, votes) });
  };

  const choose = (i: number) => {
    if (!event) return;
    const c = event.choices[i]!;
    const before = save.stats;
    const stats = applyEffects(before, c.effects);
    const died = c.deathChance !== undefined && Math.random() < c.deathChance;
    advance(
      stats,
      { recent: [event.id, ...save.recent].slice(0, 6), pending: scheduleFollowUp(save.pending ?? [], c.followUp, save.month + 1) },
      died ? "Tragédia abala o país: presidente não resiste" : headlineFor(event, c),
      died ? "morte" : undefined,
    );
    showFly(before, stats);
    setEvent(null);
  };

  const proposeLaw = (id: string) => {
    const law = LAWS.find((l) => l.id === id)!;
    const before = save.stats;
    const passed = Math.random() < lawPassChance(before);
    const stats = passed ? applyEffects(before, law.effects) : applyEffects(before, { congresso: -4, aprovacao: -2 });
    advance(stats, passed ? { passedLaws: [...save.passedLaws, id] } : {}, passed ? `Congresso aprova "${law.title}"` : `Derrota no Congresso: "${law.title}" é rejeitada`);
    setMessage(passed ? `A lei "${law.title}" foi aprovada!` : `O Congresso rejeitou a lei "${law.title}".`);
    showFly(before, stats);
    setTab("home");
  };

  if (save.ending) {
    const e = ENDINGS[save.ending];
    const Icon = save.ending === "morte" ? Skull : save.ending === "impeachment" ? Gavel : save.ending === "lenda" ? Trophy : Award;
    return (
      <Center>
        <Icon className={e.good ? "text-primary" : "text-destructive"} size={64} />
        <h1 className={`${title} text-center text-4xl`}>{e.title}</h1>
        <p className="max-w-md text-center text-lg">{save.name} ({save.party}) — {e.description}</p>
        {save.votes !== undefined && <p className={`${title} text-2xl`}>{save.votes}% dos votos</p>}
        <p className="text-muted-foreground">Tempo de governo: {Math.floor(save.month / 12)} anos e {save.month % 12} meses</p>
        <button className={btn} onClick={onNew}>Novo jogo com novo candidato</button>
        <button className="text-sm underline" onClick={onMenu}>Menu</button>
      </Center>
    );
  }

  if (save.month >= TERM_MONTHS) {
    return (
      <Center>
        <Vote className="text-title" size={56} />
        <h1 className={`${title} text-center text-4xl`}>Eleição!</h1>
        <p className="max-w-md text-center">Seus 4 anos acabaram. O povo de {save.country} vai às urnas decidir se {save.name} merece mais um mandato. Escolha sua campanha:</p>
        <div className="flex w-full max-w-md flex-col gap-3">
          {CAMPAIGNS.map((c) => (
            <button key={c.id} className={`${btn} text-left`} onClick={() => runElection(c)}>
              <span className="block">{c.title}</span>
              <span className="block text-sm font-normal opacity-80">{c.description}</span>
            </button>
          ))}
        </div>
      </Center>
    );
  }

  const years = Math.floor(save.month / 12), months = save.month % 12;
  const navBtn = (t: Tab) => `flex flex-col items-center gap-1 text-xs ${tab === t ? "text-title" : "text-muted-foreground"}`;

  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto grid max-w-2xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <button onClick={onMenu} aria-label="Menu"><img src={logo.url} alt="" className="h-10 w-10 rounded-full" /></button>
          <div className="min-w-0">
            <p className="truncate font-semibold">{save.name} · {save.party}</p>
            <p className="truncate text-xs text-muted-foreground">Presidente de {save.country}</p>
          </div>
          <div className="text-right">
            <p className={`${title} text-sm`}>Ano {Math.min(years + 1, 4)} · Mês {months + 1}</p>
            <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-secondary">
              <div className="h-full bg-primary" style={{ width: `${(save.month / TERM_MONTHS) * 100}%` }} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        {tab === "home" && (
          <div className="relative flex flex-col items-center gap-6 text-center">
            <img src={PORTRAITS[save.candidate]} alt={save.name} className="h-40 w-40 rounded-full border-4 border-title object-cover" />
            <p className="text-muted-foreground">{years} anos e {months} meses de governo</p>
            {message && <p className="rounded-lg bg-card px-4 py-3">{message}</p>}
            <p className="text-sm text-muted-foreground">Toque em + para enfrentar o próximo acontecimento.</p>
            {(save.pending?.length ?? 0) > 0 && (
              <p className="flex items-center gap-2 text-xs text-muted-foreground"><Repeat size={14} />Suas decisões passadas ainda podem ter consequências…</p>
            )}
            {(save.news?.length ?? 0) > 0 && <Newspaper_ news={save.news ?? []} country={save.country} />}
            {fly && (
              <div key={fly.id} className="pointer-events-none absolute inset-x-0 top-full mt-8 flex flex-col items-center gap-1">
                {STAT_INFO.filter((s) => fly.effects[s.key]).map((s, i) => {
                  const v = fly.effects[s.key] ?? 0;
                  return (
                    <span
                      key={s.key}
                      className="stat-fly rounded-full border border-border bg-card/95 px-3 py-1 text-sm font-bold shadow-lg"
                      style={{ color: s.color, animationDelay: `${i * 110}ms` }}
                    >
                      {s.label} {v > 0 ? "+" : ""}{v}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {tab === "stats" && (
          <div className="mx-auto flex max-w-md flex-col gap-5">
            <h2 className={`${title} text-center text-2xl`}>Estatísticas</h2>
            {STAT_INFO.map((s) => <StatBar key={s.key} statKey={s.key} value={save.stats[s.key]} delta={lastAction?.[s.key]} />)}
          </div>
        )}
        {tab === "laws" && (
          <div className="flex flex-col gap-4">
            <h2 className={`${title} text-center text-2xl`}>Leis</h2>
            <p className="text-center text-sm text-muted-foreground">Chance de aprovação: {Math.round(lawPassChance(save.stats) * 100)}%</p>
            {LAWS.filter((l) => !save.passedLaws.includes(l.id)).map((l) => (
              <div key={l.id} className="rounded-xl border border-border bg-card p-4">
                <h3 className="font-title text-lg text-title">{l.title}</h3>
                <p className="my-2 text-sm text-muted-foreground">{l.description}</p>
                <EffectList effects={l.effects} />
                <button className={`${btn} mt-3 w-full py-2`} onClick={() => proposeLaw(l.id)}>Propor lei</button>
              </div>
            ))}
            {save.passedLaws.length === LAWS.length && <p className="text-center">Todas as leis já foram aprovadas.</p>}
          </div>
        )}
      </main>

      {event && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6">
            <h2 className={`${title} text-2xl`}>{event.title}</h2>
            <p className="my-4">{event.description}</p>
            <div className="flex flex-col gap-3">
              {event.choices.map((c, i) => (
                <button key={c.text} className={`${btn} text-left`} onClick={() => choose(i)}>{c.text}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-end justify-around px-6 pb-3 pt-2">
          <button className={navBtn("stats")} onClick={() => setTab(tab === "stats" ? "home" : "stats")}><BarChart3 size={26} />Estatísticas</button>
          <button aria-label="Iniciar ação" onClick={startAction}
            className="-mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary-hover">
            <Plus size={34} strokeWidth={3} />
          </button>
          <button className={navBtn("laws")} onClick={() => setTab(tab === "laws" ? "home" : "laws")}><FileText size={26} />Leis</button>
        </div>
      </nav>
    </div>
  );
}

const PAPERS = [
  "O Fofoqueiro Oficial", "Folha de Alface", "Gazeta do Cochilo", "O Estadão de Pijama", "Jornal do Tio do Zap",
  "Correio da Fofoca", "Diário do Cafezinho", "O Boato Matinal", "Tribuna da Vizinha", "Gazeta Quase Verdade",
  "O Globo de Neve", "Notícias Requentadas", "Folha Corrida", "O Plantão do Chinelo", "Jornal da Pamonha",
]

/** Same month always shows the same paper, so names don't flicker between renders. */
function paperName(month: number, country: string) {
  let h = month * 31;
  for (const ch of country) h = (h * 7 + ch.charCodeAt(0)) % 9973;
  return `${PAPERS[h % PAPERS.length]} de ${country}`;
}

function Newspaper_({ news, country }: { news: News[]; country: string }) {
  const [top, ...rest] = news;
  if (!top) return null;
  const dot = (t: News["tone"]) => (t === "good" ? "bg-primary" : t === "bad" ? "bg-destructive" : "bg-muted-foreground");
  return (
    <article key={top.month + top.headline} className="news-in w-full max-w-md rounded-xl bg-[#f3ead7] p-4 text-left text-[#1d1a14] shadow-xl">
      <div className="flex items-center justify-between border-b-2 border-[#1d1a14] pb-1 text-[10px] font-bold uppercase tracking-widest">
        <span className="flex items-center gap-1"><Newspaper size={12} />{paperName(top.month, country)}</span>
        <span>Ano {Math.floor((top.month - 1) / 12) + 1} · Mês {((top.month - 1) % 12) + 1}</span>
      </div>
      <h3 className="mt-2 font-title text-xl leading-tight">{top.headline}</h3>
      {rest.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-[#1d1a14]/30 pt-2 text-xs">
          {rest.slice(0, 3).map((n) => (
            <li key={n.month + n.headline} className="flex items-start gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot(n.tone)}`} />
              <span>{n.headline}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
