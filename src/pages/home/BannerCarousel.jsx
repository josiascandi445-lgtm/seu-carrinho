import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cx } from '../../utils/cx';
import { haptics } from '../../services/haptics';
import styles from './BannerCarousel.module.css';

// Banner promocional com deslize. banner: { id, variant: 'lime'|'ink'|'soft', badge, title, cta, image, action }
export function BannerCarousel({ banners, onAction }) {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el?.clientWidth) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    setIndex((prev) => (prev === next ? prev : next));
  };

  return (
    <div>
      <div ref={trackRef} className={styles.track} onScroll={handleScroll}>
        {banners.map((banner) => (
          <div className={styles.page} key={banner.id}>
            <div className={cx(styles.slide, styles[banner.variant ?? 'lime'])}>
              <div className={styles.copy}>
                <span className={styles.badge}>{banner.badge}</span>
                <h3 className={styles.title}>{banner.title}</h3>
                <button
                  type="button"
                  className={styles.cta}
                  onClick={() => {
                    haptics.tap();
                    onAction(banner);
                  }}
                >
                  {banner.cta}
                  <span className={styles.arrow}>
                    <ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
                  </span>
                </button>
              </div>
              {banner.image && <img className={styles.art} src={banner.image} alt="" draggable={false} />}
            </div>
          </div>
        ))}
      </div>
      {banners.length > 1 && (
        <div className={styles.dots} aria-hidden="true">
          {banners.map((banner, i) => (
            <span key={banner.id} className={cx(styles.dot, i === index && styles.dotActive)} />
          ))}
        </div>
      )}
    </div>
  );
}
