# OUR LITTLE CARNIVAL
## Game Design Document

### 1. Project Overview
Our Little Carnival is a personalized, romantic, playable 3D birthday adventure created for Sonakshi by Tanmay.

It is a browser-based 3D exploration game set inside a magical nighttime carnival.

The experience should feel like entering a small, beautiful, living world rather than visiting a conventional birthday webpage.

### 2. Core Experience
- Sonakshi controls the main playable character.
- Tanmay is represented by a second character controlled by scripted AI/game logic.
- Tanmay accompanies Sonakshi throughout the experience.
- Players explore attractions, interact with objects and discover personalized moments.
- The experience culminates in a special birthday surprise.

### 3. Player Character
The main character represents Sonakshi.

Requirements:
- Stylized, polished 3D appearance.
- Third-person movement.
- Walking and running.
- Idle animations.
- Jumping if appropriate.
- Interaction animations.
- Smooth animation transitions.
- Customizable appearance and outfit.

Keyboard controls:
- WASD / Arrow keys: Movement.
- Shift: Run.
- Space: Jump, if implemented.
- E: Interact.
- Escape: Pause menu.

Provide on-screen controls for users unfamiliar with keyboard controls.

### 4. Companion Character
Tanmay is an autonomous scripted companion.

He must NOT require direct player control.

Behavior:
- Follow Sonakshi naturally.
- Maintain comfortable distance.
- Stop when she stops.
- Catch up when she moves away.
- Avoid obstacles.
- Turn toward her during conversations.
- Trigger contextual dialogue.
- Participate in paired interactions.
- Join her on selected rides.

Companion states:
FOLLOW
IDLE
APPROACH
INTERACT
DIALOGUE
HOLD_HANDS
RIDE_TOGETHER
CELEBRATION

Use animation locks for paired animations so that characters remain synchronized.

### 5. Main Carnival Zones

ZONE 1: Grand Entrance
- Decorative illuminated entrance.
- Welcome signage.
- Beautiful pathway.
- First introduction and tutorial.

ZONE 2: Central Carnival Plaza
- Large open gathering area.
- Ferris wheel visible from the plaza.
- Decorative fountains, benches and lighting.
- Carnival stalls and NPC decorations.

ZONE 3: Sky District
- Large interactive Ferris wheel.
- Ride boarding and exit interaction.
- Scenic view from the top.
- Special conversation during the ride.

ZONE 4: Game Street
- Ring toss.
- Target shooting using harmless carnival game mechanics.
- Prize collection.
- Balloon popping.
- Score and reward system.

ZONE 5: Fantasy Garden
- Beautiful carousel.
- Flower beds.
- Glowing trees.
- Lanterns and magical particles.
- Romantic interaction points.

ZONE 6: Secret Garden
- Hidden final destination.
- Personalized memories.
- Birthday message.
- Special celebration sequence.

### 6. Mini-games
Build polished, playable mini-games:
- Ring Toss.
- Balloon Pop.
- Prize Challenge.
- Optional memory matching game.

Each game should have:
- Clear instructions.
- Playable mechanics.
- Score or completion state.
- Feedback and rewards.
- Restart option.

### 7. Progression
The experience should encourage exploration.

Suggested flow:
Entrance -> Central Plaza -> Game Street -> Sky District -> Fantasy Garden -> Secret Garden.

Do not force a rigid sequence unless needed for the final story.

### 8. Birthday Finale
The final sequence should:
- Guide Sonakshi to the Secret Garden.
- Create a cinematic transition.
- Display personalized birthday wishes.
- Include carefully designed visual effects.
- Present a meaningful final message from Tanmay.
- Allow the player to explore the garden after the celebration.

Keep personal messages and memories editable through separate data files.

### 9. User Experience
- No unnecessary loading screens.
- Smooth transitions.
- Clear interaction prompts.
- Pause and resume support.
- Sound controls.
- Responsive interface.
- Comfortable camera movement.
- Avoid motion sickness.

### 10. Quality Standard
This should feel like a polished small indie 3D game, not a collection of primitive shapes.

Use cohesive art direction, consistent lighting, detailed environments and expressive character animations.
