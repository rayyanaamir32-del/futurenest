import React, { useEffect } from 'react';

interface AdPlacementProps {
  className?: string;
  format?: 'rectangle' | 'leaderboard' | 'skyscraper' | 'billboard' | 'fluid';
  slotId?: string;
}

export default function AdPlacement({ className = "", format = 'rectangle', slotId }: AdPlacementProps) {
  const formatClasses = {
    rectangle: 'w-[300px] h-[250px]', // IAB Medium Rectangle
    leaderboard: 'w-[728px] h-[90px] hidden md:flex', // IAB Leaderboard
    skyscraper: 'w-[160px] h-[600px] hidden lg:flex', // IAB Wide Skyscraper
    billboard: 'w-[970px] h-[250px] hidden xl:flex', // IAB Billboard
    fluid: 'w-full min-h-[100px]' // Responsive
  };

  useEffect(() => {
    // Note: When AdSense is ready, uncomment this to initialize the ad slot.
    /*
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error('AdSense error:', err);
    }
    */
  }, []);

  return (
    <div className={`my-8 mx-auto bg-gray-50/50 border border-gray-200/60 flex flex-col items-center justify-center text-gray-400 text-sm overflow-hidden rounded-lg ${formatClasses[format]} ${className}`}>
      <span className="uppercase tracking-[0.2em] text-[10px] font-semibold text-gray-400/70 select-none">
        Advertisement
      </span>
      {/* 
        Future AdSense Code Example:
        <ins className="adsbygoogle"
             style={{ display: 'block', width: '100%', height: '100%' }}
             data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
             data-ad-slot={slotId || "XXXXXXXXXX"}
             data-ad-format={format === 'fluid' ? 'auto' : undefined}
             data-full-width-responsive={format === 'fluid' ? 'true' : 'false'}></ins>
      */}
    </div>
  );
}
