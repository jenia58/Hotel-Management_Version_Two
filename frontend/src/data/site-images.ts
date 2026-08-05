/**
 * Static image path registry for Lumière Grand.
 *
 * Rules:
 * - Add an entry ONLY after the file exists at the target path.
 * - Only static room fallback assets belong in rooms/.
 *   Dynamic room.imageUrl values must never be registered here.
 */
export const siteImages = {
  home: {
    hero: "/images/home/hero/hotel-entrance-night.webp",
    heroAlt: "/images/shared/hotel/lodge-pool-exterior.jpg",
    introduction: "/images/home/introduction/tropical-resort-pool.jpg",
    introSuite: "/images/home/introduction/luxury-suite-interior.webp",
    experienceDining: "/images/home/experiences/fine-dining-restaurant.webp",
    experienceWellness: "/images/home/experiences/spa-wellness-room.webp",
    experiencePool: "/images/home/experiences/rooftop-infinity-pool.webp",
    // Decorative only — no invented guest name or attribution
    testimonialAvatar: "/images/home/testimonials/guest-portrait-woman.webp",
  },
  about: {
    hero: "/images/about/hero/mountain-resort-exterior.jpg",
    storyLeft: "/images/about/story/heritage-hotel-facade.webp",
    storyRightTop: "/images/about/story/hotel-interior-corridor.webp",
    storyRightBottom: "/images/about/story/hotel-room-detail.webp",
    philosophyFeature: "/images/about/philosophy/grand-suite-bedroom.webp",
    philosophySide: "/images/about/philosophy/artisan-interior-detail.webp",
    philosophyBottomLeft: "/images/about/philosophy/intimate-suite-corner.webp",
    philosophyBottomRight: "/images/about/philosophy/hotel-legacy-corridor.webp",
    // Illustrative placeholders — replace when real staff photography is supplied
    teamPlaceholder1: "/images/about/team/placeholder-staff-1.png",
    teamPlaceholder2: "/images/about/team/placeholder-staff-2.png",
    teamPlaceholder3: "/images/about/team/placeholder-staff-3.png",
    teamPlaceholder4: "/images/about/team/placeholder-staff-4.png",
    cta: "/images/shared/hotel/luxury-interior-cta.webp",
  },
  gallery: {
    suites: {
      kingSuite: "/images/gallery/suites/king-suite-bed.webp",
      gardenRoom: "/images/gallery/suites/garden-room-terrace.webp",
      grandSuite: "/images/gallery/suites/grand-suite-panorama.webp",
      penthouse: "/images/gallery/suites/penthouse-suite-lounge.webp",
      deluxe: "/images/gallery/suites/deluxe-suite-bedroom.webp",
      bathroom: "/images/gallery/suites/suite-bathroom-marble.webp",
    },
    dining: {
      fineTable: "/images/gallery/dining/fine-dining-table.webp",
      barEvening: "/images/gallery/dining/dining-bar-evening.webp",
      breakfastTerrace: "/images/gallery/dining/breakfast-terrace.webp",
      wineCellar: "/images/gallery/dining/wine-cellar-dining.webp",
    },
    wellness: {
      massage: "/images/gallery/wellness/serenity-massage.webp",
      cedarSauna: "/images/gallery/wellness/cedar-sauna.webp",
      massageTreatment: "/images/gallery/wellness/massage-treatment.webp",
      himalayanSauna: "/images/gallery/wellness/himalayan-salt-sauna.webp",
      hydrotherapy: "/images/gallery/wellness/hydrotherapy-pool.webp",
      thermal: "/images/gallery/wellness/thermal-sanctuary.webp",
    },
    events: {
      midnight: "/images/gallery/events/midnight-illumination.webp",
      milestone: "/images/gallery/events/milestone-grandeur.webp",
      soiree: "/images/gallery/events/soiree-lounge.webp",
      banquet: "/images/gallery/events/banquet-gala.webp",
      toast: "/images/gallery/events/golden-toast.webp",
      twilight: "/images/gallery/events/twilight-reception.webp",
      ballroom: "/images/gallery/events/ballroom-event.webp",
    },
  },
  contact: {
    hero: "/images/contact/concierge-desk.webp",
  },
  rooms: {
    // Only static room fallback assets belong here.
    // Dynamic room.imageUrl values must never be registered.
    fallback: "/images/rooms/fallbacks/bright-deluxe-bedroom.webp",
    fallbackWide: "/images/rooms/fallbacks/room-placeholder-wide.webp",
  },
  shared: {
    hotelPoolNight: "/images/shared/hotel/hotel-pool-night.webp",
    ctaBackground: "/images/shared/hotel/luxury-interior-cta.webp",
    lodgeExterior: "/images/shared/hotel/lodge-pool-exterior.jpg",
    lobby: "/images/shared/hotel/lobby-entrance.webp",
    corridor: "/images/shared/hotel/hotel-corridor-luxury.webp",
    rooftop: "/images/shared/hotel/rooftop-terrace-evening.webp",
    ballroom: "/images/shared/hotel/grand-ballroom.webp",
    exterior: "/images/shared/hotel/hotel-exterior-sunrise.webp",
    tropicalPool: "/images/shared/pools/tropical-pool-portrait.jpg",
    aerialPool: "/images/shared/pools/hotel-pool-aerial.webp",
  },
} as const;
