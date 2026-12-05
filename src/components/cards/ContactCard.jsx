import { useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import Button from '../ui/Button';
import { useUI } from '../../context/UIContext';

/** Kanal simgesinin zemini: her kanal kendi tanıdık rengiyle görünür. */
const BADGES = {
  whatsapp: 'bg-[#25d366] text-white shadow-[0_10px_30px_-10px_rgb(37_211_102/0.6)]',
  email: 'bg-accent text-white shadow-[0_10px_30px_-10px_rgb(124_58_237/0.7)]',
  instagram:
    'bg-[linear-gradient(135deg,#feda75_0%,#fa7e1e_25%,#d62976_55%,#962fbf_80%,#4f5bd5_100%)] text-white shadow-[0_10px_30px_-10px_rgb(214_41_118/0.6)]',
};

/**
 * İletişim kartı: renkli kanal simgesi, kanal adı, adres ve altta eylem düğmesi. E-posta adresinin
 * yanında kopyala düğmesi durur; kopyalanınca kısa süre onay işareti görünür. `compact` (açılır pencere)
 * simgeyi, metni ve düğmeyi tek satıra dizer.
 */
export default function ContactCard({ channel, compact = false }) {
  const { id, label, value, url, icon, action, copyable, external } = channel;
  const { showToast } = useUI();
  const [copied, setCopied] = useState(false);
  const linkProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  /** Pano API'si engelliyse (eski tarayıcı, güvensiz bağlam) geçici bir alanla kopyalamayı dener. */
  function copyFallback() {
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
    }
  }

  async function copy() {
    let ok = true;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      ok = copyFallback();
    }
    setCopied(ok);
    showToast(ok ? `${label} adresi kopyalandı.` : 'Kopyalanamadı; adresi seçip elle kopyalayabilirsiniz.');
  }

  const button = (
    <Button
      href={url}
      variant="secondary"
      size={compact ? 'sm' : 'md'}
      icon={external ? 'arrow-up-right' : 'arrow-right'}
      className={compact ? 'w-full justify-center sm:w-auto' : 'w-full justify-center'}
      {...linkProps}
    >
      {action}
    </Button>
  );

  const copyButton = copyable && (
    <button
      type="button"
      onClick={copy}
      aria-label={`${label} adresini kopyala`}
      title="Kopyala"
      className="grid size-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Icon name={copied ? 'check' : 'copy'} className={`size-4 ${copied ? 'text-accent-light' : ''}`} strokeWidth={2} />
    </button>
  );

  const badge = BADGES[id] ?? BADGES.email;

  if (compact) {
    return (
      <div className="flex flex-col gap-4 rounded-lg border border-line bg-ink-soft p-4 transition-colors hover:border-line-accent sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${badge}`}>
            <Icon name={icon} className="size-6" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted">{label}</p>
            <div className="flex items-center gap-1">
              <p className="min-w-0 font-bold break-words text-heading">{value}</p>
              {copyButton}
            </div>
          </div>
        </div>
        {button}
      </div>
    );
  }

  return (
    <div className="spotlight group flex h-full flex-col rounded-lg border border-line bg-ink-soft p-5 transition-colors hover:border-line-accent sm:p-7">
      <span className={`grid size-14 place-items-center rounded-2xl ${badge}`}>
        <Icon name={icon} className="size-7" strokeWidth={1.8} />
      </span>

      <p className="mt-5 text-sm font-semibold text-muted sm:mt-6">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        {/* Uzun e-posta adresi dar kartta kırpılmasın, gerekirse alt satıra taşsın */}
        <p className="min-w-0 text-lg font-bold break-words text-heading">{value}</p>
        {copyButton}
      </div>

      <div className="mt-auto pt-5 sm:pt-7">{button}</div>
    </div>
  );
}
