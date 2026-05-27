'use client';

import React from 'react';

interface StadiumBillboardsProps {
  position: 'top' | 'bottom';
}

const NFT_IMAGES = [
  { src: '/nft-1.jpg', alt: 'NFT Billboard 1' },
  { src: '/nft-2.jpg', alt: 'NFT Billboard 2' },
  { src: '/nft-3.jpg', alt: 'NFT Billboard 3' },
  { src: '/nft-4.png', alt: 'NFT Billboard 4' },
  { src: '/nft-5.png', alt: 'NFT Billboard 5' },
  { src: '/nft-6.jpg', alt: 'NFT Billboard 6' },
];

// Duplicate the array for seamless infinite scrolling (12 images total)
const SCROLLING_IMAGES = [...NFT_IMAGES, ...NFT_IMAGES];

export default function StadiumBillboards({ position }: StadiumBillboardsProps) {
  return (
    <div
      className={`relative w-full ${
        position === 'top' ? 'mb-3' : 'mt-3'
      }`}
    >
      {/* Outer glow / neon border container */}
      <div className="relative rounded-lg border border-gold/30 animate-pulse-glow overflow-hidden">
        {/* Gradient fade — left edge */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-midnight via-midnight/60 to-transparent" />

        {/* Gradient fade — right edge */}
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-midnight via-midnight/60 to-transparent" />

        {/* Scrolling track */}
        <div className="overflow-hidden bg-midnight/80 py-2">
          <div className="flex gap-4 animate-billboard-scroll w-max">
            {SCROLLING_IMAGES.map((image, index) => (
              <div
                key={`${image.src}-${index}`}
                className="shrink-0 rounded-lg border border-gold/30 shadow-lg shadow-gold/10 overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.src}
                  alt={image.alt}
                  width={200}
                  height={120}
                  className="h-[120px] w-[200px] object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
