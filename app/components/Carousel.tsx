'use client'
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface Slide {
    src: string;
    alt: string;
    caption: string;
}

/**
 * Image slider: arrow buttons, dots, ←/→ keys and swiping on touch screens.
 * Clicking or tapping a picture shows it full size over the whole screen.
 */
export default function Carousel({ slides }: { slides: Slide[] }) {
    const [index, setIndex] = useState(0);
    const [zoomed, setZoomed] = useState(false);
    const swipe = useRef<number | null>(null);
    const figure = useRef<HTMLElement>(null);
    if (!slides.length) return null;

    const count = slides.length;
    const wrap = (i: number) => (i + count) % count;
    const go = (i: number) => setIndex(wrap(i));
    const step = (d: number) => setIndex((i) => wrap(i + d));
    const slide = slides[index];

    return (
        <figure
            ref={figure}
            className="page-carousel"
            role="group"
            aria-roledescription="Karussell"
            aria-label={`Bild ${index + 1} von ${count}`}
            tabIndex={0}
            onKeyDown={(e) => {
                if (zoomed) return; // the full-size view handles its own keys
                if (e.key === 'Enter') setZoomed(true);
                if (e.key === 'ArrowLeft') step(-1);
                if (e.key === 'ArrowRight') step(1);
            }}
        >
            <div
                className="page-carousel-stage"
                onPointerDown={(e) => { swipe.current = e.clientX; }}
                onPointerUp={(e) => {
                    if (swipe.current === null) return;
                    const dx = e.clientX - swipe.current;
                    swipe.current = null;
                    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
                    // A tap on the picture itself (not a swipe, not an arrow) opens the full-size view.
                    else if (Math.abs(dx) < 8 && e.target instanceof HTMLImageElement) setZoomed(true);
                }}
                onPointerCancel={() => { swipe.current = null; }}
            >
                <div className="page-carousel-track" style={{ transform: `translateX(-${index * 100}%)` }}>
                    {slides.map((s, i) => (
                        // eslint-disable-next-line @next/next/no-img-element -- static export
                        <img key={i} src={s.src} alt={s.alt} title="Klicken zum Vergrößern" draggable={false} aria-hidden={i !== index} />
                    ))}
                </div>
                {count > 1 && (
                    <>
                        <button className="page-carousel-arrow is-prev" aria-label="Vorheriges Bild" onClick={() => step(-1)}>‹</button>
                        <button className="page-carousel-arrow is-next" aria-label="Nächstes Bild" onClick={() => step(1)}>›</button>
                    </>
                )}
            </div>
            <figcaption>
                <span>{slide.caption}</span>
                {count > 1 && (
                    <span className="page-carousel-dots">
                        {slides.map((_, i) => (
                            <button
                                key={i}
                                className={i === index ? 'is-active' : ''}
                                aria-label={`Bild ${i + 1}`}
                                aria-current={i === index}
                                onClick={() => go(i)}
                            />
                        ))}
                    </span>
                )}
            </figcaption>
            {zoomed && (
                <Lightbox
                    slide={slide}
                    label={`Bild ${index + 1} von ${count}`}
                    onStep={count > 1 ? step : undefined}
                    onClose={() => {
                        setZoomed(false);
                        figure.current?.focus();
                    }}
                />
            )}
        </figure>
    );
}

/** Full-size view of one picture, on top of everything (rendered into <body>). */
export function Lightbox({ slide, label, onStep, onClose }: {
    slide: Slide;
    label: string;
    onStep?: (d: number) => void;
    onClose: () => void;
}) {
    const closeButton = useRef<HTMLButtonElement>(null);
    const swipe = useRef<number | null>(null);

    useEffect(() => {
        closeButton.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowLeft') onStep?.(-1);
            if (e.key === 'ArrowRight') onStep?.(1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, onStep]);

    return createPortal(
        <div
            className="page-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onPointerDown={(e) => { swipe.current = e.clientX; }}
            onPointerUp={(e) => {
                if (swipe.current === null) return;
                const dx = e.clientX - swipe.current;
                swipe.current = null;
                if (onStep && Math.abs(dx) > 40) onStep(dx < 0 ? 1 : -1);
                // A tap anywhere except the buttons closes the view.
                else if (Math.abs(dx) < 8 && !(e.target as HTMLElement).closest('button')) onClose();
            }}
            onPointerCancel={() => { swipe.current = null; }}
        >
            {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
            <img src={slide.src} alt={slide.alt} draggable={false} />
            {slide.caption && <p className="page-lightbox-caption">{slide.caption}</p>}
            <button ref={closeButton} className="page-lightbox-close" aria-label="Schließen" onClick={onClose}>✕</button>
            {onStep && (
                <>
                    <button className="page-carousel-arrow is-prev" aria-label="Vorheriges Bild" onClick={() => onStep(-1)}>‹</button>
                    <button className="page-carousel-arrow is-next" aria-label="Nächstes Bild" onClick={() => onStep(1)}>›</button>
                </>
            )}
        </div>,
        document.body,
    );
}
