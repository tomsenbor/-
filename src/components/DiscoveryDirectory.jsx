import Link from 'next/link';
import styles from './DiscoveryDirectory.module.css';

export function DiscoveryDirectory({ eyebrow, title, description, links, compact = false }) {
  return (
    <nav className={`${styles.directory} ${compact ? styles.compact : ''}`} aria-label={title}>
      <div className={styles.heading}>
        <p>{eyebrow}</p>
        <h2>{title}</h2>
        <span>{description}</span>
      </div>
      <div className={styles.grid}>
        {links.map((link) => (
          <Link href={link.href} key={link.href} className={styles.link}>
            <span className={styles.linkCopy}>
              <strong>{link.label}</strong>
              {!compact ? <small>{link.description}</small> : null}
            </span>
            {typeof link.count === 'number' ? <em>{link.count} 篇</em> : null}
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
