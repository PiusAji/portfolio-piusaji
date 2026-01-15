# BlackholeUI Implementation Guide

## Overview

This document describes how the BlackholeUI component works, including data fetching, scroll-based effects, and integration with the parent component. Use this as a reference for implementing similar UI components in other scenes.

---

## Component Structure

### File: `BlackholeHeroUI.tsx`

**Purpose**: Displays hero content (heading, subheading, description) with scroll-based decay effects for the blackhole scene.

**Key Features**:

- Scroll-progress-based fade and decay effects
- Text positioned in top-right (heading) and bottom-left (description)
- Click-to-expand functionality
- Smooth animation using lerp/easing
- Corner border decorations (JARVIS-style)
- "Click Everywhere" cursor follower label

---

## Data Fetching Process

### 1. Parent Component Preloads All Scene Data

**Location**: `MultiScenePortfolio.tsx`

```typescript
useEffect(() => {
  const preloadAllContent = async () => {
    try {
      const sceneTypes = [
        "blackhole",
        "mars",
        "marssurface",
        "earth",
        "spaceshipcorridor",
      ];

      const promises = sceneTypes.map(async (sceneType) => {
        const response = await fetch(
          `/api/scenes?sceneType=${sceneType}&depth=2`
        );
        const data = await response.json();
        if (data.docs?.[0]) {
          AssetPreloader.cacheSceneData(sceneType, data.docs[0]);
        }
        return { sceneType, data: data.docs?.[0] };
      });

      const results = await Promise.all(promises);

      // Store all content
      const allContent: Record<string, any> = {};
      results.forEach(({ sceneType, data }) => {
        if (data) allContent[sceneType] = data;
      });

      setContentData(allContent);
      setIsContentReady(true);
    } catch (error) {
      console.error("Content preload error:", error);
      setIsContentReady(true);
    }
  };

  preloadAllContent();
}, []);
```

### 2. Data Structure from API

**Endpoint**: `/api/scenes?sceneType=blackhole&depth=2`

**Returns**:

```json
{
  "docs": [
    {
      "heading": "Hi, My Name is Pius Aji",
      "subheading": "FRONTEND DEVELOPER",
      "description": "Frontend developer specializing in immersive web experiences...",
      "image": {
        "url": "...",
        "cloudinaryUrl": "...",
        "alt": "..."
      }
    }
  ]
}
```

### 3. Child Component Receives Data

**In `BlackholeHeroUI.tsx`**:

```typescript
interface BlackholeHeroUIProps {
  initialData: any; // Raw API data from parent
}

export const BlackholeHeroUI: React.FC<BlackholeHeroUIProps> = ({
  initialData,
}) => {
  // Process data using useMemo
  const sceneData = useMemo(() => {
    if (!initialData) return null;

    const scene = initialData;

    // Extract description (can be string or Lexical JSON)
    let description = "";
    if (scene.description) {
      if (typeof scene.description === "string") {
        description = scene.description;
      } else {
        description = extractTextFromLexical(scene.description);
      }
    }

    // Extract image data
    let imageData = null;
    if (scene.image && typeof scene.image === "object") {
      const imageUrl =
        scene.image.cloudinaryUrl ||
        scene.image.url ||
        scene.image.thumbnailURL ||
        "";
      if (imageUrl) {
        imageData = {
          url: imageUrl,
          alt: scene.image.alt || scene.heading,
        };
      }
    }

    return {
      heading: scene.heading,
      subheading: scene.subheading || "",
      description,
      image: imageData,
    };
  }, [initialData]);
};
```

---

## How to Call BlackholeUI in Parent Component

**Location**: `MultiScenePortfolio.tsx`

```typescript
{/* BlackholeHeroUI Component */}
{!isLoading &&
  currentScene === "blackhole" &&
  !transitionState.isTransitioning &&
  contentData?.blackhole && (
    <BlackholeHeroUI initialData={contentData.blackhole} />
  )}
```

**Conditions for Rendering**:

1. `!isLoading` - Content and scene are ready
2. `currentScene === "blackhole"` - Currently on blackhole scene
3. `!transitionState.isTransitioning` - Not transitioning to another scene
4. `contentData?.blackhole` - Data exists for blackhole scene

---

## Scroll-Based Effects

### 1. Scroll Progress Calculation

```typescript
const handleScroll = () => {
  const maxScroll = 8000 - window.innerHeight;
  const progress =
    Math.min(Math.max(window.scrollY / maxScroll, 0), 0.35) / 0.35;
  setScrollProgress(progress);
};
```

**Key Points**:

- Total scroll height: `8000px`
- Blackhole scene ends at 35% of total scroll (0.35)
- Progress normalized to 0-1 range for this scene

### 2. Smooth Decay with Lerp

```typescript
// Smooth decay animation using lerp
let animFrame: number;
const smoothAnimation = () => {
  setSmoothDecay((prev) => {
    const target = scrollProgress / 0.45;
    const smoothTarget = Math.max(0, Math.min(1, target));
    // Lerp factor - lower = smoother/slower, higher = faster
    const lerpFactor = 0.08;
    return prev + (smoothTarget - prev) * lerpFactor;
  });
  animFrame = requestAnimationFrame(smoothAnimation);
};
```

**Purpose**: Prevents jerky animations when scrolling fast. The effect "catches up" smoothly.

**Lerp Factor**:

- `0.08` = Current setting (smooth, responsive)
- `0.05` = Slower, more lag
- `0.03` = Ultra-smooth, more lag
- `0.15` = Faster, less smooth

### 3. Opacity Calculation

```typescript
// Start fading at 15% progress, completely invisible at 45%
const textOpacity = Math.max(0, Math.min(1, 1 - (scrollProgress - 0.15) / 0.3));
```

**Timeline**:

- `0% - 15%`: Full opacity (1.0)
- `15% - 45%`: Gradually fades (1.0 → 0.0)
- `45%+`: Invisible (0.0)

### 4. Decay Effect (Clip-path + Mask)

**Clip-path** - Creates irregular polygon that cuts away edges:

```typescript
const clipPathValue =
  decayIntensity > 0.2
    ? `polygon(
      ${Math.max(0, 5 + decayIntensity * 20)}% ${Math.max(0, 10 - decayIntensity * 10)}%,
      ${Math.min(100, 95 - decayIntensity * 30)}% ${Math.max(0, 5 + decayIntensity * 15)}%,
      ${Math.min(100, 100 - decayIntensity * 25)}% ${Math.min(100, 90 - decayIntensity * 40)}%,
      ${Math.max(0, 10 + decayIntensity * 15)}% ${Math.min(100, 95 - decayIntensity * 35)}%
    )`
    : "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
```

**Mask gradient** - Creates dissolving/pixel effect:

```typescript
const maskImage =
  decayIntensity > 0.3
    ? `linear-gradient(
      ${45 + decayIntensity * 90}deg,
      transparent ${Math.min(50, decayIntensity * 60)}%,
      black ${Math.min(60, decayIntensity * 60 + 10)}%,
      black ${Math.max(40, 100 - decayIntensity * 40)}%,
      transparent ${Math.max(50, 100 - decayIntensity * 40 + 10)}%
    )`
    : "linear-gradient(0deg, black 0%, black 100%)";
```

---

## Layout & Positioning

### Text Placement

**Heading** - Top Right:

```typescript
className = "absolute top-24 right-24 md:top-32 md:right-32";
```

- Mobile: `96px` from top/right
- Desktop: `128px` from top/right

**Description** - Bottom Left:

```typescript
className = "absolute bottom-24 left-24 md:bottom-32 md:left-32";
```

- Mobile: `96px` from bottom/left
- Desktop: `128px` from bottom/left

**Why this positioning?**

- Avoids bright center area of blackhole
- Heading in darker top-right region
- Description in darker bottom-left region
- Prevents text from being obscured by light

### Text Sizes

- **Heading**: `text-5xl md:text-7xl` (3rem / 4.5rem)
- **Subheading**: `text-lg md:text-xl` (1.125rem / 1.25rem)
- **Description**: `text-sm md:text-base` (0.875rem / 1rem)

---

## Click Interaction

### Expand/Collapse Functionality

```typescript
const handleClick = () => {
  setIsExpanded(!isExpanded);
};
```

**When Expanded**:

- Heading/description fade out
- Expanded card slides in from left
- "Click Everywhere" label disappears

**Inline Opacity Override**:

```typescript
style={{ opacity: isExpanded ? 0 : textOpacity }}
```

- If expanded: Force opacity to 0
- If not expanded: Use scroll-based `textOpacity`

---

## Key Components

### 1. EncryptedText Component

Used for animated text reveal effect:

```typescript
<EncryptedText
  text={sceneData.heading}
  revealDelayMs={20}
  flipDelayMs={10}
  encryptedClassName="text-muted-foreground"
  revealedClassName="text-foreground"
/>
```

### 2. Cursor Follower Label

Follows mouse cursor, displays "CLICK EVERYWHERE":

```typescript
<div
  className="fixed pointer-events-none z-50"
  style={{
    left: `${mousePos.x}px`,
    top: `${mousePos.y}px`,
    transform: "translate(-50%, -50%)",
    opacity: textOpacity,
  }}
>
```

### 3. Corner Decorations

JARVIS-style corner borders:

```typescript
<div className="absolute -top-2 -left-2 w-12 h-12 border-t-2 border-l-2 border-primary"></div>
<div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-2 border-r-2 border-primary"></div>
```

---

## Implementation Checklist for New Scenes

When creating similar UI for other scenes (Mars, Earth, etc.):

### 1. Data Setup

- [ ] Ensure API endpoint returns scene data: `/api/scenes?sceneType={sceneName}&depth=2`
- [ ] Preload data in parent component
- [ ] Cache data with `AssetPreloader.cacheSceneData()`
- [ ] Store in `contentData` state object

### 2. Component Creation

- [ ] Create new UI component (e.g., `MarsHeroUI.tsx`)
- [ ] Accept `initialData` prop
- [ ] Use `useMemo` to process data
- [ ] Extract heading, subheading, description, image

### 3. Scroll Integration

- [ ] Calculate scroll progress for scene's range
- [ ] Implement smooth decay with lerp
- [ ] Set fade timeline (start/end percentages)
- [ ] Apply decay effects (clip-path, mask)

### 4. Layout

- [ ] Position text to avoid bright/obstructed areas
- [ ] Use responsive spacing (`md:` breakpoints)
- [ ] Test visibility at different scroll positions

### 5. Parent Integration

- [ ] Add conditional render in `MultiScenePortfolio.tsx`
- [ ] Check: scene active, not loading, not transitioning, data exists
- [ ] Pass `contentData[sceneName]` as `initialData`

---

## Common Patterns

### Text Color Based on Background

For scenes with light backgrounds:

```typescript
const textColor = `rgb(${colorValue}, ${colorValue}, ${colorValue})`;
```

For scenes with dark backgrounds, you might invert:

```typescript
const textColor = `rgb(${255 - colorValue}, ${255 - colorValue}, ${255 - colorValue})`;
```

### Adjusting Fade Timeline

Change when text disappears:

```typescript
// Earlier fade (10% - 35%)
const textOpacity = Math.max(0, Math.min(1, 1 - (scrollProgress - 0.1) / 0.25));

// Later fade (20% - 50%)
const textOpacity = Math.max(0, Math.min(1, 1 - (scrollProgress - 0.2) / 0.3));
```

### Scene-Specific Scroll Ranges

Each scene has its own scroll range in `SCENE_CONFIGS`:

```typescript
export const SCENE_CONFIGS = {
  blackhole: {
    transitionStart: 0,
    scrollRange: [0, 0.35],
    // ...
  },
  mars: {
    transitionStart: 0.35,
    scrollRange: [0.35, 0.5],
    // ...
  },
  // ...
};
```

Use the scene's range to calculate its local progress.

---

## Performance Notes

1. **useMemo for Data Processing**: Prevents re-parsing on every render
2. **requestAnimationFrame**: Smooth 60fps animations
3. **Passive Scroll Listeners**: `{ passive: true }` improves scroll performance
4. **Cleanup Functions**: Always cancel animation frames in useEffect cleanup

---

## Future Improvements

Consider for future scenes:

- Different decay patterns (vertical wipe, circular dissolve, etc.)
- Scene-specific color themes
- Audio triggers on scroll milestones
- Parallax effects for multi-layer content
- Loading skeletons for slow connections

---

## Quick Reference: Scroll Timeline

| Scroll %  | Effect                      |
| --------- | --------------------------- |
| 0% - 15%  | Full visibility, no decay   |
| 15% - 20% | Fade begins                 |
| 20% - 30% | Clip-path decay starts      |
| 30% - 45% | Mask gradient effect active |
| 45%+      | Completely invisible        |

---

## Example: Adding MarsHeroUI

```typescript
// In MultiScenePortfolio.tsx
{!isLoading &&
  currentScene === "mars" &&
  !transitionState.isTransitioning &&
  contentData?.mars && (
    <MarsHeroUI initialData={contentData.mars} />
  )}

// In MarsHeroUI.tsx - similar structure to BlackholeHeroUI
export const MarsHeroUI: React.FC<MarsHeroUIProps> = ({
  initialData,
}) => {
  // Same pattern: process data, scroll tracking, decay effects
  // Adjust positioning based on Mars scene visuals
  // Adjust fade timeline based on Mars scene scroll range
}
```

---

## Contact & Notes

This implementation provides a consistent pattern for all scene UIs. The key is maintaining:

- Smooth scroll-based animations
- Strategic text positioning
- Consistent data flow
- Performance optimization

Adjust timing, positioning, and effects per scene while keeping the core structure intact.
