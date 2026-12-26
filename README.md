# Tale-Bot Carnival

An interactive classroom presentation for kindergarten robotics, Weeks 17–20. It has 41 slides with playable games about turning, reading arrow cards and coding a robot.

| Week | Ride | Idea |
|---|---|---|
| 17 | Spinning Teacups | A turn changes where you face, not where you are |
| 18 | Bumper Cars | Turn first, then go |
| 19 | Roller Coaster Train | Two turns: the second starts from the new front |
| 20 | Build a Coaster | Code the same climbs on Tale-Bot |

## Open it

Open `index.html` in Chrome or Edge. There is nothing to install or build.

To host it on GitHub Pages: **Settings → Pages → Deploy from a branch → main → / (root)**.

## Use it in class

- **Next**, the arrow keys or a swipe change the slide.
- **N** opens the teacher notes and timer. **F** is full screen.
- `#week-18-8` at the end of the address opens Week 18, slide 8.

## Change it

| File | What is in it |
|---|---|
| `js/lessons.js` | Lesson text, minutes, teacher notes and the game on each slide |
| `js/games.js` | The games, the music and the map of Carnival Town |
| `js/art.js` | The drawings |
| `js/app.js` | Home page, slide navigation, notes and timer |
| `css/style.css` | Colours and layout |
| `assets/mat.jpg` | The Carnival Town mat |

`python tools/make_offline.py` packs everything into one file, `offline.html`, for a computer without internet.
