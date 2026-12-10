import { useEffect, useId, useRef, useState } from "react";
import { useNavScroll } from "../hooks/useNavScroll";
import { PHONE_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import type { Theme } from "../hooks/useTheme";
import { useActivity } from "../lib/activity";
import { emit } from "../lib/bus";
import { pct } from "../lib/format";
import type { AccountUser } from "../types";
import { Icon, type IconName } from "../ui/Icon";
import { Logo } from "../ui/Logo";

export type Route = "check" | "rules" | "status" | "account";

const TABS: { id: Route; title: string }[] = [
  { id: "check", title: "Стол" },
  { id: "rules", title: "Положение" },
];

const THEMES: { id: Theme; label: string; short: string; icon: IconName }[] = [
  { id: "system", label: "Как в системе", short: "Авто", icon: "system" },
  { id: "light", label: "Светлая", short: "Светлая", icon: "sun" },
  { id: "dark", label: "Тёмная", short: "Тёмная", icon: "moon" },
];

interface Props {
  route: Route;
  onRoute: (r: Route) => void;
  theme: Theme;
  onThemeSet: (t: Theme) => void;
  onPalette: () => void;
  onHelp: () => void;
  /** «?»: пошаговые подсказки; tourNew — подсказками ещё не пользовались (на кнопке точка) */
  onTour?: () => void;
  tourNew?: boolean;
  /** сотрудник вошёл: в переключателе появляется «Сотрудникам» (как «Стол декана | Сотрудникам» на странице сотрудников) */
  staff?: boolean;
  /** необязательный аккаунт (вход через Telegram); без свойства в панели нет ничего, связанного со входом */
  account?: { user: AccountUser | null; canLogin: boolean; onLogin: () => void; onLogout: () => void };
}

type AccountProps = NonNullable<Props["account"]>;

function ThemeSwitch({ theme, onSet }: { theme: Theme; onSet: (t: Theme) => void }) {
  const index = Math.max(0, THEMES.findIndex((t) => t.id === theme));
  return (
    <div className="theme-switch" role="radiogroup" aria-label="Тема оформления" style={{ ["--i" as string]: index }}>
      <span className="ts-thumb" aria-hidden="true" />
      {THEMES.map((t) => (
        <button key={t.id} type="button" role="radio" aria-checked={t.id === theme} aria-label={`Тема: ${t.label}`} title={t.label} className={t.id === theme ? "on" : ""} onClick={() => onSet(t.id)}>
          <Icon name={t.icon} size={15} />
          <span>{t.short}</span>
        </button>
      ))}
    </div>
  );
}

/** Одно меню вместо россыпи кнопок: тема, горячие клавиши, удаление данных и вход для сотрудников. */
function Menu({ theme, onThemeSet, onHelp, onForget, account, mobile, onTour }: { theme: Theme; onThemeSet: (t: Theme) => void; onHelp: () => void; onForget: () => void; account?: AccountProps; mobile: boolean; onTour?: () => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => (document.removeEventListener("pointerdown", onDown), document.removeEventListener("keydown", onKey));
  }, [open]);

  const act = (fn: () => void) => () => (setOpen(false), fn());

  return (
    <div className="nav-menu" ref={root}>
      <button type="button" className="round-btn menu-btn" aria-expanded={open} aria-controls={panelId} aria-label="Меню" title="Меню" onClick={() => setOpen((o) => !o)}>
        <span className="menu-lines" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
      <div className="menu-panel" id={panelId} role="group" aria-label="Меню" data-open={open} inert={!open}>
        <section className="menu-sec">
          <p className="eyebrow">Оформление</p>
          <ThemeSwitch theme={theme} onSet={onThemeSet} />
        </section>
        <section className="menu-sec menu-actions">
          {account?.user && (
            <>
              <a href="#/account" onClick={() => setOpen(false)}>
                <Icon name="user" size={16} />
                <span>{account.user.name}</span>
                <Icon name="arrowRight" size={14} className="menu-go" />
              </a>
              <button type="button" onClick={act(account.onLogout)}>
                <Icon name="logout" size={16} />
                <span>Выйти</span>
              </button>
            </>
          )}
          {account && !account.user && account.canLogin && (
            <button type="button" onClick={act(account.onLogin)}>
              <Icon name="telegram" size={16} />
              <span>Войти через Telegram</span>
            </button>
          )}
          {mobile && onTour && <button type="button" onClick={act(onTour)}><Icon name="question" size={16} /><span>Как пользоваться</span></button>}
          {!mobile && <button type="button" onClick={act(onHelp)}>
            <Icon name="keyboard" size={16} />
            <span>Горячие клавиши</span>
            <kbd>?</kbd>
          </button>}
          <button type="button" className="danger" onClick={act(onForget)}>
            <Icon name="trash" size={16} />
            <span>Удалить мои данные</span>
          </button>
          <a href="#/status" onClick={() => setOpen(false)}>
            <Icon name="inbox" size={16} />
            <span>Статус обращения</span>
            <Icon name="arrowRight" size={14} className="menu-go" />
          </a>
          <a href="/admin" onClick={() => setOpen(false)}>
            <Icon name="key" size={16} />
            <span>Вход для сотрудников</span>
            <Icon name="arrowRight" size={14} className="menu-go" />
          </a>
        </section>
      </div>
    </div>
  );
}

export function NavBar({ route, onRoute, theme, onThemeSet, onPalette, onHelp, onTour, tourNew = false, staff = false, account }: Props) {
  const mobile = useMediaQuery(PHONE_QUERY);
  const { hidden, compact } = useNavScroll();
  const activity = useActivity();
  const island = useRef<HTMLDivElement>(null);
  // удаление данных подтверждает стол: переходим на него и просим показать подтверждение
  const forget = () => {
    location.hash = "#/check";
    setTimeout(() => emit("forget"), 80);
  };

  // логотип: на стол и начать заново — чат очищается (с других страниц стол сначала открывается)
  const home = () => {
    onRoute("check");
    if (!mobile) setTimeout(() => emit("new-desk"), route === "check" ? 0 : 80);
  };

  // подсветка границы и «свет» следуют за курсором
  const onMove = (e: React.PointerEvent) => {
    const el = island.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <>
    <header className="nav" data-hidden={!mobile && hidden} data-compact={compact} data-busy={activity.busy}>
      <div className="island" ref={island} onPointerMove={onMove}>
        <a className="brand" href="#/check" onClick={home} aria-label={mobile ? "Онлайн-деканат — главная" : "Онлайн-деканат — на стол, чат очищается"} title={mobile ? "На главную" : "На стол и начать заново: чат очищается"}>
          <Logo size={36} />
          <span className="brand-text">
            <strong>Онлайн-деканат</strong>
            {activity.busy ? (
              <small className="brand-sub busy" key="busy" aria-live="polite">
                <i aria-hidden="true" />
                <span>{activity.label || "Проверяю"}</span>
                <b className="tabnum">{pct(activity.fraction)}%</b>
              </small>
            ) : (
              <small className="brand-sub" key="idle">
                цифровой секретарь
              </small>
            )}
          </span>
        </a>

        {!mobile && <nav className="switch" aria-label="Разделы">
          {TABS.map((t) => (
            <a key={t.id} href={`#/${t.id}`} aria-current={route === t.id ? "page" : undefined} onClick={() => onRoute(t.id)}>
              {t.title}
            </a>
          ))}
          {staff && (
            <a className="to-staff" href="/admin">
              Сотрудникам
            </a>
          )}
        </nav>}

        <div className="tools">
          {!mobile && account?.user && (
            <a className="acc-chip" href="#/account" aria-current={route === "account" ? "page" : undefined} aria-label={`Аккаунт: ${account.user.name}`} title={account.user.name} onClick={() => onRoute("account")}>
              {account.user.name.trim().charAt(0).toUpperCase() || "?"}
            </a>
          )}
          {!mobile && onTour && (
            <button type="button" className="round-btn tour-btn" onClick={onTour} aria-label="Подсказки: как пользоваться" title="Подсказки: как пользоваться" data-new={tourNew || undefined}>
              <Icon name="question" size={16} />
            </button>
          )}
          <button type="button" className="round-btn" onClick={onPalette} aria-label="Поиск и команды (Ctrl+K)" title="Поиск и команды (Ctrl+K)">
            <Icon name="search" size={16} />
          </button>
          <Menu theme={theme} onThemeSet={onThemeSet} onHelp={onHelp} onForget={forget} account={account} mobile={mobile} onTour={onTour} />
        </div>

        <div className="nav-progress" data-on={activity.busy} aria-hidden="true">
          <i style={{ ["--p" as string]: activity.fraction }} />
        </div>
      </div>
    </header>
    {mobile && <nav className="mobile-tabs" aria-label="Основная навигация">
      {([{id: "check", title: "Главная", icon: "home"}, {id: "rules", title: "Правила", icon: "book"}, {id: "status", title: "Обращения", icon: "inbox"}] as const).map(t => <a key={t.id} href={`#/${t.id}`} aria-current={route === t.id ? "page" : undefined} onClick={() => onRoute(t.id)}><Icon name={t.icon} size={22} /><span>{t.title}</span></a>)}
    </nav>}
    </>
  );
}
