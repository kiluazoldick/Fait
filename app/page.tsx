"use client";

import {
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Bricolage_Grotesque } from "next/font/google";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

type Filter = "toutes" | "afaire" | "terminees";

type Task = {
  id: string;
  text: string;
  done: boolean;
  fresh: boolean;
  delay: number;
};

const INITIAL_TASKS: Task[] = [
  {
    id: "t1",
    text: "Composer le brief de la semaine",
    done: false,
    fresh: false,
    delay: 420,
  },
  {
    id: "t2",
    text: "Appeler le studio pour la maquette",
    done: false,
    fresh: false,
    delay: 480,
  },
  {
    id: "t3",
    text: "Relire les retours clients",
    done: true,
    fresh: false,
    delay: 540,
  },
  {
    id: "t4",
    text: "Imprimer les planches A3",
    done: false,
    fresh: false,
    delay: 600,
  },
];

const FILTERS: { key: Filter; label: string }[] = [
  { key: "toutes", label: "Toutes" },
  { key: "afaire", label: "À faire" },
  { key: "terminees", label: "Terminées" },
];

const CSS = `
.fait-root {
  --paper: #eef3e8;
  --sheet: #fbfaf5;
  --sun: #ffd23f;
  --ink: #111111;
  font-family: var(--font-bricolage), ui-sans-serif, system-ui, sans-serif;
}
.anim-hero { animation: fait-up .8s cubic-bezier(.2,.8,.2,1) .05s both; }
.anim-caption { animation: fait-up .8s cubic-bezier(.2,.8,.2,1) .32s both; }
.anim-dot { animation: fait-dot .45s cubic-bezier(.2,.9,.3,1.35) .55s both; }
.anim-card { animation: fait-up .8s cubic-bezier(.16,.9,.24,1) .2s both; }
.task-row { animation: fait-row .4s cubic-bezier(.2,.8,.2,1) both; }
.task-row.is-fresh { animation: fait-row .4s cubic-bezier(.2,.8,.2,1) both, fait-flash 1.1s ease-out .12s; }
@keyframes fait-up {
  from { opacity: 0; transform: translateY(26px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fait-dot {
  from { transform: scale(0); }
  to { transform: scale(1); }
}
@keyframes fait-row {
  from { opacity: 0; transform: translateY(-16px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fait-flash {
  from { background-color: color-mix(in srgb, var(--sun) 55%, transparent); }
  to { background-color: color-mix(in srgb, var(--sun) 0%, transparent); }
}
@media (prefers-reduced-motion: reduce) {
  .anim-hero, .anim-caption, .anim-dot, .anim-card, .task-row, .task-row.is-fresh { animation: none; }
  .task-row.is-fresh { background-color: color-mix(in srgb, var(--sun) 32%, transparent); }
}
`;

function emptyCopy(filter: Filter, total: number) {
  if (total === 0)
    return {
      title: "Rien sur la liste.",
      hint: "Écrivez une première tâche ci-dessus.",
    };
  if (filter === "afaire")
    return {
      title: "Tout est fait.",
      hint: "Plus rien en attente. Profitez-en.",
    };
  if (filter === "terminees")
    return {
      title: "Aucun trait tiré.",
      hint: "Cochez une tâche pour la barrer.",
    };
  return {
    title: "Aucune tâche ici.",
    hint: "Changez de filtre ou ajoutez-en une.",
  };
}

export default function Page() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [filter, setFilter] = useState<Filter>("toutes");
  const [draft, setDraft] = useState("");
  const nextId = useRef(5);

  const remaining = tasks.filter((t) => !t.done).length;
  const doneCount = tasks.length - remaining;

  const counts: Record<Filter, number> = {
    toutes: tasks.length,
    afaire: remaining,
    terminees: doneCount,
  };

  const visible = useMemo(
    () =>
      tasks.filter((t) =>
        filter === "toutes" ? true : filter === "afaire" ? !t.done : t.done,
      ),
    [tasks, filter],
  );

  const canSubmit = draft.trim().length > 0;
  const empty = emptyCopy(filter, tasks.length);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const task: Task = {
      id: `t${nextId.current++}`,
      text,
      done: false,
      fresh: true,
      delay: 0,
    };
    setTasks((prev) => [task, ...prev]);
    setDraft("");
    if (filter === "terminees") setFilter("toutes");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (
      event.key === "Enter" &&
      (event.nativeEvent.isComposing || event.keyCode === 229)
    ) {
      event.preventDefault();
    }
  }

  function toggle(id: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, done: !t.done, fresh: false } : t,
      ),
    );
  }

  function remove(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <main
      className={`fait-root ${bricolage.variable} relative flex min-h-screen flex-col overflow-x-hidden bg-[var(--paper)] text-[var(--ink)] selection:bg-[var(--sun)] selection:text-[var(--ink)]`}
    >
      <style>{CSS}</style>

      {/* Filet de grille, en fond */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[7%] hidden w-px bg-[var(--ink)]/[0.08] lg:block"
      />

      <div className="relative mx-auto flex w-full max-w-[1160px] flex-1 flex-col px-5 pb-8 sm:px-8 lg:px-10">
        {/* Bandeau */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-[var(--ink)] py-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--ink)]/70">
          <span>Gestionnaire de tâches</span>
          <span className="hidden sm:inline">Carnet unique — sans compte</span>
          <span className="tabular-nums">N° 001</span>
        </div>

        {/* Titre */}
        <header className="relative z-10 pt-8 sm:pt-10">
          <h1 className="anim-hero text-[clamp(5.25rem,19vw,10rem)] font-extrabold leading-[0.78] tracking-[-0.045em]">
            Fait
            <span className="sr-only">.</span>
            <span
              aria-hidden="true"
              className="anim-dot ml-[0.07em] inline-block size-[0.15em] bg-[var(--sun)]"
            />
          </h1>
          <p className="anim-caption mt-4 max-w-[32ch] text-[13px] leading-relaxed text-[var(--ink)]/65 sm:absolute sm:bottom-2 sm:right-0 sm:mt-0 sm:w-[27ch] sm:text-right">
            {
              "Un carnet sec, sans détour : ce qu’il reste à faire, ce qui est fait, et un trait tiré pour trancher."
            }
          </p>
        </header>

        {/* Carte */}
        <section
          aria-label="Liste des tâches"
          className="anim-card relative z-10 mt-8 sm:mt-10 md:ml-auto md:w-[88%]"
        >
          <div className="absolute -top-4 left-5 z-20 -rotate-2 border-2 border-[var(--ink)] bg-[var(--ink)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--sheet)] sm:left-8">
            Édition du 31.12
          </div>

          <div className="relative border-2 border-[var(--ink)] bg-[var(--sheet)] shadow-[5px_5px_0_0_var(--ink)] sm:shadow-[6px_6px_0_0_var(--ink)]">
            {/* Compteur */}
            <div className="flex items-end justify-between gap-6 border-b-2 border-[var(--ink)] px-4 pb-4 pt-7 sm:px-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--ink)]/50">
                  Il reste
                </p>
                <p
                  aria-live="polite"
                  className="mt-2 flex items-baseline gap-2"
                >
                  <span className="text-6xl font-extrabold leading-[0.75] tabular-nums sm:text-7xl">
                    {String(remaining).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--ink)]/55">
                    {remaining > 1 ? "tâches" : "tâche"}
                  </span>
                </p>
              </div>
              <p className="pb-1 text-right text-[10px] font-semibold uppercase leading-[1.7] tracking-[0.2em] text-[var(--ink)]/50">
                <span className="tabular-nums">
                  {doneCount} sur {tasks.length}
                </span>
                <br />
                terminées
              </p>
            </div>

            {/* Ajout */}
            <form
              onSubmit={submit}
              className="flex items-stretch border-b-2 border-[var(--ink)] transition-colors duration-200 focus-within:bg-[var(--sun)]/[0.14]"
            >
              <label htmlFor="champ-tache" className="sr-only">
                Nouvelle tâche
              </label>
              <input
                id="champ-tache"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={120}
                autoComplete="off"
                placeholder="Ajouter une tâche…"
                className="min-w-0 flex-1 bg-transparent px-4 py-5 text-base font-medium placeholder:text-[var(--ink)]/30 focus:outline-none sm:px-7 sm:py-6 sm:text-lg"
              />
              <button
                type="submit"
                disabled={!canSubmit}
                className={`flex shrink-0 items-center gap-2 border-l-2 border-[var(--ink)] px-5 text-[10px] font-bold uppercase tracking-[0.22em] transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--sun)] sm:px-7 ${
                  canSubmit
                    ? "bg-[var(--ink)] text-[var(--sheet)] hover:bg-[var(--sun)] hover:text-[var(--ink)]"
                    : "cursor-not-allowed bg-[var(--ink)]/[0.18] text-[var(--ink)]/50"
                }`}
              >
                Ajouter
                <span
                  aria-hidden="true"
                  className="text-lg font-normal leading-none"
                >
                  +
                </span>
              </button>
            </form>

            {/* Filtres */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b-2 border-[var(--ink)] px-4 py-4 sm:px-7">
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--ink)]/40">
                Voir
              </span>
              <div
                role="group"
                aria-label="Filtrer les tâches"
                className="flex flex-wrap items-center gap-x-6 gap-y-2"
              >
                {FILTERS.map((f) => {
                  const active = filter === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(f.key)}
                      className={`relative pb-0.5 text-[11px] font-bold uppercase tracking-[0.2em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] ${
                        active
                          ? "text-[var(--ink)]"
                          : "text-[var(--ink)]/40 hover:text-[var(--ink)]/80"
                      }`}
                    >
                      {f.label}
                      <span className="ml-1.5 align-super text-[9px] font-semibold tabular-nums opacity-60">
                        {counts[f.key]}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`absolute -bottom-0.5 left-0 h-[3px] w-full origin-left bg-[var(--ink)] transition-transform duration-200 ease-out ${
                          active ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Liste */}
            <ul>
              {visible.length === 0 ? (
                <li className="px-4 py-12 sm:px-7 sm:py-14">
                  <p className="text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl">
                    {empty.title}
                  </p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--ink)]/45">
                    {empty.hint}
                  </p>
                </li>
              ) : (
                visible.map((task) => {
                  const position = tasks.findIndex((t) => t.id === task.id) + 1;
                  return (
                    <li
                      key={task.id}
                      className={`task-row group flex items-start gap-3 border-b border-[var(--ink)]/[0.12] px-4 py-4 transition-colors duration-200 last:border-b-0 hover:bg-[var(--ink)]/[0.035] sm:gap-5 sm:px-7 sm:py-[1.15rem] ${
                        task.fresh ? "is-fresh" : ""
                      }`}
                      style={{
                        animationDelay: task.fresh ? "0ms" : `${task.delay}ms`,
                      }}
                    >
                      <span className="w-5 shrink-0 pt-[6px] text-[10px] font-semibold tabular-nums tracking-[0.1em] text-[var(--ink)]/35 sm:w-6">
                        {String(position).padStart(2, "0")}
                      </span>

                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={task.done}
                        aria-label={
                          task.done
                            ? `Marquer « ${task.text} » comme à faire`
                            : `Marquer « ${task.text} » comme terminée`
                        }
                        onClick={() => toggle(task.id)}
                        className={`mt-[2px] grid size-6 shrink-0 place-items-center border-2 border-[var(--ink)] transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--ink)] active:translate-y-0 ${
                          task.done ? "bg-[var(--sun)]" : "bg-[var(--sheet)]"
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          className="size-4"
                          aria-hidden="true"
                        >
                          <path
                            d="M2.5 8.6 6.2 12.2 13.5 4"
                            fill="none"
                            stroke="var(--ink)"
                            strokeWidth="2.4"
                            strokeLinecap="square"
                            pathLength={1}
                            style={{
                              strokeDasharray: 1,
                              strokeDashoffset: task.done ? 0 : 1,
                              transition:
                                "stroke-dashoffset 300ms cubic-bezier(.2,.8,.2,1)",
                            }}
                          />
                        </svg>
                      </button>

                      <p className="min-w-0 flex-1 pt-0.5 text-[15px] leading-snug sm:text-base">
                        <span className="relative inline-block max-w-full">
                          <span
                            className={`break-words font-medium transition-colors duration-300 ${
                              task.done
                                ? "text-[var(--ink)]/40"
                                : "text-[var(--ink)]"
                            }`}
                          >
                            {task.text}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-0 top-1/2 h-[2px] w-full origin-left bg-[var(--ink)] transition-transform duration-300 ease-out ${
                              task.done ? "scale-x-100" : "scale-x-0"
                            }`}
                          />
                        </span>
                      </p>

                      <button
                        type="button"
                        onClick={() => remove(task.id)}
                        aria-label={`Supprimer la tâche « ${task.text} »`}
                        className="grid size-7 shrink-0 place-items-center border-2 border-transparent text-[var(--ink)]/40 opacity-100 transition-all duration-150 hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--sheet)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <svg
                          viewBox="0 0 12 12"
                          className="size-3"
                          aria-hidden="true"
                        >
                          <path
                            d="M1.5 1.5l9 9M10.5 1.5l-9 9"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="square"
                          />
                        </svg>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>

            {/* Pied de carte */}
            <div className="flex items-center justify-between gap-4 border-t-2 border-[var(--ink)] px-4 py-3 sm:px-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--ink)]/40">
                {"Fait main — rien n’est envoyé"}
              </p>
              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--ink)]/40 sm:block">
                {"Tri : ordre d’ajout"}
              </p>
            </div>
          </div>
        </section>

        {/* Pied de page */}
        <footer className="mt-16 flex items-end justify-between gap-6 border-t-2 border-[var(--ink)] pt-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--ink)]/50 sm:mt-24">
          <span className="whitespace-nowrap">Fait — 2026</span>
          <span className="text-right">Aucune donnée ne quitte cet écran</span>
        </footer>
      </div>
    </main>
  );
}
