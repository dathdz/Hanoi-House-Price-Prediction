import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDown, ArrowRight, Calculator, ChartNoAxesColumnIncreasing, ChevronDown,
  ClipboardList, House, Info, LoaderCircle, MapPin, RotateCcw, TriangleAlert,
} from 'lucide-react';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '../css/style.css';
import hanoiHouses from '../assets/hanoi-houses.webp';
import { dimensionFields, locationFields } from './fields';

const priceFormat = new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function Hero() {
  return (
    <section className="hero" aria-labelledby="page-title">
      <img className="hero-photo" src={hanoiHouses} alt="" fetchPriority="high" />
      <div className="hero-copy">
        <p className="hero-location"><MapPin size={15} aria-hidden="true" /> Hà Nội, Việt Nam</p>
        <h1 id="page-title">Dự đoán giá nhà<br /><span>tại Hà Nội</span></h1>
        <p className="hero-description">Ước tính giá theo mét vuông dựa trên vị trí, diện tích và đặc điểm căn nhà.</p>
      </div>
    </section>
  );
}

function SelectField({ name, label, placeholder, options }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="control">
        <select id={name} name={name} defaultValue="" required>
          <option value="" disabled>{placeholder}</option>
          {options.map((option, index) => <option key={option} value={index}>{option}</option>)}
        </select>
        <ChevronDown className="control-end" size={17} aria-hidden="true" />
      </div>
    </div>
  );
}

function NumberField({ name, label, placeholder, min, max, step, unit, hint }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="control">
        <input id={name} name={name} type="number" placeholder={placeholder}
          inputMode={step === 'any' ? 'decimal' : 'numeric'} min={min} max={max}
          step={step} aria-describedby={`${name}-hint`} required />
        <span className="control-end unit" aria-hidden="true">{unit}</span>
      </div>
      <span className="field-hint" id={`${name}-hint`}>{hint}</span>
    </div>
  );
}

function Result({ result, panelRef }) {
  return (
    <section className="result panel" ref={panelRef} aria-labelledby="result-title">
      <div className="panel-heading">
        <span className="panel-icon"><ChartNoAxesColumnIncreasing size={21} aria-hidden="true" /></span>
        <h2 id="result-title">Kết quả dự đoán</h2>
      </div>
      <div className="result-display" role="status" aria-live="polite" aria-atomic="true">
        <div className={`result-content result-${result.status}`} key={result.status}>
          {result.status === 'success' && (
            <>
              <p className="result-label">Giá ước tính mỗi mét vuông</p>
              <p className="price">{priceFormat.format(result.price)}</p>
              <p className="price-unit">triệu đồng/m²</p>
            </>
          )}
          {result.status === 'pending' && (
            <>
              <LoaderCircle size={28} className="spinner" aria-hidden="true" />
              <p>Đang tính giá dự đoán…</p>
            </>
          )}
          {result.status === 'error' && (
            <>
              <TriangleAlert size={28} aria-hidden="true" />
              <p>Chưa thể tính giá</p>
              <small>Vui lòng thử lại sau ít phút.</small>
            </>
          )}
          {result.status === 'idle' && (
            <>
              <span className="empty-icon"><House size={29} strokeWidth={1.5} aria-hidden="true" /></span>
              <p>Chưa có kết quả</p>
              <small>Điền thông tin và chọn “Dự đoán giá”.</small>
            </>
          )}
        </div>
      </div>
      <p className="result-note"><Info size={15} aria-hidden="true" /> Kết quả từ mô hình chỉ mang tính tham khảo.</p>
    </section>
  );
}

function App() {
  const [result, setResult] = useState({ status: 'idle' });
  const resultPanel = useRef(null);
  const isPending = result.status === 'pending';

  useEffect(() => {
    if ((result.status === 'success' || result.status === 'error') &&
        window.matchMedia('(max-width: 760px)').matches) {
      resultPanel.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [result.status]);

  function clearResult() {
    if (result.status !== 'idle') setResult({ status: 'idle' });
  }

  async function predict(event) {
    event.preventDefault();
    if (isPending) return;

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      [...formData].map(([name, value]) => [name, Number(value)]),
    );
    setResult({ status: 'pending' });

    try {
      const response = await fetch('/server/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Prediction request failed');
      const { prediction } = await response.json();
      if (!Number.isFinite(prediction)) throw new Error('Invalid prediction');
      setResult({ status: 'success', price: prediction });
    } catch {
      setResult({ status: 'error' });
    }
  }

  return (
    <>
      <header className="site-header" id="top">
        <div className="frame header-inner">
          <a className="brand" href="#top">
            <span className="brand-icon"><House size={21} aria-hidden="true" /></span>
            Nhà Hà Nội
          </a>
          <a className="header-link" href="#estimate">Đến công cụ <ArrowDown size={15} aria-hidden="true" /></a>
        </div>
      </header>
      <main className="frame">
        <Hero />
        <div className="workspace">
          <section className="form-panel panel" id="estimate" aria-labelledby="form-title" tabIndex={-1}>
            <div className="panel-heading">
              <span className="panel-icon"><ClipboardList size={21} aria-hidden="true" /></span>
              <div>
                <h2 id="form-title">Thông tin căn nhà</h2>
                <p>Điền đầy đủ thông tin để nhận dự đoán.</p>
              </div>
            </div>
            <form onSubmit={predict} onChange={clearResult} onReset={clearResult}>
              <fieldset disabled={isPending} className="form-fields" aria-label="Thông tin căn nhà">
                {locationFields.map(field => <SelectField key={field.name} {...field} />)}
                {dimensionFields.map(field => <NumberField key={field.name} {...field} />)}
              </fieldset>
              <div className="form-actions">
                <button type="reset" className="reset-button" disabled={isPending}>
                  <RotateCcw size={16} aria-hidden="true" /> Nhập lại
                </button>
                <button type="submit" className="predict-button" disabled={isPending}>
                  {isPending ? <LoaderCircle className="spinner" size={19} aria-hidden="true" />
                    : <Calculator size={19} aria-hidden="true" />}
                  {isPending ? 'Đang dự đoán…' : 'Dự đoán giá'}
                  <ArrowRight className="button-arrow" size={18} aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>
          <Result result={result} panelRef={resultPanel} />
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
