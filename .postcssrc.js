/* eslint-disable */
// https://github.com/michael-ciniawsky/postcss-load-config
// Default Quasar app-vite 1.x PostCSS setup (the build output carries autoprefixer prefixes).
module.exports = {
  plugins: [
    // https://github.com/postcss/autoprefixer
    require('autoprefixer')({
      overrideBrowserslist: [
        'last 4 Chrome versions',
        'last 4 Firefox versions',
        'last 4 Edge versions',
        'last 4 Safari versions',
        'last 4 Android versions',
        'last 4 ChromeAndroid versions',
        'last 4 FirefoxAndroid versions',
        'last 4 iOS versions'
      ]
    })
  ]
}
