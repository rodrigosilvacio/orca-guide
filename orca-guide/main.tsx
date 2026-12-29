import { Flow, Quiz, Note } from "./extras";
import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Sun,
  Moon,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  CodeXml,
  Check,
  Copy,
  Menu,
  X,
  Bookmark,
  Link,
  ChevronRight,
  Plus,
  Minus,
  Terminal,
  Layers,
  Monitor,
  ShieldCheck,
  FlaskConical,
  Braces,
  MonitorX,
  TriangleAlert,
} from "lucide-react";
import Fuse from "fuse.js";
import hljs from "highlight.js/lib/core";
import c from "highlight.js/lib/languages/c";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "highlight.js/styles/github-dark.css";
import "./style.css";
import { Art } from "./Art";
import { pages, repo } from "./content";
import api from "./api.json";
hljs.registerLanguage("c", c);
const groups = [...new Set(api.map((a) => a.group))];
const topics = api.map((a, i) => ["api" + i, a.title]);
const links = [...pages.map(([id, name]) => [id, name]), ...topics];
const index = [
  ...pages.flatMap(([id, name, desc, sections]) =>
    sections.map(([title, body, code], i) => ({
      id: id + "/" + i,
      name,
      title,
      body: desc + " " + body + " " + code,
    })),
  ),
  ...api.flatMap((a, i) =>
    a.items.map((body, j) => ({
      id: "api" + i + "/" + j,
      name: a.title,
      title: body.split("\n")[0],
      body,
    })),
  ),
];
const fuse = new Fuse(index, {
  keys: ["name", "title", "body"],
  threshold: 0.28,
  ignoreLocation: true,
  ignoreDiacritics: true,
});
function isCompatible<T>(value: unknown, sample: T): value is T {
  if (Array.isArray(sample)) return Array.isArray(value);
  if (sample === null) return value === null;
  if (typeof sample === "object")
    return typeof value === "object" && value !== null && !Array.isArray(value);
  return typeof value === typeof sample;
}
function useSaved<T>(key: string, initial: T): [T, (v: T) => void] {
  const name = "og-" + key;
  const [value, set] = useState<T>(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(name);
    } catch {
      return initial;
    }
    if (raw === null) return initial;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (isCompatible(parsed, initial)) return parsed;
    } catch {}
    try {
      localStorage.removeItem(name);
    } catch {}
    return initial;
  });
  return [
    value,
    (v) => {
      set(v);
      try {
        localStorage.setItem(name, JSON.stringify(v));
      } catch {}
    },
  ];
}
function Clip({ code }: { code?: string }) {
  const [msg, set] = useState("");
  return (
    <button
      className="clip"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code ?? location.href);
          set("Copiado!");
        } catch {
          prompt("Copie o texto abaixo", code ?? location.href);
        }
        setTimeout(() => set(""), 1700);
      }}
    >
      {msg ? <Check /> : code ? <Copy /> : <Link />}
      {msg || (code ? "Copiar" : "Copiar link")}
    </button>
  );
}
function Code({ value }: { value: string }) {
  const isC =
    /^(#|oc_|OC_|ORCA_|static |void |printf|if |[a-z0-9_*]+\s+oc_)/i.test(
      value,
    ) || value.endsWith(";");
  return (
    <div className="code">
      <Clip code={value} />
      <pre>
        <code
          dangerouslySetInnerHTML={{
            __html: hljs.highlight(value, { language: isC ? "c" : "plaintext" })
              .value,
          }}
        />
      </pre>
    </div>
  );
}
hljs.registerLanguage("plaintext", () => ({ contains: [] }));
function Home() {
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <Art />
          <div className="intro">
            <small>
              <i /> GUIA DO DESENVOLVEDOR
            </small>
            <h1>
              Explore o <em>Orca</em>
            </h1>
            <p>
              Aprenda a criar aplicações gráficas em C e WebAssembly. Da
              instalação ao primeiro aplicativo, em português.
            </p>
            <div className="actions">
              <a className="primary" href="#visao">
                <BookOpen />
                Começar o guia <ArrowRight />
              </a>
              <a className="secondary" href="#api0">
                <CodeXml />
                Referência da API
              </a>
            </div>
          </div>
        </div>
      </div>
      <section className="wrap overview">
        <small>VISÃO GERAL</small>
        <h2>Orca é para você?</h2>
        <div className="cards">
          {[true, false].map((good) => (
            <article key={String(good)} className={good ? "good" : "bad"}>
              <h3>
                {good ? <Plus /> : <Minus />}
                {good ? "Pontos fortes" : "Pontos fracos"}
              </h3>
              {(good
                ? [
                    [
                      Monitor,
                      "Multiplataforma",
                      "Use o mesmo módulo Wasm no macOS e no Windows.",
                    ],
                    [
                      ShieldCheck,
                      "Acesso controlado a arquivos",
                      "O usuário escolhe quais arquivos externos o app pode abrir.",
                    ],
                    [
                      Layers,
                      "Gráficos e interface integrados",
                      "Combine Canvas 2D, OpenGL ES e componentes de interface.",
                    ],
                  ]
                : [
                    [
                      FlaskConical,
                      "Em fase experimental",
                      "APIs e ferramentas ainda podem mudar entre versões.",
                    ],
                    [
                      Braces,
                      "Suporte oficial limitado a C",
                      "O suporte a Odin e Zig ainda está em desenvolvimento.",
                    ],
                    [
                      MonitorX,
                      "Sem suporte a Linux",
                      "A versão documentada requer macOS 13+ ou Windows 10+.",
                    ],
                  ]
              ).map(([Icon, title, desc]: any) => (
                <div className="point" key={title}>
                  <Icon />
                  <div>
                    <b>{title}</b>
                    <p>{desc}</p>
                  </div>
                </div>
              ))}
            </article>
          ))}
        </div>
        <div className="shortcuts">
          {[
            [Terminal, "Instalação", "instalacao"],
            [CodeXml, "Primeira aplicação", "primeiro"],
            [Layers, "Galeria de exemplos", "exemplos"],
          ].map(([Icon, title, id]: any) => (
            <a key={id} href={"#" + id}>
              <Icon />
              {title}
              <ArrowRight />
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
function App() {
  const [hash, setHash] = useState(location.hash);
  const [id, anchor] = hash.slice(1).split("/");
  const [light, theme] = useSaved("light", false);
  const [menu, toggle] = useState(false);
  const [os, system] = useSaved(
    "os",
    navigator.userAgent.includes("Windows") ? "Windows" : "macOS",
  );
  const [done, save] = useSaved<string[]>("done", []);
  const [stars, star] = useSaved<string[]>("stars", []);
  const [history, remember] = useSaved<string[]>("history", []);
  const [q, query] = useState("");
  const [filter, find] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const menuPanel = useRef<HTMLElement>(null);
  const previousMenu = useRef(false);
  const idx = links.findIndex((l) => l[0] === id),
    page = pages[idx],
    topic = api[idx - pages.length];
  const home = idx < 0;
  const results = q.trim()
    ? fuse.search(q.trim(), { limit: 36 }).map((r) => r.item)
    : [];
  const status = q.trim()
    ? results.length
      ? `${results.length} resultado${results.length > 1 ? "s" : ""} encontrado${results.length > 1 ? "s" : ""}.`
      : "Nenhum resultado encontrado."
    : "";
  function search() {
    query("");
    dialog.current?.showModal();
  }
  useEffect(() => {
    const change = () => setHash(location.hash);
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      }
      if (e.key === "Escape") toggle(false);
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    find("");
    toggle(false);
    dialog.current?.close();
    if (!home) remember([id, ...history.filter((s) => s !== id)].slice(0, 5));
    document.title = (links[idx]?.[1] ?? "Início") + " · Orca Guide";
    requestAnimationFrame(() => {
      const node = document.getElementById("a" + anchor);
      if (node) node.scrollIntoView();
      else window.scrollTo(0, 0);
    });
  }, [hash]);
  useEffect(() => {
    if (menu) {
      previousMenu.current = true;
      menuPanel.current?.querySelector<HTMLElement>("a,button,summary")?.focus();
      return;
    }
    if (previousMenu.current) {
      menuButton.current?.focus();
      previousMenu.current = false;
    }
  }, [menu]);
  const nav = (entries: string[][]) =>
    entries.map(([key, label]) => (
      <a
        className={key === id ? "active" : ""}
        aria-current={key === id ? "page" : undefined}
        href={"#" + key}
        key={key}
        onClick={() => toggle(false)}
      >
        {label}
        {done.includes(key) && <Check />}
      </a>
    ));
  const swap = (list: string[], s: string) =>
    list.includes(s) ? list.filter((v) => v !== s) : [...list, s];
  const list = (ids: string[]) =>
    nav(ids.map((k) => links.find((l) => l[0] === k)!).filter(Boolean));
  return (
    <div className={light ? "site light" : "site"}>
      <header>
        <div className="wrap bar">
          <a href="#" className="logo">
            <svg viewBox="0 0 42 36" fill="currentColor">
              <path d="M1 29Q12 27 15 18L14 4Q23 6 25 13Q34 10 41 16L34 23Q24 22 18 29L7 33Z" />
              <path fill="#081526" d="M24 20L30 16 34 16 31 19Z" />
            </svg>
            Orca <span>Guide</span>
          </a>
          <nav>
            <a className={home ? "on" : ""} href="#">
              Início
            </a>
            <a className={page && id !== "exemplos" ? "on" : ""} href="#visao">
              Guia
            </a>
            <a className={topic ? "on" : ""} href="#api0">
              API
            </a>
            <a className={id === "exemplos" ? "on" : ""} href="#exemplos">
              Exemplos
            </a>
          </nav>
          <button
            ref={searchButton}
            className="search"
            aria-label="Buscar"
            onClick={search}
          >
            <Search />
            <span>Buscar no guia...</span>
            <kbd>{navigator.userAgent.includes("Mac") ? "⌘" : "Ctrl"} K</kbd>
          </button>
          <button
            aria-label={light ? "Ativar tema escuro" : "Ativar tema claro"}
            aria-pressed={light}
            onClick={() => theme(!light)}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a className="git" href={repo} aria-label="GitHub do Orca">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.66-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13 1 1.68 2.6 1.2 3.22.92.1-.72.38-1.2.7-1.48-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .93-.3 3.03 1.12a10.6 10.6 0 0 1 5.5 0c2.1-1.42 3.02-1.12 3.02-1.12.61 1.51.23 2.63.12 2.91.7.77 1.13 1.75 1.13 2.95 0 4.23-2.58 5.16-5.03 5.43.4.34.75 1.01.75 2.04v3.03c0 .29.2.64.76.53A11 11 0 0 0 12 1" />
            </svg>
          </a>
          <button
            ref={menuButton}
            className="mobile"
            aria-controls="mobile-navigation"
            aria-expanded={menu}
            aria-label={menu ? "Fechar menu" : "Abrir menu"}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <div className={home ? "" : "wrap layout"}>
        {(!home || menu) && (
          <aside
            id="mobile-navigation"
            aria-label="Navegação principal"
            className={menu ? "open" : ""}
            ref={menuPanel}
          >
            <a href="#">Início</a>
            <small>PRIMEIROS PASSOS</small>
            {nav(links.slice(0, 3))}
            <small>DESENVOLVIMENTO</small>
            {nav(links.slice(3, pages.length))}
            <small>REFERÊNCIA DA API</small>
            {groups.map((g) => (
              <details key={g + id} open={topic?.group === g}>
                <summary>{g}</summary>
                {nav(topics.filter((_, i) => api[i].group === g))}
              </details>
            ))}
            {!!stars.length && (
              <>
                <small>FAVORITOS</small>
                {list(stars)}
              </>
            )}
            <small>
              PROGRESSO · {done.filter((k) => !k.includes(":")).length}/
              {pages.length}
            </small>
            <progress
              value={done.filter((k) => !k.includes(":")).length}
              max={pages.length}
            />
          </aside>
        )}
        {home ? (
          <Home />
        ) : (
          <>
            <main className="doc">
              <div className="tools">
                <small>{topic ? "API / " + topic.group : "MANUAL"}</small>
                <Clip />
                <button
                  aria-label="Favoritar"
                  onClick={() => star(swap(stars, id))}
                >
                  <Bookmark
                    fill={stars.includes(id) ? "currentColor" : "none"}
                  />
                </button>
              </div>
              <h1>{links[idx][1]}</h1>
              <p className="lead">{page?.[2] ?? topic.note}</p>
              {page?.[3].some((s) => s[3]) && (
                <div className="tabs">
                  {["macOS", "Windows"].map((v) => (
                    <button
                      key={v}
                      className={os === v ? "active" : ""}
                      onClick={() => system(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              )}
              {page?.[3].map(([name, body, code, win, winBody], i) => {
                const text = os === "Windows" && winBody ? winBody : body;
                const value = os === "Windows" && win ? win : code;
                const k = id + ":" + os + i;
                return (
                  <section key={i} id={"a" + i}>
                    <h2>{name}</h2>
                    <p>
                      {text.split(/(\[.*?\]\(.*?\))/g).map((piece, j) => {
                        const m = piece.match(/^\[(.*?)\]\((.*?)\)$/);
                        return m ? (
                          <a key={j} href={m[2]}>
                            {m[1]}
                          </a>
                        ) : (
                          piece
                        );
                      })}
                    </p>
                    {id === "visao" && i === 1 && <Flow />}
                    {value && <Code value={value} />}
                    {id === "instalacao" && (
                      <label>
                        <input
                          type="checkbox"
                          checked={done.includes(k)}
                          onChange={() => save(swap(done, k))}
                        />{" "}
                        Etapa concluída
                      </label>
                    )}
                  </section>
                );
              })}
              {topic && (
                <>
                  <input
                    className="filter"
                    value={filter}
                    placeholder="Filtrar declarações nesta seção"
                    onChange={(e) => find(e.target.value)}
                  />
                  <p className="note">
                    Assinaturas de referência. Macros e tipos abreviados podem
                    estar incompletos. Confira os{" "}
                    <a href={repo + "/tree/main/src"}>cabeçalhos do SDK</a>{" "}
                    antes de compilar.
                  </p>
                  {!topic.items.some((v) =>
                    v.toLowerCase().includes(filter.toLowerCase()),
                  ) && <p>Nenhuma declaração encontrada.</p>}
                  {topic.items.map(
                    (v, i) =>
                      v.toLowerCase().includes(filter.toLowerCase()) && (
                        <section id={"a" + i} key={i}>
                          {/oc_ui_attribute|oc_file_copy_flags|oc_io_op_enum|\(\(|oc_file_listdir\(/.test(
                            v,
                          ) && (
                            <a href="#ajuda/3">
                              <TriangleAlert /> Ver observações da referência
                            </a>
                          )}
                          <Note value={v} />
                          <Code value={v} />
                        </section>
                      ),
                  )}
                </>
              )}
              {id === "primeiro" && <Quiz />}
              {page && (
                <button
                  className="secondary finish"
                  onClick={() => save(swap(done, id))}
                >
                  <Check />
                  {done.includes(id)
                    ? "Concluído · Desfazer"
                    : "Marcar como concluído"}
                </button>
              )}
              <div className="pager">
                <a href={"#" + (links[idx - 1]?.[0] ?? "")}>
                  <ArrowLeft />
                  {links[idx - 1]?.[1] ?? "Início"}
                </a>
                {links[idx + 1] && (
                  <a href={"#" + links[idx + 1][0]}>
                    {links[idx + 1][1]}
                    <ArrowRight />
                  </a>
                )}
              </div>
            </main>
            <div className="toc">
              <small>{page ? "NESTA PÁGINA" : "NESTE MÓDULO"}</small>
              {page
                ? page[3].map(([name], i) => (
                    <a href={"#" + id + "/" + i} key={i}>
                      {name}
                    </a>
                  ))
                : nav(topics.filter((_, i) => api[i].group === topic.group))}
            </div>
          </>
        )}
      </div>
      <footer>
        <div className="wrap">
          Este é um guia gratuito, sem fins comerciais, desenvolvido por{" "}
          <strong>@rodrigosilvacio</strong>.<br />
          Guia independente baseado na documentação do{" "}
          <a href={repo}>projeto Orca</a>.
        </div>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="search-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onClose={() => searchButton.current?.focus()}
      >
        <h2 id="search-title" className="sr-only">
          Busca no guia
        </h2>
        <div className="tools">
          <Search />
          <label className="sr-only" htmlFor="search-input">
            Buscar páginas, comandos e funções
          </label>
          <input
            id="search-input"
            autoFocus
            placeholder="Buscar páginas, comandos e funções"
            value={q}
            onChange={(e) => query(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results.length) {
                location.hash = results[0].id;
                dialog.current?.close();
              }
            }}
          />
          <button aria-label="Fechar" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {status}
        </p>
        <div
          className="results"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) dialog.current?.close();
          }}
        >
          {q.trim() ? (
            results.length ? (
              results.map((r) => (
                <a key={r.id} href={"#" + r.id}>
                  <b>{r.name}</b>
                  {r.title}
                  <ChevronRight />
                </a>
              ))
            ) : (
              "Nenhum resultado. Experimente “Canvas”."
            )
          ) : (
            <>
              {!!stars.length && (
                <>
                  <small>FAVORITOS</small>
                  {list(stars)}
                </>
              )}
              {!!history.length && (
                <>
                  <small>RECENTES</small>
                  {list(history)}
                </>
              )}
              <small>ATALHOS</small>
              {nav([links[1], links[2], topics[12], links[9]])}
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
