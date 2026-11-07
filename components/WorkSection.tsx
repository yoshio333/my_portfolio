'use client';

import { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { useInView } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { CONTENT, CARD_PALETTE, Lang } from '@/lib/content';
import { useIsMobile } from '@/hooks/useIsMobile';
import { shouldSkipAnim } from '@/hooks/useAnimOnce';

const CONTACT_MAILTO = 'mailto:y-nishinobu@soitgoes.page?subject=ポートフォリオサイトからの連絡&body=西信様%0Aポートフォリオサイトを見て連絡をしました。%0A%0A';

type Props = { lang: Lang };

export default function WorkSection({ lang }: Props) {
  const h = CONTENT.work.header[lang];
  const cards = CONTENT.work.cards.filter(c => !('archived' in c && c.archived));
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  const isMobile = useIsMobile();

  return (
    <section
      id="work"
      ref={ref}
      style={{
        width: '100%',
        padding: isMobile ? '60px 24px' : '120px 80px',
        backgroundColor: '#F5F5F0',
        position: 'relative',
      }}
    >
      {/* Header */}
      <div
        style={{
          marginBottom: isMobile ? '40px' : '80px',
          opacity: inView ? 1 : 0,
          transform: inView ? 'none' : 'translateY(24px)',
          transition: 'opacity 0.5s ease-out, transform 0.5s ease-out',
        }}
      >
        <h2 style={{
          fontSize: 'clamp(2.4rem, 10vw, 5.5rem)',
          fontWeight: 900,
          lineHeight: 0.88,
          letterSpacing: '-0.05em',
          textTransform: 'uppercase',
          color: '#000000',
          marginBottom: '24px',
        }}>
          {h.h2Line1}<br />{h.h2Line2}
        </h2>
        <p style={{
          fontSize: '1rem',
          lineHeight: 1.7,
          color: 'rgba(0,0,0,0.55)',
          maxWidth: '520px',
          borderLeft: '3px solid rgba(0,0,0,0.2)',
          paddingLeft: '16px',
        }}>
          {h.sub}
        </p>
      </div>

      {/* Cards grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
        border: '2px solid #000000',
      }}>
        {cards.map((card, i) => (
          <WorkCard
            key={card.slug}
            card={card}
            lang={lang}
            index={i}
            inView={inView}
            isMobile={isMobile}
            total={cards.length}
          />
        ))}
      </div>

      {/* Archive CTA */}
      <div
        style={{
          marginTop: '48px',
          textAlign: 'center',
          opacity: inView ? 1 : 0,
          transition: 'opacity 0.5s ease-out 0.5s',
        }}
      >
        <Link
          href="/work"
          className="brutal-shadow"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: '#FFFFFF',
            color: '#000000',
            fontFamily: 'var(--font-space-mono)',
            fontSize: '0.78rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            padding: '12px 28px',
            border: '2px solid #000000',
            textDecoration: 'none',
          }}
        >
          {CONTENT.work.archiveCta[lang]} →
        </Link>
      </div>
    </section>
  );
}

function WorkCard({
  card,
  lang,
  index,
  inView,
  isMobile,
  total,
}: {
  card: (typeof CONTENT.work.cards)[number];
  lang: Lang;
  index: number;
  inView: boolean;
  isMobile: boolean;
  total: number;
}) {
  const [hovered, setHovered] = useState(false);
  const [entered, setEntered] = useState(false);

  const imgSrc = 'imgSrc' in card && card.imgSrc ? card.imgSrc : null;
  const pal = CARD_PALETTE[index % CARD_PALETTE.length];

  // ─── 戻り訪問: フェードインをスキップ（ペイント前に確定）─
  useLayoutEffect(() => {
    if (shouldSkipAnim()) setEntered(true);
  }, []);

  // ─── フェードイン（section inView で起動、index で stagger）──────
  useEffect(() => {
    if (inView && !entered) setEntered(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const delay = `${0.1 + index * 0.12}s`;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: entered ? 1 : 0,
        transform: entered ? 'none' : 'translateY(40px)',
        transitionProperty: 'opacity, transform',
        transitionDuration: '0.6s',
        transitionTimingFunction: 'ease-out',
        transitionDelay: delay,
        borderRight: !isMobile && index % 3 !== 2 ? '2px solid #000000' : 'none',
        borderBottom: isMobile
          ? (index < total - 1 ? '2px solid #000000' : 'none')
          : (Math.floor(index / 3) < Math.floor((total - 1) / 3) ? '2px solid #000000' : 'none'),
        backgroundColor: pal.bg,
        color: pal.textColor,
        padding: isMobile ? '28px 24px' : '36px 32px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        cursor: 'default',
      }}
    >
      {/* Tag + year — always stacked */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', marginBottom: '24px', gap: '6px' }}>
        <span style={{
          fontFamily: 'var(--font-space-mono)',
          fontSize: '0.72rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          backgroundColor: pal.tagBg,
          color: pal.tagColor,
          border: `1px solid ${pal.tagBorder}`,
          padding: '3px 10px',
        }}>
          {card.tag[lang]}
        </span>
        <span style={{
          fontFamily: 'var(--font-space-mono)',
          fontSize: '0.72rem',
          color: pal.textColor,
          opacity: 0.9,
        }}>
          {card.year[lang]}
        </span>
      </div>

      {/* Photo slot */}
      <Link href={`/work/${card.slug}`} style={{ display: 'block', textDecoration: 'none', marginBottom: '24px', flexShrink: 0 }}>
      <div style={{
        width: '100%',
        height: isMobile ? '200px' : '160px',
        border: '2px solid rgba(0,0,0,0.25)',
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: 'rgba(0,0,0,0.08)',
        cursor: 'pointer',
      }}>
        {imgSrc ? (
          <>
            <Image
              src={imgSrc}
              alt={String((card as any).imgAlt || card.title[lang])}
              fill
              style={{
                objectFit: 'cover',
                zIndex: 1,
              }}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 400px"
            />
          </>
        ) : (
          // 写真なし: プレースホルダー
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px',
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="5" width="18" height="14" rx="1" stroke={pal.textColor} strokeWidth="1.2" strokeOpacity="0.35"/>
              <circle cx="12" cy="12" r="3" stroke={pal.textColor} strokeWidth="1.2" strokeOpacity="0.35"/>
              <path d="M3 17 L7 13 L10 16 L13 12 L21 17" stroke={pal.textColor} strokeWidth="1" strokeOpacity="0.2"/>
            </svg>
            <span style={{
              fontFamily: 'var(--font-space-mono)',
              fontSize: '0.48rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: pal.textColor,
              opacity: 0.3,
            }}>
              Add Photo
            </span>
          </div>
        )}
      </div>
      </Link>

      {/* Title */}
      <h3 style={{
        fontSize: 'clamp(1.4rem, 5vw, 1.9rem)',
        fontWeight: 900,
        lineHeight: 1,
        letterSpacing: '-0.04em',
        textTransform: (card as any).caseSensitiveTitle ? 'none' : 'uppercase',
        marginBottom: '16px',
        textShadow: pal.textColor === '#FFFFFF' ? '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000' : 'none',
      }}>
        {card.title[lang]}
      </h3>

      {/* Description */}
      <div style={{
        backgroundColor: pal.descBg,
        color: pal.descText,
        padding: '14px',
        fontSize: '0.95rem',
        lineHeight: 1.65,
        border: '2px solid rgba(0,0,0,0.15)',
        marginBottom: '16px',
        flexGrow: 1,
        minHeight: '90px',
      }}>
        {card.desc[lang]}
      </div>

      {/* Arrow link */}
      <Link
        href={`/work/${card.slug}`}
        style={{
          width: '40px',
          height: '40px',
          backgroundColor: pal.arrowBg,
          color: pal.arrowColor,
          border: '2px solid #000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.1rem',
          fontWeight: 700,
          alignSelf: 'flex-end',
          transform: (!isMobile && hovered) ? 'scale(1.25)' : 'none',
          transition: 'transform 0.2s',
          textDecoration: 'none',
          flexShrink: 0,
        }}
      >
        →
      </Link>
    </div>
  );
}
