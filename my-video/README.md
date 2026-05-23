# 🎬 Stories Ideas Creator — YouTube Intro

A high-end motion graphics YouTube intro built with **Remotion**.

---

## 📋 Full Step-by-Step Procedure

### Step 1: Open Terminal

Open **PowerShell** or **Terminal** in VS Code.

### Step 2: Navigate to the Project Folder

```bash
cd c:\Users\SAKSHI\Videos\Remotion\my-video
```

> ⚠️ **IMPORTANT:** Always make sure you are inside `my-video` folder.  
> Do NOT run commands from the parent `Remotion` folder.

### Step 3: Install Dependencies

```bash
npm install
```

Wait for all packages to finish installing.

### Step 4: Preview the Video (Live)

```bash
npm run dev
```

- This starts the **Remotion Studio** server.
- Open your browser and go to: **http://localhost:3000**
- Click on **MyComp** in the left sidebar.
- Use the **Play** button or drag the timeline scrubber to preview.
- Press `Ctrl+C` in the terminal to stop the server when done.

### Step 5: Render the Final Video

```bash
npm run render
```

- This exports the video as **out.mp4** in the project root.
- Resolution: **1920×1080** (Full HD)
- Duration: **10 seconds** at 30fps
- Wait for the progress bar to complete.

### Step 6: Find Your Video

The rendered video will be at:

```
c:\Users\SAKSHI\Videos\Remotion\my-video\out.mp4
```

Double-click to play it!

---

## 🔧 Optional Commands

### Render with Custom Output Name

```bash
npx remotion render MyComp my-intro.mp4
```

### Render a Single Frame (Screenshot)

```bash
npx remotion still MyComp --frame=60 --scale=0.5
```

### Check a Specific Frame

```bash
npx remotion still MyComp --frame=90
```

---

## 🎨 How to Customize

### Change the Text

Open `src/Composition.tsx` and find line ~303:

```tsx
const words = ["Stories", "Ideas", "Creator"];
```

Replace with your own words.

### Change Duration

Open `src/Root.tsx` and change `durationInFrames`:

```tsx
durationInFrames={300}  // 300 frames ÷ 30fps = 10 seconds
durationInFrames={450}  // 450 frames ÷ 30fps = 15 seconds
durationInFrames={150}  // 150 frames ÷ 30fps = 5 seconds
```

### Change Word Spacing

Open `src/Composition.tsx` and find line ~92:

```tsx
const wordSpacing = 140;  // Increase for more space, decrease for less
```

### Change Light Colors

Find the `<PointLight>` components in `src/Composition.tsx`:

```tsx
<PointLight color="#00ffff" ... />  // Cyan light
<PointLight color="#ff00ff" ... />  // Magenta light
<PointLight color="#4400ff" ... />  // Purple accent light
```

---

## 📁 Project Structure

```
my-video/
├── src/
│   ├── index.ts          # Entry point (registers the root)
│   ├── index.css         # Global reset styles
│   ├── Root.tsx          # Composition config (resolution, fps, duration)
│   └── Composition.tsx   # All animation logic
├── public/               # Static assets (images, videos)
├── remotion.config.ts    # Remotion webpack config
├── package.json          # Scripts and dependencies
└── out.mp4               # Rendered output (after npm run render)
```

---

## ❓ Troubleshooting

| Problem | Solution |
|---------|----------|
| `Cannot find path 'my-video\my-video'` | You're already inside `my-video`. Don't `cd my-video` again. |
| `Cannot determine executable` | Navigate to `my-video` folder first, then run the command. |
| `addListener` error | Make sure `src/index.css` does NOT have `@import "tailwindcss"`. |
| Fonts not showing | Check internet connection (Outfit font loads from Google Fonts). |
| Video renders but looks black | Open http://localhost:3000 first to verify the preview works. |
| `spawn EINVAL` on skills add | Use `npx skills add` instead of `npx remotion skills add` on Windows. |

---

## 🔄 Quick Reference

```bash
# Always start from:
cd c:\Users\SAKSHI\Videos\Remotion\my-video

# Preview
npm run dev

# Render
npm run render

# Install skills
npx skills add https://github.com/remotion-dev/skills --skill remotion-best-practices
```
