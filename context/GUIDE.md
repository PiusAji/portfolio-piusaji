# 🎨 Multi-Scene Portfolio Refactor Guide

## 📁 File Structure

```
src/
├── types/
│   └── scenes.types.ts                     # TypeScript interfaces
├── hooks/
│   └── useBlackHoleScrollControl.ts        # BlackHole scroll control
├── configs/
│   └── scene.configs.ts                    # Scene configurations
├── lib/
│   ├── preloader.ts                        # Asset preloading (3D models)
│   ├── sceneInitializers.ts                # Scene initialization
│   ├── sceneUpdaters.ts                    # Scene animations
│   ├── sceneManager.ts                     # Lifecycle + memory management
│   └── transitionManager.ts                # Shader-based transitions
└── app/
    └── components/
        ├── MultiScenePortfolio.tsx         # Main orchestrator
        ├── Preloader.tsx                   # Loading screen with progress
        └── ui/
            ├── BlackHoleUI.tsx             # Blackhole scene UI overlay
            ├── MarsUI.tsx                  # Mars scene UI overlay (add)
            ├── MarsSurfaceUI.tsx           # Mars surface UI overlay (add)
            ├── EarthUI.tsx                 # Earth scene UI overlay (add)
            └── SpaceshipCorridorUI.tsx     # Spaceship corridor UI overlay (add)
```

## ✨ What This Architecture Does

### Before (1000+ lines monolith)

- Everything in one file
- Memory leaks (3.5GB constant usage)
- No backward transitions
- Hard to maintain
- Hardcoded scroll percentages

### After (8 modular files)

- Each file < 200 lines
- Memory optimized (1.2-2.3GB with proper disposal)
- Bidirectional transitions
- Easy to extend
- Config-driven behavior

---

## 🚀 How to Add a New Scene

### 1. Add to `types/scenes.types.ts`

```typescript
export type SceneType =
  | "blackhole"
  | "mars"
  | "marssurface"
  | "earth"
  | "yourscene";
```

### 2. Add config in `configs/scene.configs.ts` ⭐ **START HERE**

```typescript
yourscene: {
  type: "yourscene",
  title: "Your Scene",
  subtitle: "Amazing description",
  transitionStart: 0.8,    // When this scene starts (80% scroll)
  transitionEnd: 1.0,      // When this scene ends (100% scroll)
  preloadAt: 0.75,         // When to preload assets (75% scroll)
  shouldDispose: true,     // Dispose when leaving (memory management)
}
```

### 3. Add initializer in `lib/sceneInitializers.ts`

```typescript
static initializeYourScene(): SceneData {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

  // Your scene setup here
  const geometry = new THREE.BoxGeometry();
  const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  camera.position.z = 5;

  return { scene, camera };
}
```

### 4. Add updater in `lib/sceneUpdaters.ts`

```typescript
static updateYourScene(
  scene: THREE.Scene,
  time: number,
  camera: THREE.PerspectiveCamera,
  scrollProgress: number
) {
  const localProgress = getLocalProgress(scrollProgress, "yourscene");
  if (localProgress === null) {
    // Cleanup when not in this scene
    camera.userData.yourSceneTargetPos = null;
    return;
  }

  // Your animation logic using localProgress (0-1 within scene)
  camera.position.x = Math.sin(localProgress * Math.PI * 2) * 5;
}
```

### 5. Add to SceneManager in `lib/sceneManager.ts`

```typescript
async initScene(sceneType: SceneType, renderer: THREE.WebGLRenderer) {
  // ... existing code ...

  switch (sceneType) {
    // ... existing cases ...
    case "yourscene":
      const data = SceneInitializers.initializeYourScene();
      this.scenes.set(sceneType, data.scene);
      this.cameras.set(sceneType, data.camera);
      break;
  }

  this.initializingScenes.delete(sceneType);
}
```

### 6. Add to MultiScenePortfolio.tsx

#### A. Update `getActiveScene()` function

```typescript
const getActiveScene = (progress: number): SceneType => {
  if (progress < SCENE_CONFIGS.mars.transitionStart) return "blackhole";
  if (progress < SCENE_CONFIGS.marssurface.transitionStart) return "mars";
  if (progress < SCENE_CONFIGS.earth.transitionStart) return "marssurface";
  if (progress < SCENE_CONFIGS.yourscene.transitionStart) return "earth";
  return "yourscene";
};
```

#### B. Update `getTransitionState()` scene order

```typescript
const sceneOrder: SceneType[] = [
  "blackhole",
  "mars",
  "marssurface",
  "earth",
  "yourscene",
];
```

#### C. Add to `updateScene()` switch in animate loop

```typescript
const updateScene = (sceneType: SceneType) => {
  // ... existing code ...

  if (sceneType === "yourscene") {
    SceneUpdaters.updateYourScene(scene, time, camera, currentScrollProgress);
  }
};
```

#### D. Add to disposal loop

```typescript
sceneOrder.forEach((sceneType) => {
  const isActive = sceneType === activeScene;
  const isBlackhole = sceneType === "blackhole";

  if (!isActive && !isBlackhole) {
    // ... disposal logic
  }
});
```

#### E. Add to cleanup in useEffect return

```typescript
["blackhole", "mars", "marssurface", "earth", "yourscene"].forEach(
  (sceneType) => {
    if (sceneManagerRef.current.hasScene(sceneType as SceneType)) {
      sceneManagerRef.current.disposeScene(sceneType as SceneType);
    }
  }
);
```

#### F. Add to resize handler

```typescript
const sceneOrder: SceneType[] = [
  "blackhole",
  "mars",
  "marssurface",
  "earth",
  "yourscene",
];
sceneOrder.forEach((sceneType) => {
  const camera = sceneManagerRef.current.getCamera(sceneType);
  if (camera) {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
});
```

### 7. (Optional) Add asset preloading in `lib/preloader.ts`

```typescript
static preloadYourSceneModel() {
  if (this.yourSceneCache) return;
  const loader = new GLTFLoader();
  loader.load("/models/yourscene.glb", (gltf) => {
    this.yourSceneCache = gltf.scene;
  });
}

static getYourSceneCache() {
  return this.yourSceneCache;
}
```

**That's it!** The memory management, transitions, and scroll behavior are automatic.

---

## 🎬 Content Loading System (CMS Integration)

### Current Status: ⚠️ **Blackhole Only**

Currently, the system only loads content for the blackhole scene:

```typescript
// In MultiScenePortfolio.tsx - CURRENT STATE
const preloadContent = async () => {
  const response = await fetch("/api/scenes?sceneType=blackhole&depth=2");
  const data = await response.json();
  if (data.docs?.[0]) {
    setContentData(data.docs[0]); // Only blackhole data
    AssetPreloader.cacheSceneData("blackhole", data.docs[0]);
  }
  setIsContentReady(true);
};
```

### ⚡ How Content Loading Works

**Two Separate Systems:**

1. **3D Assets** (Models, Textures) → `AssetPreloader` (lib/preloader.ts)
   - Progressively loads as user scrolls
   - Heavy files (GLB models, textures)
   - Already working correctly

2. **CMS Content** (Text, Images, Metadata) → API fetch in MultiScenePortfolio
   - Currently only blackhole
   - Light data (JSON, small images)
   - **Needs update for multiple scenes**

### 🔧 To Add Content for All Scenes:

**Option A: Unified Loading (Recommended)**

Load all scene content upfront:

```typescript
// In MultiScenePortfolio.tsx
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

    // Store all content in an object
    const allContent: Record<string, any> = {};
    results.forEach(({ sceneType, data }) => {
      if (data) allContent[sceneType] = data;
    });

    setContentData(allContent); // Now contentData is Record<SceneType, any>
    setIsContentReady(true);
  } catch (error) {
    console.error("Content preload error:", error);
    setIsContentReady(true);
  }
};
```

**Option B: Progressive Loading**

Load content as user scrolls (more complex):

```typescript
const [loadedScenes, setLoadedScenes] = useState<Set<SceneType>>(
  new Set(["blackhole"])
);
const [contentData, setContentData] = useState<Record<SceneType, any>>({});

useEffect(() => {
  const loadSceneContent = async (sceneType: SceneType) => {
    if (loadedScenes.has(sceneType)) return;

    try {
      const response = await fetch(
        `/api/scenes?sceneType=${sceneType}&depth=2`
      );
      const data = await response.json();
      if (data.docs?.[0]) {
        setContentData((prev) => ({ ...prev, [sceneType]: data.docs[0] }));
        setLoadedScenes((prev) => new Set([...prev, sceneType]));
      }
    } catch (error) {
      console.error(`Failed to load ${sceneType} content:`, error);
    }
  };

  // Load based on scroll progress
  Object.entries(SCENE_CONFIGS).forEach(([sceneType, config]) => {
    if (scrollProgress >= (config.preloadAt || 0)) {
      loadSceneContent(sceneType as SceneType);
    }
  });
}, [scrollProgress, loadedScenes]);
```

### 📝 Update UI Rendering

After loading all content, update the UI rendering section:

```typescript
{/* Blackhole UI */}
{!isLoading &&
  currentScene === "blackhole" &&
  !transitionState.isTransitioning &&
  contentData?.blackhole && <BlackholeHeroUI initialData={contentData.blackhole} />}

{/* Mars UI */}
{!isLoading &&
  currentScene === "mars" &&
  !transitionState.isTransitioning &&
  contentData?.mars && <MarsUI initialData={contentData.mars} />}

{/* Mars Surface UI */}
{!isLoading &&
  currentScene === "marssurface" &&
  !transitionState.isTransitioning &&
  contentData?.marssurface && <MarsSurfaceUI initialData={contentData.marssurface} />}

{/* Earth UI */}
{!isLoading &&
  currentScene === "earth" &&
  !transitionState.isTransitioning &&
  contentData?.earth && <EarthUI initialData={contentData.earth} />}

{/* Spaceship Corridor UI */}
{!isLoading &&
  currentScene === "spaceshipcorridor" &&
  !transitionState.isTransitioning &&
  contentData?.spaceshipcorridor && <SpaceshipCorridorUI initialData={contentData.spaceshipcorridor} />}
```

### 🎯 Preloader Integration

The `Preloader.tsx` component shows progress based on:

```typescript
isContentReady; // → CMS content loaded (currently only blackhole)
isSceneReady; // → First 3D scene (blackhole) initialized
```

**Current behavior:**

- 0-50%: CMS content loading
- 50-100%: Blackhole 3D scene initializing

**After adding all scenes:**

- 0-50%: ALL CMS content loading (parallel fetch)
- 50-100%: Blackhole 3D scene initializing
- Other 3D scenes load progressively during scroll (no loading screen)

### 📋 Content Loading Checklist:

- [ ] Update `contentData` type from `any` to `Record<SceneType, any>`
- [ ] Replace single fetch with multi-scene fetch (Option A or B)
- [ ] Create UI components for each scene (MarsUI, etc.)
- [ ] Update UI rendering section to show correct component per scene
- [ ] Test preloader progress with slow network throttling
- [ ] Verify all scenes have content in Payload CMS
- [ ] Add error handling for missing scene content

---

## 🎯 Key Architecture Benefits

✅ **Config-Driven**: Change scroll ranges in ONE place  
✅ **Memory Optimized**: Automatic disposal after transitions  
✅ **Bidirectional**: Smooth forward AND backward transitions  
✅ **Type-Safe**: Full TypeScript support  
✅ **Modular**: Each concern has its own file  
✅ **Scalable**: Easy to add new scenes  
✅ **Clean**: Production-ready (no debug logs)  
✅ **Progressive Loading**: 3D assets load on-demand  
✅ **CMS Integration**: Content from Payload CMS with Cloudinary

## 📦 What Each File Does

### `scenes.types.ts`

- TypeScript interfaces for type safety
- Scene data structures

### `scene.configs.ts` ⭐ **MOST IMPORTANT**

- Single source of truth for ALL scene behavior
- Scroll percentages and ranges
- Transition timing
- Preload timing
- Disposal rules
- Helper: `getLocalProgress()` - converts global scroll to scene-local (0-1)

### `preloader.ts`

- Singleton asset preloader for **3D models and textures**
- Caches models and textures
- Prevents duplicate loading
- Progressive loading during scroll
- Also caches CMS content via `cacheSceneData()`

### `sceneInitializers.ts`

- Creates THREE.js scenes
- Loads models and sets up lights
- Returns `{ scene, camera, additionalData? }`

### `sceneUpdaters.ts`

- Animation logic for each scene
- Camera movements using `getLocalProgress()`
- Object updates
- Uses config for all scroll calculations

### `sceneManager.ts` ⭐ **MEMORY MANAGEMENT**

- Manages scene lifecycle
- **Automatic disposal** based on config
- Prevents duplicate initialization
- Disposes geometries, materials, textures
- Triggers garbage collection (dev mode)

### `transitionManager.ts`

- Shader-based hexagonal wormhole transition
- Lazy initialization (only when transitioning)
- Automatic disposal after transition
- Bidirectional support
- Render target management

### `useBlackHoleScrollControl.ts`

- Custom React hook
- BlackHole-specific scroll behavior
- Isolated from main component

### `Preloader.tsx` ⭐ **LOADING SCREEN**

- Shows loading progress with smooth animations
- Two-stage loading: content (0-50%) + scene (50-100%)
- Fake progressive bar to prevent "stuck" appearance
- Clean transitions with "SYSTEM READY" message
- Controlled by `isContentReady` and `isSceneReady` props

### `MultiScenePortfolio.tsx`

- Main orchestrator (~250 lines)
- Wires everything together
- Handles scroll events
- Manages transition state
- Ensures blackhole initializes on load
- Memory management strategy
- **CMS content loading and distribution**

### UI Components (`BlackHoleUI.tsx`, etc.)

- Scene-specific overlay UI
- Receives CMS content as props
- Shows/hides based on current scene
- No transition interference
- Encrypted text animations
- JARVIS-style design system

---

## 🔄 Memory Management Strategy

### How It Works

1. **On Load**: Only blackhole initializes (~1.2GB)
2. **During Transition**: Both scenes load + render targets active (~2-3GB peak)
3. **After Transition**: Old scene disposed, render targets freed (~1.5-2.3GB)
4. **Blackhole Exception**: Never disposed (always accessible for backward scroll)

### Memory Pattern

```
Blackhole (start):    1.2GB   [blackhole only]
→ Mars transition:    2.0GB   [blackhole + mars + render targets]
→ Mars idle:          1.5GB   [blackhole + mars]
→ MarsSurface:        2.1GB   [transition peak]
→ MarsSurface idle:   1.8GB   [mars disposed, only blackhole + marssurface]
→ Earth:              2.2GB   [transition peak]
→ Earth idle:         2.3GB   [marssurface disposed]
← Back to start:      1.6GB   [earth disposed, back to baseline]
```

### Disposal Rules (in `scene.configs.ts`)

```typescript
shouldDispose: true; // Dispose when leaving scene (mars, marssurface, earth)
shouldDispose: false; // Keep in memory always (blackhole - for backward scroll)
```

## 🎬 Transition System

### Bidirectional Support

The transition shader automatically handles:

- **Forward**: Scene A → Scene B (progress 0→1)
- **Backward**: Scene B → Scene A (progress 1→0)

No additional code needed - just scroll in either direction!

### Transition Detection

```typescript
// Automatically detects transitions in BOTH directions
const transitionZone = 0.04; // 8% zone around transition point

// Forward: when crossing INTO next scene's start
// Backward: when crossing OUT OF current scene's start
```

### Customizing Transitions

To modify the transition effect, edit `public/shaders/HexTransitionShader.ts`:

- Change spiral/vortex math
- Adjust chromatic aberration
- Modify glow effects
- Change timing/easing

The shader is completely isolated - no need to touch other files.

## 💡 Pro Tips

### Performance

- Always use `getLocalProgress()` in updaters
- Store animation targets in `camera.userData` for smooth damping
- Batch related data in single operations
- Use proper disposal in `shouldDispose: true` configs

### Debugging (Dev Mode Only)

- FPS counter shows in bottom-left
- JS heap memory display (190MB is normal)
- Transition direction indicator
- Scene percentage indicator

### Common Patterns

**Camera Animation with Damping:**

```typescript
const targetPos = new THREE.Vector3(x, y, z);
camera.userData.targetPos = targetPos;
camera.position.lerp(targetPos, 0.05); // Smooth damping
```

**Cleanup on Scene Exit:**

```typescript
const localProgress = getLocalProgress(scrollProgress, "yourscene");
if (localProgress === null) {
  // Clean up userData when leaving
  camera.userData.targetPos = null;
  return;
}
```

**Phase-based Animations:**

```typescript
if (localProgress < 0.5) {
  // First half of scene
  const phase1 = localProgress / 0.5;
  // ...
} else {
  // Second half of scene
  const phase2 = (localProgress - 0.5) / 0.5;
  // ...
}
```

## 🐛 Troubleshooting

### Scene not appearing on load

- Check `isBlackholeInitialized` ref in animate loop
- Ensure scene is in `getActiveScene()` logic
- Verify `initScene()` is called

### Memory not decreasing after transition

- Verify `shouldDispose: true` in config
- Check disposal logic in SceneManager
- Ensure no external references to scene objects
- Check preloader isn't holding cached models

### Backward transitions not working

- Verify scene order in `getTransitionState()`
- Check both forward and backward loops exist
- Ensure scenes re-initialize when needed

### Transition stuttering

- Reduce `transitionZone` (currently 0.04)
- Optimize scene updaters
- Check for heavy computations in animate loop

### Content not loading for new scenes

- Verify scene content exists in Payload CMS with correct `sceneType`
- Check API endpoint returns data: `/api/scenes?sceneType=yourscene&depth=2`
- Ensure `contentData` type is `Record<SceneType, any>` not just `any`
- Check browser console for fetch errors
- Verify UI component receives correct prop: `contentData?.yourscene`

### Preloader stuck at 50%

- Check `isContentReady` state - should be true after content loads
- Check `isSceneReady` state - should be true after blackhole initializes
- Verify no errors in scene initialization
- Check console for preload errors

## 📊 Performance Benchmarks

**Target Metrics:**

- FPS: 60fps constant
- Memory: 1.2-2.3GB idle, 2-3GB during transitions
- JS Heap: ~190MB
- Transition duration: ~500ms (4% scroll zone)
- Content load: <2s on 3G

**If experiencing issues:**

- FPS < 50: Optimize scene complexity or updater logic
- Memory > 3GB idle: Check for disposal issues
- JS Heap > 300MB: Look for memory leaks in user code
- Content load > 5s: Optimize images in Cloudinary, check API response time

## 🎯 Summary

This architecture provides:

1. **Memory efficiency** - Scenes disposed when not needed
2. **Smooth transitions** - Shader-based with bidirectional support
3. **Easy maintenance** - Each file has single responsibility
4. **Type safety** - Full TypeScript coverage
5. **Scalability** - Add scenes by following 7-step guide
6. **CMS Integration** - Content from Payload CMS with Cloudinary
7. **Progressive Loading** - 3D assets load on-demand, content upfront
8. **Clean UX** - Single preloader, no mid-scroll interruptions

The memory management is **automatic** based on your config. Just define your scenes in `scene.configs.ts` and the system handles the rest!

---

## 🔮 Future Improvements

### When Adding Content for All Scenes:

1. **Update content loading** (see "Content Loading System" section)
2. **Create UI components** for each scene (copy BlackHoleUI pattern)
3. **Test preloader** with network throttling
4. **Verify CMS content** exists for all scenes
5. **Add error boundaries** for missing content

### Performance Optimizations:

- Implement texture compression
- Add LOD (Level of Detail) for distant objects
- Use instanced rendering for repeated geometry
- Consider WebP images for CMS content

### Feature Additions:

- Add audio system with positional sound
- Implement particle systems for effects
- Add interactive hotspots in scenes
- Create admin panel for real-time scene editing

---

**Remember**: When in doubt, start with `scene.configs.ts` - it's the single source of truth! 🎯

For content loading questions, check the "Content Loading System" section. The preloader will work correctly once you implement unified or progressive content loading! 🚀
