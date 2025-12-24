/**
 * Icon Generator for SplitSmart
 * Generates app icons using sharp library
 */

const fs = require('fs');
const path = require('path');

// Try to use sharp, fall back to creating placeholder SVGs
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.log('Sharp not available, creating SVG placeholders...');
  sharp = null;
}

const ASSETS_DIR = path.join(__dirname, '..', 'assets', 'images');

// SplitSmart brand colors
const PRIMARY_COLOR = '#10B981'; // Emerald green
const SECONDARY_COLOR = '#3B82F6'; // Blue
const WHITE = '#FFFFFF';
const DARK = '#1F2937';

// Icon sizes
const ICONS = [
  { name: 'icon.png', size: 1024 },
  { name: 'adaptive-icon.png', size: 1024 },
  { name: 'splash-icon.png', size: 512 },
  { name: 'notification-icon.png', size: 96 },
  { name: 'favicon.png', size: 48 },
];

// Create SVG for main icon - Split/divide symbol with dollar sign
function createMainIconSVG(size) {
  const padding = size * 0.1;
  const iconSize = size - padding * 2;
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = iconSize * 0.4;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="${size}" height="${size}" fill="${PRIMARY_COLOR}" rx="${size * 0.22}"/>

  <!-- Circle background -->
  <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="${WHITE}" opacity="0.2"/>

  <!-- Split lines (representing division/splitting) -->
  <g stroke="${WHITE}" stroke-width="${size * 0.03}" stroke-linecap="round">
    <!-- Vertical divider -->
    <line x1="${centerX}" y1="${centerY - radius * 0.6}" x2="${centerX}" y2="${centerY + radius * 0.6}"/>

    <!-- Left diagonal -->
    <line x1="${centerX - radius * 0.5}" y1="${centerY - radius * 0.3}" x2="${centerX - radius * 0.2}" y2="${centerY + radius * 0.3}"/>

    <!-- Right diagonal -->
    <line x1="${centerX + radius * 0.2}" y1="${centerY - radius * 0.3}" x2="${centerX + radius * 0.5}" y2="${centerY + radius * 0.3}"/>
  </g>

  <!-- Dollar sign circles (representing money being split) -->
  <circle cx="${centerX - radius * 0.55}" cy="${centerY - radius * 0.5}" r="${size * 0.08}" fill="${WHITE}"/>
  <circle cx="${centerX + radius * 0.55}" cy="${centerY - radius * 0.5}" r="${size * 0.08}" fill="${WHITE}"/>
  <circle cx="${centerX - radius * 0.55}" cy="${centerY + radius * 0.5}" r="${size * 0.08}" fill="${WHITE}"/>
  <circle cx="${centerX + radius * 0.55}" cy="${centerY + radius * 0.5}" r="${size * 0.08}" fill="${WHITE}"/>

  <!-- Center dollar sign -->
  <text x="${centerX}" y="${centerY + size * 0.05}"
        font-family="Arial, sans-serif"
        font-size="${size * 0.25}"
        font-weight="bold"
        fill="${WHITE}"
        text-anchor="middle">$</text>
</svg>`;
}

// Create adaptive icon SVG (just the foreground, no rounded corners)
function createAdaptiveIconSVG(size) {
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size * 0.3;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <!-- Transparent background for adaptive icon -->
  <rect width="${size}" height="${size}" fill="${PRIMARY_COLOR}"/>

  <!-- Split symbol -->
  <g stroke="${WHITE}" stroke-width="${size * 0.025}" stroke-linecap="round">
    <line x1="${centerX}" y1="${centerY - radius * 0.7}" x2="${centerX}" y2="${centerY + radius * 0.7}"/>
    <line x1="${centerX - radius * 0.5}" y1="${centerY - radius * 0.35}" x2="${centerX - radius * 0.15}" y2="${centerY + radius * 0.35}"/>
    <line x1="${centerX + radius * 0.15}" y1="${centerY - radius * 0.35}" x2="${centerX + radius * 0.5}" y2="${centerY + radius * 0.35}"/>
  </g>

  <!-- Money dots -->
  <circle cx="${centerX - radius * 0.6}" cy="${centerY - radius * 0.55}" r="${size * 0.06}" fill="${WHITE}"/>
  <circle cx="${centerX + radius * 0.6}" cy="${centerY - radius * 0.55}" r="${size * 0.06}" fill="${WHITE}"/>
  <circle cx="${centerX - radius * 0.6}" cy="${centerY + radius * 0.55}" r="${size * 0.06}" fill="${WHITE}"/>
  <circle cx="${centerX + radius * 0.6}" cy="${centerY + radius * 0.55}" r="${size * 0.06}" fill="${WHITE}"/>

  <!-- Dollar sign -->
  <text x="${centerX}" y="${centerY + size * 0.045}"
        font-family="Arial, sans-serif"
        font-size="${size * 0.2}"
        font-weight="bold"
        fill="${WHITE}"
        text-anchor="middle">$</text>
</svg>`;
}

// Create notification icon (simple, monochrome)
function createNotificationIconSVG(size) {
  const centerX = size / 2;
  const centerY = size / 2;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="${PRIMARY_COLOR}"/>

  <!-- Simple split symbol -->
  <g stroke="${WHITE}" stroke-width="${size * 0.06}" stroke-linecap="round">
    <line x1="${centerX}" y1="${size * 0.25}" x2="${centerX}" y2="${size * 0.75}"/>
    <line x1="${size * 0.3}" y1="${size * 0.35}" x2="${size * 0.45}" y2="${size * 0.65}"/>
    <line x1="${size * 0.55}" y1="${size * 0.35}" x2="${size * 0.7}" y2="${size * 0.65}"/>
  </g>
</svg>`;
}

// Create splash screen image
function createSplashSVG(width, height) {
  const centerX = width / 2;
  const centerY = height / 2;
  const iconSize = Math.min(width, height) * 0.3;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="${width}" height="${height}" fill="${PRIMARY_COLOR}"/>

  <!-- Icon container -->
  <g transform="translate(${centerX - iconSize/2}, ${centerY - iconSize/2 - height * 0.05})">
    <!-- Circle background -->
    <circle cx="${iconSize/2}" cy="${iconSize/2}" r="${iconSize * 0.45}" fill="${WHITE}" opacity="0.2"/>

    <!-- Split lines -->
    <g stroke="${WHITE}" stroke-width="${iconSize * 0.03}" stroke-linecap="round">
      <line x1="${iconSize/2}" y1="${iconSize * 0.2}" x2="${iconSize/2}" y2="${iconSize * 0.8}"/>
      <line x1="${iconSize * 0.25}" y1="${iconSize * 0.3}" x2="${iconSize * 0.4}" y2="${iconSize * 0.7}"/>
      <line x1="${iconSize * 0.6}" y1="${iconSize * 0.3}" x2="${iconSize * 0.75}" y2="${iconSize * 0.7}"/>
    </g>

    <!-- Money dots -->
    <circle cx="${iconSize * 0.2}" cy="${iconSize * 0.22}" r="${iconSize * 0.07}" fill="${WHITE}"/>
    <circle cx="${iconSize * 0.8}" cy="${iconSize * 0.22}" r="${iconSize * 0.07}" fill="${WHITE}"/>
    <circle cx="${iconSize * 0.2}" cy="${iconSize * 0.78}" r="${iconSize * 0.07}" fill="${WHITE}"/>
    <circle cx="${iconSize * 0.8}" cy="${iconSize * 0.78}" r="${iconSize * 0.07}" fill="${WHITE}"/>

    <!-- Dollar sign -->
    <text x="${iconSize/2}" y="${iconSize/2 + iconSize * 0.08}"
          font-family="Arial, sans-serif"
          font-size="${iconSize * 0.25}"
          font-weight="bold"
          fill="${WHITE}"
          text-anchor="middle">$</text>
  </g>

  <!-- App name -->
  <text x="${centerX}" y="${centerY + iconSize/2 + height * 0.08}"
        font-family="Arial, sans-serif"
        font-size="${height * 0.045}"
        font-weight="bold"
        fill="${WHITE}"
        text-anchor="middle">SplitSmart</text>

  <!-- Tagline -->
  <text x="${centerX}" y="${centerY + iconSize/2 + height * 0.13}"
        font-family="Arial, sans-serif"
        font-size="${height * 0.02}"
        fill="${WHITE}"
        opacity="0.8"
        text-anchor="middle">Split bills, not friendships</text>
</svg>`;
}

async function generateIcons() {
  // Ensure directory exists
  if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
  }

  console.log('Generating SplitSmart app icons...\n');

  if (sharp) {
    // Use sharp to convert SVG to PNG
    for (const icon of ICONS) {
      let svg;
      if (icon.name === 'adaptive-icon.png') {
        svg = createAdaptiveIconSVG(icon.size);
      } else if (icon.name === 'notification-icon.png') {
        svg = createNotificationIconSVG(icon.size);
      } else {
        svg = createMainIconSVG(icon.size);
      }

      const outputPath = path.join(ASSETS_DIR, icon.name);
      await sharp(Buffer.from(svg))
        .png()
        .toFile(outputPath);

      console.log(`Created: ${icon.name} (${icon.size}x${icon.size})`);
    }

    // Create splash screen
    const splashSvg = createSplashSVG(1284, 2778);
    await sharp(Buffer.from(splashSvg))
      .png()
      .toFile(path.join(ASSETS_DIR, 'splash.png'));
    console.log('Created: splash.png (1284x2778)');

  } else {
    // Fallback: save SVG files and create a conversion script
    console.log('Creating SVG files (convert to PNG manually or install sharp)...\n');

    for (const icon of ICONS) {
      let svg;
      if (icon.name === 'adaptive-icon.png') {
        svg = createAdaptiveIconSVG(icon.size);
      } else if (icon.name === 'notification-icon.png') {
        svg = createNotificationIconSVG(icon.size);
      } else {
        svg = createMainIconSVG(icon.size);
      }

      const svgName = icon.name.replace('.png', '.svg');
      const outputPath = path.join(ASSETS_DIR, svgName);
      fs.writeFileSync(outputPath, svg);
      console.log(`Created: ${svgName} (${icon.size}x${icon.size})`);
    }

    // Create splash screen SVG
    const splashSvg = createSplashSVG(1284, 2778);
    fs.writeFileSync(path.join(ASSETS_DIR, 'splash.svg'), splashSvg);
    console.log('Created: splash.svg (1284x2778)');

    console.log('\n⚠️  SVG files created. To convert to PNG:');
    console.log('   1. Install sharp: npm install sharp --save-dev');
    console.log('   2. Run this script again: node scripts/generate-icons.js');
    console.log('   Or use an online converter like https://svgtopng.com/');
  }

  console.log('\n✅ Icon generation complete!');
}

generateIcons().catch(console.error);
