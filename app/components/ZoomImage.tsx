'use client'
import { useRef, useState } from 'react';
import { Lightbox } from './Carousel';

/** A single picture on a page; clicking, tapping or pressing Enter shows it full size. */
export default function ZoomImage({ src, alt, caption }: { src: string; alt: string; caption: string }) {
    const [zoomed, setZoomed] = useState(false);
    const img = useRef<HTMLImageElement>(null);
    // A picture that is also a link keeps behaving like a link.
    const open = () => !img.current?.closest('a') && setZoomed(true);

    return (
        <figure className="page-figure">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
            <img
                ref={img}
                className="is-zoomable"
                src={src}
                alt={alt}
                title="Klicken zum Vergrößern"
                loading="lazy"
                tabIndex={0}
                onClick={open}
                onKeyDown={(e) => e.key === 'Enter' && open()}
            />
            {caption ? <figcaption>{caption}</figcaption> : null}
            {zoomed && (
                <Lightbox
                    slide={{ src, alt, caption }}
                    label={alt || 'Bild'}
                    onClose={() => {
                        setZoomed(false);
                        img.current?.focus();
                    }}
                />
            )}
        </figure>
    );
}
