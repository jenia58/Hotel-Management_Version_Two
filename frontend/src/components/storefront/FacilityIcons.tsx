"use client";

import { SwimmingPool, ForkKnife, FlowerLotus, Wine } from "@phosphor-icons/react";

export function FacilityIcons() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-white/10 text-center">
      <div className="space-y-2 p-4">
        <ForkKnife size={32} className="text-primary mx-auto" />
        <h4 className="font-serif font-semibold text-white">Fine Dining</h4>
        <p className="text-xs text-white/60">Artisanal seasonal menus</p>
      </div>
      <div className="space-y-2 p-4">
        <FlowerLotus size={32} className="text-primary mx-auto" />
        <h4 className="font-serif font-semibold text-white">Hydrotherapy Spa</h4>
        <p className="text-xs text-white/60">Holistic body treatments</p>
      </div>
      <div className="space-y-2 p-4">
        <SwimmingPool size={32} className="text-primary mx-auto" />
        <h4 className="font-serif font-semibold text-white">Heated Pools</h4>
        <p className="text-xs text-white/60">Panoramic skyline views</p>
      </div>
      <div className="space-y-2 p-4">
        <Wine size={32} className="text-primary mx-auto" />
        <h4 className="font-serif font-semibold text-white">Private Cellar</h4>
        <p className="text-xs text-white/60">Rare vintage selections</p>
      </div>
    </div>
  );
}
