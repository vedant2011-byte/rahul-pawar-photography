/**
 * Central asset configuration.
 * Every media path used by the website lives here so files can be replaced in one place.
 */
export const assets = {
  brand: {
    logoLight: '/assets/brand/logo-alpha.png',
    logoSeal: '/assets/brand/logo-round.png',
    favicon: '/assets/brand/favicon-256.png',
    ogImage: '/assets/brand/og-image.jpg',
  },
  video: {
    introDesktop: '/assets/videos/intro-desktop-16x9.mp4',
    introMobile: '/assets/videos/intro-mobile-9x16.mp4',
    introDesktopPoster: '/assets/videos/intro-desktop-poster.jpg',
    introMobilePoster: '/assets/videos/intro-mobile-poster.jpg',
    academyFilm: '/assets/videos/academy-film.mp4',
    heroPoster: '/assets/videos/hero-poster.jpg',
    heroPosterWide: '/assets/videos/hero-poster-wide.jpg',
  },
  image: {
    instructor: '/assets/images/instructor.jpg',
    lens: '/assets/images/lens-still.jpg',
    academy: [
      '/assets/images/academy-01.jpg',
      '/assets/images/academy-02.jpg',
      '/assets/images/academy-03.jpg',
      '/assets/images/academy-04.jpg',
      '/assets/images/academy-05.jpg',
      '/assets/images/academy-06.jpg',
      '/assets/images/academy-07.jpg',
      '/assets/images/academy-08.jpg',
    ],
    academyWide: ['/assets/images/academy-wide-01.jpg', '/assets/images/academy-wide-02.jpg'],
  },
} as const;

export const isPortraitViewport = () =>
  typeof window !== 'undefined' && window.matchMedia('(orientation: portrait) and (max-width: 900px)').matches;

export const introSource = () =>
  isPortraitViewport()
    ? { src: assets.video.introMobile, poster: assets.video.introMobilePoster }
    : { src: assets.video.introDesktop, poster: assets.video.introDesktopPoster };
