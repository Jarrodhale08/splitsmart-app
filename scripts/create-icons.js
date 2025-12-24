/**
 * Create App Icons for SplitSmart
 * Uses Jimp library to create PNG icons programmatically
 */

const Jimp = require('jimp');
const path = require('path');
const fs = require('fs');

const ASSETS_DIR = path.join(__dirname, '..', 'assets', 'images');

// Brand colors
const PRIMARY = 0x10B981FF; // Emerald green
const WHITE = 0xFFFFFFFF;
const WHITE_TRANSPARENT = 0xFFFFFF33; // 20% opacity white

// Ensure directory exists
if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

// Draw a filled circle
function drawCircle(image, cx, cy, radius, color) {
  for (let y = cy - radius; y <= cy + radius; y++) {
    for (let x = cx - radius; x <= cx + radius; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= radius * radius) {
        if (x >= 0 && x < image.bitmap.width && y >= 0 && y < image.bitmap.height) {
          image.setPixelColor(color, Math.round(x), Math.round(y));
        }
      }
    }
  }
}

// Draw a thick line
function drawLine(image, x1, y1, x2, y2, thickness, color) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.ceil(length * 2);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x1 + dx * t;
    const y = y1 + dy * t;
    drawCircle(image, x, y, thickness / 2, color);
  }
}

// Draw rounded rectangle
function drawRoundedRect(image, x, y, width, height, radius, color) {
  // Fill the rectangle
  for (let py = y; py < y + height; py++) {
    for (let px = x; px < x + width; px++) {
      // Check if point is inside rounded rectangle
      let inside = false;

      // Check corners
      if (px < x + radius && py < y + radius) {
        // Top-left corner
        const dx = px - (x + radius);
        const dy = py - (y + radius);
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (px >= x + width - radius && py < y + radius) {
        // Top-right corner
        const dx = px - (x + width - radius);
        const dy = py - (y + radius);
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (px < x + radius && py >= y + height - radius) {
        // Bottom-left corner
        const dx = px - (x + radius);
        const dy = py - (y + height - radius);
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (px >= x + width - radius && py >= y + height - radius) {
        // Bottom-right corner
        const dx = px - (x + width - radius);
        const dy = py - (y + height - radius);
        inside = dx * dx + dy * dy <= radius * radius;
      } else {
        // Not in a corner
        inside = true;
      }

      if (inside && px >= 0 && px < image.bitmap.width && py >= 0 && py < image.bitmap.height) {
        image.setPixelColor(color, Math.round(px), Math.round(py));
      }
    }
  }
}

// Draw dollar sign
function drawDollarSign(image, cx, cy, size, color) {
  const thickness = size * 0.12;

  // Vertical line through center
  drawLine(image, cx, cy - size * 0.45, cx, cy + size * 0.45, thickness * 0.7, color);

  // Top curve (backwards S top)
  const curveRadius = size * 0.25;
  for (let angle = -30; angle <= 180; angle += 5) {
    const rad = (angle * Math.PI) / 180;
    const x = cx + curveRadius * 0.8 * Math.cos(rad);
    const y = cy - size * 0.15 + curveRadius * 0.5 * Math.sin(rad);
    drawCircle(image, x, y, thickness / 2, color);
  }

  // Bottom curve (backwards S bottom)
  for (let angle = 0; angle <= 210; angle += 5) {
    const rad = (angle * Math.PI) / 180;
    const x = cx - curveRadius * 0.8 * Math.cos(rad);
    const y = cy + size * 0.15 - curveRadius * 0.5 * Math.sin(rad);
    drawCircle(image, x, y, thickness / 2, color);
  }
}

// Create main app icon
async function createMainIcon(size, filename) {
  const image = new Jimp(size, size, PRIMARY);

  const padding = size * 0.1;
  const cornerRadius = size * 0.22;

  // Draw rounded rectangle background (already filled with PRIMARY)
  // We need to cut the corners to make them rounded
  // Actually, let's just draw the icon elements on the green background

  const centerX = size / 2;
  const centerY = size / 2;
  const iconRadius = size * 0.35;

  // Semi-transparent circle background
  drawCircle(image, centerX, centerY, iconRadius, WHITE_TRANSPARENT);

  // Split lines
  const lineThickness = size * 0.025;

  // Vertical center line
  drawLine(image, centerX, centerY - iconRadius * 0.5, centerX, centerY + iconRadius * 0.5, lineThickness, WHITE);

  // Left diagonal
  drawLine(image, centerX - iconRadius * 0.4, centerY - iconRadius * 0.25,
           centerX - iconRadius * 0.15, centerY + iconRadius * 0.25, lineThickness, WHITE);

  // Right diagonal
  drawLine(image, centerX + iconRadius * 0.15, centerY - iconRadius * 0.25,
           centerX + iconRadius * 0.4, centerY + iconRadius * 0.25, lineThickness, WHITE);

  // Corner dots (representing split money)
  const dotRadius = size * 0.045;
  drawCircle(image, centerX - iconRadius * 0.55, centerY - iconRadius * 0.45, dotRadius, WHITE);
  drawCircle(image, centerX + iconRadius * 0.55, centerY - iconRadius * 0.45, dotRadius, WHITE);
  drawCircle(image, centerX - iconRadius * 0.55, centerY + iconRadius * 0.45, dotRadius, WHITE);
  drawCircle(image, centerX + iconRadius * 0.55, centerY + iconRadius * 0.45, dotRadius, WHITE);

  // Dollar sign in center
  drawDollarSign(image, centerX, centerY, size * 0.18, WHITE);

  await image.writeAsync(path.join(ASSETS_DIR, filename));
  console.log(`Created: ${filename} (${size}x${size})`);
}

// Create notification icon (simpler, bolder)
async function createNotificationIcon(size, filename) {
  const image = new Jimp(size, size, PRIMARY);

  const centerX = size / 2;
  const centerY = size / 2;
  const lineThickness = size * 0.08;

  // Bold split lines
  drawLine(image, centerX, size * 0.2, centerX, size * 0.8, lineThickness, WHITE);
  drawLine(image, size * 0.25, size * 0.3, size * 0.4, size * 0.7, lineThickness, WHITE);
  drawLine(image, size * 0.6, size * 0.3, size * 0.75, size * 0.7, lineThickness, WHITE);

  await image.writeAsync(path.join(ASSETS_DIR, filename));
  console.log(`Created: ${filename} (${size}x${size})`);
}

// Create splash screen
async function createSplash(width, height, filename) {
  const image = new Jimp(width, height, PRIMARY);

  const centerX = width / 2;
  const centerY = height / 2 - height * 0.05;
  const iconSize = Math.min(width, height) * 0.25;

  // Semi-transparent circle
  drawCircle(image, centerX, centerY, iconSize * 0.5, WHITE_TRANSPARENT);

  // Split lines
  const lineThickness = iconSize * 0.03;
  drawLine(image, centerX, centerY - iconSize * 0.35, centerX, centerY + iconSize * 0.35, lineThickness, WHITE);
  drawLine(image, centerX - iconSize * 0.28, centerY - iconSize * 0.18,
           centerX - iconSize * 0.1, centerY + iconSize * 0.18, lineThickness, WHITE);
  drawLine(image, centerX + iconSize * 0.1, centerY - iconSize * 0.18,
           centerX + iconSize * 0.28, centerY + iconSize * 0.18, lineThickness, WHITE);

  // Corner dots
  const dotRadius = iconSize * 0.055;
  drawCircle(image, centerX - iconSize * 0.38, centerY - iconSize * 0.32, dotRadius, WHITE);
  drawCircle(image, centerX + iconSize * 0.38, centerY - iconSize * 0.32, dotRadius, WHITE);
  drawCircle(image, centerX - iconSize * 0.38, centerY + iconSize * 0.32, dotRadius, WHITE);
  drawCircle(image, centerX + iconSize * 0.38, centerY + iconSize * 0.32, dotRadius, WHITE);

  // Dollar sign
  drawDollarSign(image, centerX, centerY, iconSize * 0.15, WHITE);

  // Note: Text rendering requires font loading which is complex in Jimp
  // The splash will just have the icon - text can be added via app.json splash config

  await image.writeAsync(path.join(ASSETS_DIR, filename));
  console.log(`Created: ${filename} (${width}x${height})`);
}

async function main() {
  console.log('Generating SplitSmart app icons with Jimp...\n');

  try {
    // Main app icon
    await createMainIcon(1024, 'icon.png');

    // Adaptive icon (same as main for now)
    await createMainIcon(1024, 'adaptive-icon.png');

    // Notification icon
    await createNotificationIcon(96, 'notification-icon.png');

    // Favicon
    await createMainIcon(48, 'favicon.png');

    // Splash screen
    await createSplash(1284, 2778, 'splash.png');

    console.log('\n✅ All icons generated successfully!');
  } catch (error) {
    console.error('Error generating icons:', error);
    process.exit(1);
  }
}

main();
