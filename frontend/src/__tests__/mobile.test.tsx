import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Composer } from "../components/desk/Composer";
import { NavBar } from "../components/NavBar";
import { MobileStart } from "../components/desk/MobileStart";

const noop = () => {};

afterEach(() => vi.unstubAllGlobals());

it("keeps mobile navigation explicit and marks the active section", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: noop, removeEventListener: noop }));
  render(<NavBar route="status" onRoute={noop} theme="system" onThemeSet={noop} onPalette={noop} onHelp={noop} />);
  const nav = screen.getByRole("navigation", { name: "Основная навигация" });
  expect(within(nav).getAllByRole("link")).toHaveLength(3);
  expect(within(nav).getByRole("link", { name: "Обращения" })).toHaveAttribute("aria-current", "page");
  expect(screen.queryByRole("navigation", { name: "Разделы" })).not.toBeInTheDocument();
});

it("offers camera and file selection as separate mobile actions", async () => {
  const onCamera = vi.fn(), onFile = vi.fn(), onSay = vi.fn();
  render(<MobileStart file={null} preview={null} maxMb={25} busy={false} onCamera={onCamera} onFile={onFile} onSay={onSay} onQuestion={noop} onPreview={noop} onRemove={noop} onCheck={noop} />);
  await userEvent.click(screen.getByRole("button", { name: "Сфотографировать" }));
  await userEvent.click(screen.getByRole("button", { name: "Выбрать из файлов" }));
  await userEvent.click(screen.getByRole("button", { name: "Поступить" }));
  expect(onCamera).toHaveBeenCalledOnce();
  expect(onFile).toHaveBeenCalledOnce();
  expect(onSay).toHaveBeenCalledWith("Как к вам поступить?");
});

it("lets the phone keyboard insert a newline and sends only with the send action", async () => {
  const onSubmit = vi.fn();
  render(<Composer mobile file={null} question="Мой вопрос" docType="auto" types={[]} suggestions={[]} maxMb={25} busy={false} onFile={noop} onQuestion={noop} onDocType={noop} onSubmit={onSubmit} onCancel={noop} onError={noop} />);
  fireEvent.keyDown(screen.getByRole("textbox", { name: "Вопрос" }), { key: "Enter" });
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Проверить" }));
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(screen.getByTestId("dock-camera")).toHaveAttribute("capture", "environment");
  expect(screen.getByTestId("dock-file")).not.toHaveAttribute("capture");
});
