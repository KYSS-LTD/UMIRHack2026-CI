import { formatBytes } from "../../lib/format";
import { Icon } from "../../ui/Icon";

interface Props {
  file: File | null;
  preview: string | null;
  busy: boolean;
  maxMb: number;
  onCamera: () => void;
  onFile: () => void;
  onQuestion: () => void;
  onSay: (text: string) => void;
  onPreview: () => void;
  onRemove: () => void;
  onCheck: () => void;
  onExample?: () => void;
}

export function MobileStart(p: Props) {
  if (p.file) return (
    <div className="mobile-start mobile-review">
      <div className="mobile-intro">
        <p className="eyebrow">Перед проверкой</p>
        <h1>Документ добавлен</h1>
        <p>Убедитесь, что весь лист в кадре и текст хорошо виден.</p>
      </div>
      <button type="button" className="mobile-file-preview" onClick={p.onPreview} aria-label="Открыть документ на весь экран">
        {p.preview ? <img src={p.preview} alt="Предпросмотр документа" /> : <Icon name="doc" size={56} />}
        <span><Icon name="zoomIn" size={16} /> Посмотреть ближе</span>
      </button>
      <div className="mobile-file-info"><Icon name="doc" /><div><strong>{p.file.name}</strong><small>{formatBytes(p.file.size)}</small></div><button type="button" className="icon-btn" onClick={p.onRemove} aria-label="Отменить выбор документа"><Icon name="x" /></button></div>
      <button type="button" className="btn primary mobile-check" disabled={p.busy} onClick={p.onCheck}><Icon name="check" />Проверить документ</button>
      <p className="mobile-note">Можно добавить вопрос в поле внизу — отвечу с учётом документа.</p>
    </div>
  );

  return (
    <div className="mobile-start">
      <div className="mobile-intro">
        <p className="eyebrow">Цифровой секретарь</p>
        <h1>Покажите документ — получите <em>ответ со ссылкой на пункт</em></h1>
        <p>Справки, заявления и правила. Всё разберём по порядку.</p>
      </div>
      <section className="mobile-upload" aria-label="Проверить документ">
        <div className="mobile-upload-title">
          <div className="mobile-upload-copy"><span className="mobile-case-no">I / Проверка</span><h2>Положите документ<br />на стол</h2><p>Фото, скан или PDF до {p.maxMb} МБ</p></div>
          <div className="mobile-paper-scene" aria-hidden="true"><div className="sheets"><span className="sheet s1" /><span className="sheet s2" /><span className="sheet s3"><i /><i /><i /><i className="short" /></span></div><i className="mobile-scanner-line" /><span className="mobile-mini-seal"><Icon name="check" size={16} /></span></div>
        </div>
        <button type="button" className="btn primary" onClick={p.onCamera} disabled={p.busy}><Icon name="camera" size={21} />Сфотографировать</button>
        <button type="button" className="btn mobile-upload-file" onClick={p.onFile} disabled={p.busy}><Icon name="attach" size={19} />Выбрать из файлов</button>
        <ol className="mobile-ledger" aria-label="Этапы проверки"><li><i>I</i>Читаю</li><li><i>II</i>Проверяю</li><li><i>III</i>Отвечаю</li></ol>
      </section>
      <button type="button" className="mobile-question-card" onClick={p.onQuestion}><span className="mobile-action-icon"><Icon name="chat" size={22} /></span><span><strong>Задать вопрос</strong><small>По документу или Положению</small></span><Icon name="chevronRight" /></button>
      <section className="mobile-forms" aria-label="Помощь с заявлением">
        <h2>Помочь с заявлением</h2>
        <div><button type="button" onClick={() => p.onSay("Я хочу перевестись")} disabled={p.busy}><i aria-hidden="true">II</i><span>Перевестись</span><Icon name="chevronRight" size={15} /></button><button type="button" onClick={() => p.onSay("Как к вам поступить?")} disabled={p.busy}><i aria-hidden="true">III</i><span>Поступить</span><Icon name="chevronRight" size={15} /></button></div>
      </section>
      {p.onExample && <button type="button" className="mobile-example" onClick={p.onExample} disabled={p.busy}><Icon name="eye" size={17} />Посмотреть пример проверки<Icon name="arrowRight" size={15} /></button>}
      <p className="mobile-note">Оценка предварительная. Окончательное решение — за сотрудником деканата.</p>
    </div>
  );
}
