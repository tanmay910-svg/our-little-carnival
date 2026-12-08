# TECHNICAL ARCHITECTURE

## Existing Project
The current project uses:
- React
- TypeScript
- Vite
- Three.js
- React Three Fiber
- Drei
- Zustand (if already configured)

Inspect package.json and the existing source code before changing dependencies.

## Architecture Principles
1. Preserve working features.
2. Separate rendering from gameplay logic.
3. Keep components modular.
4. Use typed interfaces.
5. Keep dialogue and personalization data-driven.
6. Avoid giant monolithic components.
7. Build incrementally and test each milestone.

## Proposed Modules

### Player
Responsible for:
- Input.
- Movement.
- Physics/collision.
- Animation state.
- Interaction detection.

### Companion
Responsible for:
- Following.
- Navigation.
- Distance management.
- Contextual reactions.
- Dialogue triggers.
- Paired animations.

### World
Responsible for:
- Environment.
- Lighting.
- Atmosphere.
- Vegetation.
- Carnival zones.
- Landmarks.

### Attractions
Each attraction should be independently implemented.

Suggested interface:
- Enter attraction.
- Start interaction.
- Play ride or activity.
- Exit attraction.
- Restore normal player controls.

### Interaction System
Use a reusable interaction system.

Objects should expose:
- Unique ID.
- Interaction label.
- Interaction range.
- Interaction callback.
- Optional animation.
- Optional dialogue.

### Dialogue System
Keep dialogue in JSON or TypeScript data files.

Support:
- Contextual dialogue.
- Multi-line conversations.
- Character identity.
- Trigger conditions.
- Optional player responses.

### Game State
Use a centralized state store for:
- Current zone.
- Player state.
- Companion state.
- Active interaction.
- Completed attractions.
- Collected rewards.
- Audio preferences.
- Finale progression.

### Audio
Support:
- Background music.
- Ambient carnival sounds.
- UI sounds.
- Attraction sounds.
- Interaction sounds.
- Mute and volume controls.

### Asset Management
Store models, textures, audio and images under public/assets.

Prefer GLB/GLTF models.

Create fallback assets where models are unavailable.

### Performance
- Lazy-load large assets.
- Use instanced meshes.
- Dispose unused geometries and materials.
- Limit dynamic lights.
- Optimize shadows.
- Avoid unnecessary React re-renders.
- Support desktop browsers first, then improve mobile support.

### Testing
Test:
- Development server startup.
- TypeScript compilation.
- Browser console.
- Player movement.
- Companion following.
- Camera behavior.
- Zone transitions.
- Attraction interactions.
- Mini-game completion.
- Birthday finale.
