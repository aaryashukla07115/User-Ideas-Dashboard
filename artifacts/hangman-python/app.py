import streamlit as st
import random
import json
import time
from datetime import datetime

# ─────────────────────────────────────────────
#  PAGE CONFIG
# ─────────────────────────────────────────────
st.set_page_config(
    page_title="HangmanPro — Python",
    page_icon="🎯",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ─────────────────────────────────────────────
#  CUSTOM CSS  (dark purple / cyan theme)
# ─────────────────────────────────────────────
st.markdown("""
<style>
/* Import font */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&family=JetBrains+Mono:wght@400;600&display=swap');

html, body, [class*="css"] { font-family: 'Inter', sans-serif; }

/* Dark background */
.stApp { background: #0f0a1a; color: #e2e8f0; }
section[data-testid="stSidebar"] { background: #130d24 !important; border-right: 1px solid #2d1f5e; }
section[data-testid="stSidebar"] * { color: #c4b5fd !important; }

/* Buttons */
.stButton > button {
    background: linear-gradient(135deg, #7c3aed, #06b6d4) !important;
    color: white !important; border: none !important;
    border-radius: 12px !important; font-weight: 700 !important;
    padding: 0.5rem 1.5rem !important; transition: all 0.2s !important;
    box-shadow: 0 4px 15px rgba(124,58,237,0.3) !important;
}
.stButton > button:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 8px 25px rgba(124,58,237,0.5) !important;
}

/* Cards */
.card {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(124,58,237,0.25);
    border-radius: 16px; padding: 1.2rem; margin-bottom: 0.75rem;
}
.card-purple {
    background: linear-gradient(135deg, rgba(124,58,237,0.15), rgba(124,58,237,0.05));
    border: 1px solid rgba(124,58,237,0.35); border-radius: 16px; padding: 1.2rem;
}
.card-cyan {
    background: linear-gradient(135deg, rgba(6,182,212,0.15), rgba(6,182,212,0.05));
    border: 1px solid rgba(6,182,212,0.35); border-radius: 16px; padding: 1.2rem;
}
.card-green {
    background: linear-gradient(135deg, rgba(34,197,94,0.15), rgba(34,197,94,0.05));
    border: 1px solid rgba(34,197,94,0.35); border-radius: 16px; padding: 1.2rem;
}
.card-red {
    background: linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.05));
    border: 1px solid rgba(239,68,68,0.35); border-radius: 16px; padding: 1.2rem;
}

/* Hangman SVG area */
.hangman-box {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(124,58,237,0.2);
    border-radius: 16px; padding: 1rem; text-align: center;
}

/* Word display */
.word-letter {
    display: inline-block; font-size: 2rem; font-weight: 900;
    font-family: 'JetBrains Mono', monospace;
    margin: 0 0.25rem; min-width: 2rem; text-align: center;
    border-bottom: 3px solid #7c3aed; color: #a78bfa; padding-bottom: 4px;
}
.word-blank {
    display: inline-block; font-size: 2rem; font-weight: 900;
    font-family: 'JetBrains Mono', monospace;
    margin: 0 0.25rem; min-width: 2rem; text-align: center;
    border-bottom: 3px solid #4c1d95; color: transparent; padding-bottom: 4px;
}

/* Keyboard buttons */
.key-btn {
    display: inline-block; width: 42px; height: 42px;
    background: rgba(124,58,237,0.2); border: 1px solid rgba(124,58,237,0.4);
    border-radius: 10px; font-size: 1rem; font-weight: 700;
    line-height: 42px; text-align: center; cursor: pointer;
    margin: 3px; transition: all 0.15s; color: #c4b5fd;
}
.key-correct { background: rgba(34,197,94,0.25) !important; border-color: #22c55e !important; color: #4ade80 !important; }
.key-wrong   { background: rgba(239,68,68,0.2)  !important; border-color: #ef4444 !important; color: #f87171 !important; text-decoration: line-through; }

/* Achievements */
.achiev-locked   { filter: grayscale(80%); opacity: 0.5; }
.achiev-unlocked { border-color: #a78bfa !important; background: rgba(124,58,237,0.12) !important; }

/* Code block */
.code-area {
    background: #0d0821; border: 1px solid rgba(124,58,237,0.3);
    border-radius: 12px; padding: 1rem;
    font-family: 'JetBrains Mono', monospace; font-size: 0.8rem;
    color: #c4b5fd; overflow-x: auto; white-space: pre;
}

/* Stat number */
.stat-num { font-size: 2.2rem; font-weight: 900; }
.stat-label { font-size: 0.75rem; opacity: 0.65; }

/* Progress bar override */
.stProgress > div > div > div { background: linear-gradient(90deg, #7c3aed, #06b6d4) !important; border-radius: 99px !important; }
.stProgress > div > div { background: rgba(255,255,255,0.06) !important; border-radius: 99px !important; }

/* Metric */
[data-testid="stMetricValue"] { color: #a78bfa; font-weight: 900; font-size: 2rem; }
[data-testid="stMetricLabel"] { color: #94a3b8; }

/* Title gradient */
.grad-title { background: linear-gradient(135deg, #a78bfa, #22d3ee); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

/* Input */
.stTextInput > div > div > input {
    background: rgba(255,255,255,0.05) !important;
    border: 1px solid rgba(124,58,237,0.4) !important;
    border-radius: 12px !important; color: #e2e8f0 !important;
}

/* Selectbox */
.stSelectbox > div > div {
    background: rgba(255,255,255,0.05) !important;
    border: 1px solid rgba(124,58,237,0.4) !important;
    border-radius: 12px !important;
}

/* Alert */
.stSuccess { background: rgba(34,197,94,0.1) !important; border: 1px solid rgba(34,197,94,0.3) !important; border-radius: 12px !important; }
.stError   { background: rgba(239,68,68,0.1)  !important; border: 1px solid rgba(239,68,68,0.3)  !important; border-radius: 12px !important; }
.stWarning { background: rgba(234,179,8,0.1)  !important; border: 1px solid rgba(234,179,8,0.3)  !important; border-radius: 12px !important; }
.stInfo    { background: rgba(6,182,212,0.1)   !important; border: 1px solid rgba(6,182,212,0.3)   !important; border-radius: 12px !important; }

/* Hide Streamlit branding */
#MainMenu { visibility: hidden; }
footer    { visibility: hidden; }
</style>
""", unsafe_allow_html=True)

# ─────────────────────────────────────────────
#  WORD BANK  (8 categories)
# ─────────────────────────────────────────────
WORDS = {
    "🐍 Python": [
        ("variable","A named storage location for data"),
        ("function","A reusable block of code"),
        ("algorithm","Step-by-step problem-solving instructions"),
        ("exception","An error that disrupts program flow"),
        ("decorator","A function that modifies another function"),
        ("generator","An iterator created with yield"),
        ("comprehension","A concise way to create lists/dicts"),
        ("inheritance","OOP mechanism to reuse class behavior"),
        ("polymorphism","Many forms — one interface, multiple implementations"),
        ("encapsulation","Bundling data and methods in a class"),
        ("recursion","A function calling itself"),
        ("iteration","Repeating a process over a sequence"),
        ("debugging","Finding and fixing errors in code"),
        ("module","A Python file containing reusable code"),
        ("library","Collection of modules for specific tasks"),
    ],
    "🔬 Science": [
        ("gravity","Force pulling objects toward each other"),
        ("photosynthesis","Plants converting sunlight to energy"),
        ("electron","Negatively charged subatomic particle"),
        ("molecule","Two or more atoms bonded together"),
        ("evolution","Change in species over generations"),
        ("hypothesis","A testable prediction"),
        ("experiment","A controlled test of a hypothesis"),
        ("radiation","Energy emitted as waves or particles"),
        ("osmosis","Movement of water through a membrane"),
        ("mitosis","Cell division process"),
        ("neutron","Neutral particle in the nucleus"),
        ("catalyst","Substance that speeds up a reaction"),
        ("chromosome","DNA-carrying structure in cells"),
        ("ecosystem","Community of living and nonliving things"),
        ("relativity","Einstein's theory of space and time"),
    ],
    "💻 Technology": [
        ("algorithm","Step-by-step computational procedure"),
        ("database","Organized collection of structured data"),
        ("encryption","Converting data to a secure format"),
        ("bandwidth","Data transfer capacity of a network"),
        ("interface","Point of interaction between systems"),
        ("protocol","Rules for data communication"),
        ("compiler","Translates source code to machine code"),
        ("recursion","Method calling itself with smaller input"),
        ("virtualization","Creating virtual versions of resources"),
        ("blockchain","Distributed ledger technology"),
        ("kubernetes","Container orchestration platform"),
        ("microservice","Small independent deployable service"),
        ("latency","Delay before data transfer begins"),
        ("repository","Storage location for code"),
        ("framework","Reusable code structure for applications"),
    ],
    "🎬 Movies": [
        ("inception","Christopher Nolan dream heist film"),
        ("avengers","Marvel superhero team-up movie"),
        ("interstellar","Space exploration and wormhole film"),
        ("parasite","Korean Palme dOr winning thriller"),
        ("matrix","Simulated reality cyberpunk film"),
        ("gladiator","Roman warrior revenge epic"),
        ("titanic","Iceberg disaster romance film"),
        ("joker","DC villain origin story"),
        ("dune","Frank Herbert sci-fi epic"),
        ("avatar","Pandora alien world blockbuster"),
        ("arrival","Alien linguistics mystery film"),
        ("tenet","Time inversion espionage thriller"),
        ("oppenheimer","Atomic bomb story film"),
        ("barbie","Plastic doll adventure film"),
        ("gravity","Space survival thriller"),
    ],
    "⚽ Sports": [
        ("cricket","Bat and ball sport popular in India"),
        ("basketball","Hoop shooting team sport"),
        ("marathon","Long distance running race"),
        ("volleyball","Net sport with six players per side"),
        ("badminton","Racket sport with a shuttlecock"),
        ("swimming","Water locomotion competitive sport"),
        ("football","Kicking ball into goal sport"),
        ("archery","Bow and arrow precision sport"),
        ("wrestling","Grappling combat sport"),
        ("gymnastics","Acrobatic floor and apparatus sport"),
        ("skateboard","Riding a wheeled plank sport"),
        ("snowboard","Riding snow on a single board"),
        ("triathlon","Swimming cycling running combined"),
        ("decathlon","Ten track and field events"),
        ("fencing","Sword fighting sport"),
    ],
    "🌍 Geography": [
        ("everest","Worlds highest mountain"),
        ("amazon","Largest river in South America"),
        ("sahara","Largest hot desert in Africa"),
        ("antarctica","Southernmost ice-covered continent"),
        ("himalaya","Mountain range in South Asia"),
        ("pacific","Largest ocean on Earth"),
        ("victoria","Largest lake in Africa"),
        ("nile","Longest river in Africa"),
        ("gobi","Desert in East Asia"),
        ("tundra","Cold treeless Arctic biome"),
        ("peninsula","Land surrounded by water on three sides"),
        ("archipelago","Group of islands"),
        ("plateau","Flat elevated landform"),
        ("latitude","Angular distance north or south of equator"),
        ("longitude","Angular distance east or west of meridian"),
    ],
    "🎵 Music": [
        ("melody","Sequence of musical notes"),
        ("harmony","Combination of simultaneous notes"),
        ("rhythm","Pattern of sounds over time"),
        ("symphony","Elaborate musical composition"),
        ("improvise","Compose or perform spontaneously"),
        ("crescendo","Gradual increase in loudness"),
        ("octave","Interval of eight notes"),
        ("chord","Three or more notes played together"),
        ("acoustic","Sounds produced without electronics"),
        ("frequency","Number of sound waves per second"),
        ("tempo","Speed of a musical piece"),
        ("lyrics","Words of a song"),
        ("ensemble","Group of musicians performing together"),
        ("orchestra","Large group of musicians"),
        ("percussion","Instruments played by striking"),
    ],
    "📚 Literature": [
        ("metaphor","Direct comparison between two things"),
        ("protagonist","Main character in a story"),
        ("antagonist","Character opposing the protagonist"),
        ("narrative","A spoken or written account"),
        ("allegory","Story with a hidden meaning"),
        ("symbolism","Using symbols to represent ideas"),
        ("foreshadow","Hint about future plot events"),
        ("soliloquy","Character speaking thoughts aloud"),
        ("hyperbole","Extreme exaggeration for effect"),
        ("paradox","Statement that seems contradictory"),
        ("dialogue","Conversation between characters"),
        ("climax","Turning point of highest tension"),
        ("epilogue","Concluding section after main story"),
        ("prologue","Introduction before main story"),
        ("anthology","Collection of literary works"),
    ],
}

HANGMAN_STAGES = [
    """
   ╔══════╗
   ║      │
          │
          │
          │
          │
   ╚══════╧══""",
    """
   ╔══════╗
   ║      │
   O      │
          │
          │
          │
   ╚══════╧══""",
    """
   ╔══════╗
   ║      │
   O      │
   │      │
          │
          │
   ╚══════╧══""",
    """
   ╔══════╗
   ║      │
   O      │
  ╱│      │
          │
          │
   ╚══════╧══""",
    """
   ╔══════╗
   ║      │
   O      │
  ╱│╲     │
          │
          │
   ╚══════╧══""",
    """
   ╔══════╗
   ║      │
   O      │
  ╱│╲     │
  ╱       │
          │
   ╚══════╧══""",
    """
   ╔══════╗
   ║      │
   O      │
  ╱│╲     │
  ╱ ╲     │
          │
   ╚══════╧══""",
]

HANGMAN_COLORS = ["#a78bfa","#a78bfa","#facc15","#fb923c","#f97316","#ef4444","#dc2626"]

MAX_WRONG = 6
ALL_CATEGORIES = list(WORDS.keys())

# Campaign level → difficulty
def level_difficulty(lvl):
    if lvl <= 10:  return "easy"
    if lvl <= 20:  return "medium"
    if lvl <= 30:  return "hard"
    return "timed"

def level_phase(lvl):
    if lvl <= 10:  return ("🟢 Easy",   "#4ade80")
    if lvl <= 20:  return ("🟡 Medium", "#facc15")
    if lvl <= 30:  return ("🔴 Hard",   "#f87171")
    return ("⏱️ Timed",  "#22d3ee")

def pick_word(cat, difficulty):
    pool = WORDS.get(cat, WORDS[ALL_CATEGORIES[0]])
    if difficulty == "easy":    pool = pool[:5]
    elif difficulty == "medium": pool = pool[5:10]
    elif difficulty == "hard":   pool = pool[10:]
    else:                        pool = pool  # timed uses all
    if not pool:
        pool = WORDS[ALL_CATEGORIES[0]]
    return random.choice(pool)

# ─────────────────────────────────────────────
#  SESSION STATE INIT
# ─────────────────────────────────────────────
def init_state():
    defaults = {
        "players": [],
        "current_player_id": None,
        "page": "login",
        "game": None,
        "history": [],
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v

init_state()

# ─────────────────────────────────────────────
#  HELPERS — player management
# ─────────────────────────────────────────────
def get_player(pid=None):
    pid = pid or st.session_state.current_player_id
    for p in st.session_state.players:
        if p["id"] == pid:
            return p
    return None

def add_player(name, avatar):
    pid = f"p_{int(time.time()*1000)}_{random.randint(100,999)}"
    p = {
        "id": pid, "name": name, "avatar": avatar,
        "wins": 0, "losses": 0, "total_games": 0,
        "current_streak": 0, "best_streak": 0,
        "perfect_wins": 0, "campaign_level": 1,
        "created": datetime.now().strftime("%d %b %Y"),
    }
    st.session_state.players.append(p)
    return p

def update_player(pid, **kwargs):
    for p in st.session_state.players:
        if p["id"] == pid:
            p.update(kwargs)

def record_game(pid, word, cat, result, wrong_count):
    p = get_player(pid)
    if not p:
        return
    p["total_games"] += 1
    if result == "win":
        p["wins"] += 1
        p["current_streak"] += 1
        p["best_streak"] = max(p["best_streak"], p["current_streak"])
        if wrong_count == 0:
            p["perfect_wins"] += 1
    else:
        p["losses"] += 1
        p["current_streak"] = 0

    st.session_state.history.append({
        "player_id": pid,
        "player_name": p["name"],
        "avatar": p["avatar"],
        "word": word,
        "category": cat,
        "result": result,
        "wrong": wrong_count,
        "date": datetime.now().strftime("%d %b %H:%M"),
    })

# ─────────────────────────────────────────────
#  GAME STATE
# ─────────────────────────────────────────────
def start_game(cat, difficulty, campaign_lvl=None):
    word, hint = pick_word(cat, difficulty)
    st.session_state.game = {
        "word": word.lower(),
        "hint": hint,
        "category": cat,
        "difficulty": difficulty,
        "campaign_lvl": campaign_lvl,
        "guessed": set(),
        "wrong": [],
        "status": "playing",  # playing / won / lost
        "start_time": time.time(),
        "timed": difficulty == "timed",
        "time_limit": 90,
        "powerups": {
            "extra_life": False,
            "reveal_vowel": False,
            "skip_letter": False,
        },
        "extra_life_used": False,
    }

def game_wrong_count():
    g = st.session_state.game
    if not g:
        return 0
    return len(g["wrong"])

def game_max_wrong():
    g = st.session_state.game
    if not g:
        return MAX_WRONG
    return MAX_WRONG + (1 if g["powerups"]["extra_life"] else 0)

def guess_letter(letter):
    g = st.session_state.game
    if not g or g["status"] != "playing":
        return
    letter = letter.lower()
    if letter in g["guessed"] or letter in g["wrong"]:
        return
    if letter in g["word"]:
        g["guessed"].add(letter)
    else:
        g["wrong"].append(letter)
    # check win
    if all(c in g["guessed"] for c in g["word"]):
        g["status"] = "won"
        pid = st.session_state.current_player_id
        record_game(pid, g["word"], g["category"], "win", len(g["wrong"]))
        p = get_player(pid)
        if p and g["campaign_lvl"]:
            new_lvl = min(g["campaign_lvl"] + 1, 41)
            p["campaign_level"] = new_lvl
    # check loss
    elif len(g["wrong"]) >= game_max_wrong():
        g["status"] = "lost"
        pid = st.session_state.current_player_id
        record_game(pid, g["word"], g["category"], "loss", len(g["wrong"]))

def use_powerup(ptype):
    g = st.session_state.game
    if not g:
        return
    if ptype == "reveal_vowel":
        g["powerups"]["reveal_vowel"] = True
        vowels = [v for v in "aeiou" if v in g["word"] and v not in g["guessed"]]
        if vowels:
            v = random.choice(vowels)
            g["guessed"].add(v)
            if all(c in g["guessed"] for c in g["word"]):
                g["status"] = "won"
                pid = st.session_state.current_player_id
                record_game(pid, g["word"], g["category"], "win", len(g["wrong"]))
                p = get_player(pid)
                if p and g["campaign_lvl"]:
                    p["campaign_level"] = min(g["campaign_lvl"] + 1, 41)
    elif ptype == "extra_life":
        g["powerups"]["extra_life"] = True
    elif ptype == "skip_letter":
        g["powerups"]["skip_letter"] = True
        consonants = [c for c in g["word"] if c not in "aeiou" and c not in g["guessed"]]
        if consonants:
            c = random.choice(consonants)
            g["guessed"].add(c)
            if all(ch in g["guessed"] for ch in g["word"]):
                g["status"] = "won"
                pid = st.session_state.current_player_id
                record_game(pid, g["word"], g["category"], "win", len(g["wrong"]))
                p = get_player(pid)
                if p and g["campaign_lvl"]:
                    p["campaign_level"] = min(g["campaign_lvl"] + 1, 41)

# ─────────────────────────────────────────────
#  ACHIEVEMENTS
# ─────────────────────────────────────────────
ACHIEVEMENTS = [
    {"id":"first_win",  "icon":"🏆","title":"First Blood",      "desc":"Win your first game",            "rarity":"common",    "check": lambda p,h: p["wins"] >= 1},
    {"id":"five_wins",  "icon":"⭐","title":"Getting Warmed Up","desc":"Win 5 games",                    "rarity":"common",    "check": lambda p,h: p["wins"] >= 5},
    {"id":"ten_wins",   "icon":"🌟","title":"Word Warrior",     "desc":"Win 10 games",                   "rarity":"rare",      "check": lambda p,h: p["wins"] >= 10},
    {"id":"twenty_five","icon":"💫","title":"Vocab Ninja",      "desc":"Win 25 games",                   "rarity":"epic",      "check": lambda p,h: p["wins"] >= 25},
    {"id":"perfect",    "icon":"✨","title":"Flawless",         "desc":"Win with zero wrong guesses",    "rarity":"rare",      "check": lambda p,h: p["perfect_wins"] >= 1},
    {"id":"3_perfect",  "icon":"💎","title":"Diamond Mind",     "desc":"3 perfect wins",                 "rarity":"epic",      "check": lambda p,h: p["perfect_wins"] >= 3},
    {"id":"streak3",    "icon":"🔥","title":"On Fire",          "desc":"Win 3 in a row",                 "rarity":"common",    "check": lambda p,h: p["best_streak"] >= 3},
    {"id":"streak5",    "icon":"🌋","title":"Unstoppable",      "desc":"Win 5 in a row",                 "rarity":"rare",      "check": lambda p,h: p["best_streak"] >= 5},
    {"id":"streak10",   "icon":"⚡","title":"Legend",           "desc":"Win 10 in a row",                "rarity":"legendary", "check": lambda p,h: p["best_streak"] >= 10},
    {"id":"10_games",   "icon":"🎮","title":"Regular Player",   "desc":"Play 10 games",                  "rarity":"common",    "check": lambda p,h: p["total_games"] >= 10},
    {"id":"50_games",   "icon":"🕹️","title":"Dedicated",        "desc":"Play 50 games",                  "rarity":"rare",      "check": lambda p,h: p["total_games"] >= 50},
    {"id":"explorer",   "icon":"🌈","title":"Explorer",         "desc":"Play all 8 categories",          "rarity":"epic",      "check": lambda p,h: len({e["category"] for e in h if e["player_id"]==p["id"]}) >= 8},
    {"id":"comeback",   "icon":"🦅","title":"Comeback King",    "desc":"Win after 3 losses",             "rarity":"rare",      "check": lambda p,h: p["wins"] >= 1 and p["losses"] >= 3},
    {"id":"century",    "icon":"👑","title":"Century Club",     "desc":"Win 100 games",                  "rarity":"legendary", "check": lambda p,h: p["wins"] >= 100},
    {"id":"campaign40", "icon":"🎖️","title":"Campaign Master",  "desc":"Complete all 40 campaign levels","rarity":"legendary", "check": lambda p,h: p.get("campaign_level",1) >= 41},
]

RARITY_COLOR = {"common":"#94a3b8","rare":"#38bdf8","epic":"#c084fc","legendary":"#fbbf24"}

# ─────────────────────────────────────────────
#  RENDER HELPERS
# ─────────────────────────────────────────────
def render_hangman(wrong):
    color = HANGMAN_COLORS[min(wrong, 6)]
    stage = HANGMAN_STAGES[min(wrong, 6)]
    st.markdown(f"""
    <div class="hangman-box">
      <pre style="color:{color};font-size:1.1rem;font-family:'JetBrains Mono',monospace;margin:0;line-height:1.6">{stage}</pre>
      <div style="color:{color};font-weight:700;margin-top:0.5rem">{wrong}/{MAX_WRONG} wrong guesses</div>
    </div>""", unsafe_allow_html=True)

def render_word(word, guessed):
    parts = []
    for c in word:
        if c in guessed:
            parts.append(f'<span class="word-letter">{c.upper()}</span>')
        else:
            parts.append('<span class="word-blank">_</span>')
    st.markdown(
        f'<div style="text-align:center;letter-spacing:4px;margin:1rem 0">{"".join(parts)}</div>',
        unsafe_allow_html=True
    )

def render_keyboard(guessed, wrong):
    rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"]
    for row in rows:
        cols = st.columns(len(row))
        for i, letter in enumerate(row):
            with cols[i]:
                if letter in wrong:
                    st.markdown(f'<div class="key-btn key-wrong">{letter.upper()}</div>', unsafe_allow_html=True)
                elif letter in guessed:
                    st.markdown(f'<div class="key-btn key-correct">{letter.upper()}</div>', unsafe_allow_html=True)
                else:
                    if st.button(letter.upper(), key=f"key_{letter}", use_container_width=True):
                        guess_letter(letter)
                        st.rerun()

# ─────────────────────────────────────────────
#  PAGE: LOGIN
# ─────────────────────────────────────────────
def page_login():
    col_hero, col_form = st.columns([3, 2], gap="large")

    with col_hero:
        st.markdown('<h1 class="grad-title" style="font-size:3.5rem;font-weight:900;margin-bottom:0">HangmanPro</h1>', unsafe_allow_html=True)
        st.markdown('<p style="color:#94a3b8;margin-top:0.25rem;margin-bottom:1.5rem">🐍 Built with Python · CodeAlpha Internship · Task 1</p>', unsafe_allow_html=True)
        st.markdown('<p style="color:#c4b5fd;font-size:1.05rem;max-width:500px">A <b style="color:#a78bfa">full-featured</b> word-guessing game with a 40-level campaign, power-ups, achievements, and an interactive Python code reference.</p>', unsafe_allow_html=True)

        st.markdown("""
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:1.5rem;max-width:520px">
          <div class="card"><b>🗺️ 40-Level Campaign</b><br><span style="color:#94a3b8;font-size:0.85rem">Easy → Medium → Hard → Timed</span></div>
          <div class="card"><b>⚡ Power-ups</b><br><span style="color:#94a3b8;font-size:0.85rem">Extra life, reveal vowel & more</span></div>
          <div class="card"><b>🏅 15 Achievements</b><br><span style="color:#94a3b8;font-size:0.85rem">Unlock badges as you master words</span></div>
          <div class="card"><b>📚 8 Categories</b><br><span style="color:#94a3b8;font-size:0.85rem">120+ words across all topics</span></div>
          <div class="card"><b>🐍 Python Code</b><br><span style="color:#94a3b8;font-size:0.85rem">See the full source code explained</span></div>
          <div class="card"><b>🏆 Leaderboard</b><br><span style="color:#94a3b8;font-size:0.85rem">Compete with multiple players</span></div>
        </div>
        """, unsafe_allow_html=True)

        st.markdown("""
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:1.5rem">
          <span style="background:rgba(124,58,237,0.2);border:1px solid rgba(124,58,237,0.4);border-radius:99px;padding:4px 14px;font-size:0.8rem;color:#c4b5fd">Python 3.11</span>
          <span style="background:rgba(6,182,212,0.2);border:1px solid rgba(6,182,212,0.4);border-radius:99px;padding:4px 14px;font-size:0.8rem;color:#67e8f9">Streamlit</span>
          <span style="background:rgba(34,197,94,0.2);border:1px solid rgba(34,197,94,0.4);border-radius:99px;padding:4px 14px;font-size:0.8rem;color:#86efac">Session State</span>
        </div>
        """, unsafe_allow_html=True)

    with col_form:
        st.markdown('<div class="card" style="padding:1.5rem">', unsafe_allow_html=True)

        if st.session_state.players:
            tab_ex, tab_new = st.tabs(["👤 My Profile", "✨ New Player"])
        else:
            tab_new = st.container()
            tab_ex = None

        if tab_ex is not None:
            with tab_ex:
                st.markdown("**Select your profile:**")
                for p in st.session_state.players:
                    wr = round(p["wins"] / p["total_games"] * 100) if p["total_games"] else 0
                    if st.button(f"{p['avatar']} {p['name']}  •  {p['wins']}W / {p['losses']}L  •  {wr}% WR", key=f"login_{p['id']}", use_container_width=True):
                        st.session_state.current_player_id = p["id"]
                        st.session_state.page = "dashboard"
                        st.rerun()

        with tab_new:
            st.markdown("**Create your player:**")
            avatars = ["🦁","🐯","🦊","🐺","🦝","🐸","🦄","🐉","🦋","🐙","🦖","🤖","🧙","🥷","👾","🦸","🐼","🦩","🐬","🦅","🌟","⚡","🎭","🎯"]
            if "chosen_avatar" not in st.session_state:
                st.session_state.chosen_avatar = avatars[0]
            name = st.text_input("Your name", placeholder="Enter your name...", max_chars=20)
            st.markdown("**Choose avatar:**")
            a_cols = st.columns(8)
            for i, av in enumerate(avatars):
                with a_cols[i % 8]:
                    if st.button(av, key=f"av_{i}", use_container_width=True):
                        st.session_state.chosen_avatar = av
                        st.rerun()
            if st.session_state.chosen_avatar and name.strip():
                st.info(f"{st.session_state.chosen_avatar} **{name.strip()}** — ready to start Campaign Level 1!")
            if st.button("🚀 Start Playing", use_container_width=True, type="primary"):
                if not name.strip():
                    st.error("Please enter your name!")
                elif len(name.strip()) < 2:
                    st.error("Name must be at least 2 characters!")
                else:
                    p = add_player(name.strip(), st.session_state.chosen_avatar)
                    st.session_state.current_player_id = p["id"]
                    st.session_state.page = "dashboard"
                    st.rerun()

        st.markdown('</div>', unsafe_allow_html=True)
        st.caption("CodeAlpha Python Internship · Task 1 — HangmanPro")

# ─────────────────────────────────────────────
#  SIDEBAR + NAV (for logged-in pages)
# ─────────────────────────────────────────────
def render_sidebar():
    p = get_player()
    with st.sidebar:
        st.markdown('<h2 class="grad-title" style="font-size:1.6rem;font-weight:900;margin-bottom:0">🎯 HangmanPro</h2>', unsafe_allow_html=True)
        st.caption("🐍 Python · CodeAlpha Task 1")
        st.divider()

        if p:
            lvl = p.get("campaign_level", 1)
            phase_label, phase_color = level_phase(lvl)
            pct = int(((lvl - 1) / 40) * 100)
            st.markdown(f"**{p['avatar']} {p['name']}**")
            st.markdown(f"<small style='color:#94a3b8'>{p['wins']}W · {p['losses']}L · 🔥{p['current_streak']}</small>", unsafe_allow_html=True)
            st.progress(pct / 100)
            st.markdown(f"<small style='color:{phase_color}'>{phase_label} · Lv.{min(lvl,40)}/40</small>", unsafe_allow_html=True)
            st.divider()

        nav_items = [
            ("📊 Dashboard",   "dashboard"),
            ("🎮 Play Game",   "play"),
            ("🏅 Achievements","achievements"),
            ("🐍 Python Code", "python"),
        ]
        for label, page_id in nav_items:
            badge = ""
            if page_id == "play" and p:
                lvl = p.get("campaign_level", 1)
                badge = f" (Lv.{min(lvl,40)})"
            active = st.session_state.page == page_id
            btn_label = f"{'▶ ' if active else ''}{label}{badge}"
            if st.button(btn_label, key=f"nav_{page_id}", use_container_width=True):
                st.session_state.page = page_id
                st.session_state.game = None
                st.rerun()

        st.divider()
        if st.button("🚪 Log Out", use_container_width=True):
            st.session_state.current_player_id = None
            st.session_state.page = "login"
            st.session_state.game = None
            st.rerun()

# ─────────────────────────────────────────────
#  PAGE: DASHBOARD
# ─────────────────────────────────────────────
def page_dashboard():
    p = get_player()
    if not p:
        st.session_state.page = "login"
        st.rerun()

    lvl = p.get("campaign_level", 1)
    phase_label, phase_color = level_phase(lvl)
    pct = int(((lvl - 1) / 40) * 100)
    wr = round(p["wins"] / p["total_games"] * 100) if p["total_games"] else 0

    # Hero
    st.markdown(f"""
    <div class="card-purple" style="padding:1.5rem;margin-bottom:1rem">
      <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:1rem">
          <span style="font-size:3.5rem">{p['avatar']}</span>
          <div>
            <h2 style="margin:0;font-size:1.6rem;font-weight:900">Welcome back, <span class="grad-title">{p['name']}</span>!</h2>
            <div style="color:#94a3b8;margin-top:0.25rem">
              🏆 <b style="color:#a78bfa">{p['wins']}</b> wins &nbsp;·&nbsp;
              🔥 <b style="color:#fb923c">{p['current_streak']}</b> streak &nbsp;·&nbsp;
              🎯 <b style="color:#4ade80">{wr}%</b> win rate
            </div>
          </div>
        </div>
      </div>
      <div style="margin-top:1rem;background:rgba(0,0,0,0.2);border-radius:12px;padding:0.75rem">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem">
          <span style="color:{phase_color};font-weight:700">{phase_label}</span>
          <span style="color:#94a3b8;font-size:0.85rem">Level {min(lvl,40)}/40 · {pct}% complete</span>
        </div>
      </div>
    </div>
    """, unsafe_allow_html=True)
    st.progress(pct / 100)

    if st.button("🎮 Play Campaign Now!", type="primary", use_container_width=False):
        st.session_state.page = "play"
        st.rerun()

    st.divider()

    # Stats
    c1, c2, c3, c4 = st.columns(4)
    with c1:
        st.markdown(f'<div class="card-purple"><div class="stat-num" style="color:#a78bfa">{p["total_games"]}</div><div class="stat-label">Total Games</div></div>', unsafe_allow_html=True)
    with c2:
        st.markdown(f'<div class="card-cyan"><div class="stat-num" style="color:#22d3ee">{p["wins"]}</div><div class="stat-label">Total Wins</div></div>', unsafe_allow_html=True)
    with c3:
        st.markdown(f'<div class="card-green"><div class="stat-num" style="color:#4ade80">{p["best_streak"]}</div><div class="stat-label">Best Streak</div></div>', unsafe_allow_html=True)
    with c4:
        st.markdown(f'<div class="card-red"><div class="stat-num" style="color:#f87171">{wr}%</div><div class="stat-label">Win Rate</div></div>', unsafe_allow_html=True)

    st.divider()

    col_lb, col_hist = st.columns([1, 1], gap="large")

    with col_lb:
        st.subheader("🏅 Leaderboard")
        if not st.session_state.players:
            st.info("No players yet!")
        else:
            sorted_players = sorted(st.session_state.players, key=lambda x: x["wins"], reverse=True)
            medals = ["🥇","🥈","🥉"]
            for i, pl in enumerate(sorted_players[:5]):
                medal = medals[i] if i < 3 else f"#{i+1}"
                wr2 = round(pl["wins"] / pl["total_games"] * 100) if pl["total_games"] else 0
                is_me = pl["id"] == p["id"]
                bg = "rgba(124,58,237,0.12)" if is_me else "rgba(255,255,255,0.03)"
                you = " <b style='color:#a78bfa;font-size:0.7rem'>YOU</b>" if is_me else ""
                st.markdown(f"""
                <div style="background:{bg};border:1px solid rgba(124,58,237,0.2);border-radius:12px;padding:0.75rem;margin-bottom:0.5rem;display:flex;align-items:center;gap:0.75rem">
                  <span style="font-size:1.3rem">{medal}</span>
                  <span style="font-size:1.5rem">{pl['avatar']}</span>
                  <div style="flex:1">
                    <b style="color:#e2e8f0">{pl['name']}</b>{you}<br>
                    <small style="color:#94a3b8">{pl['total_games']} games · {wr2}% WR</small>
                  </div>
                  <b style="color:#a78bfa">{pl['wins']}W</b>
                </div>
                """, unsafe_allow_html=True)

    with col_hist:
        st.subheader("🕒 Recent Games")
        my_hist = [h for h in reversed(st.session_state.history) if h["player_id"] == p["id"]][:8]
        if not my_hist:
            st.info("Play some games to see history!")
        else:
            for h in my_hist:
                color = "#4ade80" if h["result"] == "win" else "#f87171"
                icon = "✅" if h["result"] == "win" else "❌"
                st.markdown(f"""
                <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:10px;padding:0.6rem 0.8rem;margin-bottom:0.4rem;display:flex;align-items:center;gap:0.75rem">
                  <span style="font-size:1rem">{icon}</span>
                  <div style="flex:1">
                    <b style="color:#e2e8f0;font-family:'JetBrains Mono',monospace">{h['word'].upper()}</b>
                    <span style="color:#94a3b8;font-size:0.78rem"> · {h['category'].split()[-1]}</span>
                  </div>
                  <span style="color:{color};font-size:0.8rem;font-weight:700">{h['wrong']} wrong</span>
                  <span style="color:#64748b;font-size:0.75rem">{h['date']}</span>
                </div>
                """, unsafe_allow_html=True)

# ─────────────────────────────────────────────
#  PAGE: PLAY GAME
# ─────────────────────────────────────────────
def page_play():
    p = get_player()
    if not p:
        st.session_state.page = "login"
        st.rerun()

    g = st.session_state.game

    # ── Setup screen ──
    if g is None:
        lvl = p.get("campaign_level", 1)
        phase_label, phase_color = level_phase(lvl)

        st.markdown(f'<h2 class="grad-title" style="font-size:1.8rem;font-weight:900">🎮 Play Hangman</h2>', unsafe_allow_html=True)

        col_camp, col_free = st.columns(2, gap="large")

        with col_camp:
            st.markdown(f'<div class="card-purple" style="padding:1.2rem">', unsafe_allow_html=True)
            st.markdown(f"### 🗺️ Campaign Mode")
            st.markdown(f"<b style='color:{phase_color}'>{phase_label}</b> — Level {min(lvl,40)}/40", unsafe_allow_html=True)
            if lvl > 40:
                st.success("🎖️ Campaign Complete! You've beaten all 40 levels!")
            else:
                diff = level_difficulty(lvl)
                cat = random.choice(ALL_CATEGORIES)
                st.markdown(f"- **Difficulty:** {diff.capitalize()}")
                st.markdown(f"- **Random category** each level")
                if st.button("▶️ Start Campaign Level", type="primary", use_container_width=True):
                    start_game(random.choice(ALL_CATEGORIES), diff, campaign_lvl=lvl)
                    st.rerun()
            st.markdown('</div>', unsafe_allow_html=True)

        with col_free:
            st.markdown('<div class="card" style="padding:1.2rem">', unsafe_allow_html=True)
            st.markdown("### 🎲 Free Play")
            sel_cat = st.selectbox("Category", ALL_CATEGORIES, key="free_cat")
            sel_diff = st.selectbox("Difficulty", ["easy","medium","hard","timed"], key="free_diff")
            if st.button("▶️ Start Free Play", use_container_width=True):
                start_game(sel_cat, sel_diff, campaign_lvl=None)
                st.rerun()
            st.markdown('</div>', unsafe_allow_html=True)

        # Phase progress
        st.divider()
        st.markdown("### 📈 Campaign Progress")
        phases = [("🟢 Easy","#4ade80",1,10),("🟡 Medium","#facc15",11,20),("🔴 Hard","#f87171",21,30),("⏱️ Timed","#22d3ee",31,40)]
        c1, c2, c3, c4 = st.columns(4)
        for col, (ph_label, ph_color, ph_start, ph_end) in zip([c1,c2,c3,c4], phases):
            with col:
                done = lvl > ph_end
                active = ph_start <= lvl <= ph_end
                in_ph = max(0, min(lvl - ph_start, 10)) if active else (10 if done else 0)
                status = "✅ Done" if done else (f"Game {in_ph}/10" if active else "🔒 Locked")
                st.markdown(f"""
                <div class="card" style="text-align:center;border-color:{'rgba(34,197,94,0.3)' if done else ('rgba(124,58,237,0.4)' if active else 'rgba(255,255,255,0.07)')}">
                  <b style="color:{ph_color}">{ph_label}</b><br>
                  <small style="color:#94a3b8">{status}</small>
                </div>
                """, unsafe_allow_html=True)
                st.progress(in_ph / 10)
        return

    # ── Active game ──
    wrong_count = len(g["wrong"])
    max_wrong = game_max_wrong()
    guessed = g["guessed"]
    wrong = g["wrong"]

    # Timed check
    if g["timed"] and g["status"] == "playing":
        elapsed = time.time() - g["start_time"]
        remaining = max(0, g["time_limit"] - elapsed)
        if remaining == 0:
            g["status"] = "lost"
            record_game(st.session_state.current_player_id, g["word"], g["category"], "loss", wrong_count)
            st.rerun()

    # Header
    col_h1, col_h2, col_h3 = st.columns([3,1,1])
    with col_h1:
        phase_info = f" · Level {g['campaign_lvl']}/40" if g["campaign_lvl"] else " · Free Play"
        st.markdown(f"**{g['category']}**{phase_info} · `{g['difficulty'].capitalize()}`")
    with col_h2:
        if g["timed"] and g["status"] == "playing":
            elapsed = time.time() - g["start_time"]
            remaining = max(0, g["time_limit"] - elapsed)
            color = "#4ade80" if remaining > 30 else ("#facc15" if remaining > 15 else "#f87171")
            st.markdown(f'<div style="color:{color};font-weight:700;font-size:1.2rem">⏱️ {int(remaining)}s</div>', unsafe_allow_html=True)
    with col_h3:
        if st.button("🔄 New Game"):
            st.session_state.game = None
            st.rerun()

    st.divider()

    # Game area
    col_hang, col_right = st.columns([1, 2], gap="large")

    with col_hang:
        render_hangman(wrong_count)
        st.markdown(f"<div style='text-align:center;margin-top:0.75rem;color:#94a3b8;font-size:0.85rem'>💡 {g['hint']}</div>", unsafe_allow_html=True)

    with col_right:
        # Word display
        render_word(g["word"], guessed)

        # Status
        if g["status"] == "won":
            st.markdown("""<div style="background:rgba(34,197,94,0.15);border:1px solid #22c55e;border-radius:12px;padding:1rem;text-align:center;margin:0.75rem 0">
              <h3 style="color:#4ade80;margin:0">🎉 You Won!</h3></div>""", unsafe_allow_html=True)
            if g["campaign_lvl"] and g["campaign_lvl"] <= 40:
                st.balloons()
        elif g["status"] == "lost":
            st.markdown(f"""<div style="background:rgba(239,68,68,0.15);border:1px solid #ef4444;border-radius:12px;padding:1rem;text-align:center;margin:0.75rem 0">
              <h3 style="color:#f87171;margin:0">💀 Game Over!</h3>
              <p style="color:#94a3b8;margin:0.25rem 0">The word was <b style='color:#a78bfa'>{g['word'].upper()}</b></p></div>""", unsafe_allow_html=True)

        # Wrong letters
        if wrong:
            wrong_str = " · ".join(l.upper() for l in wrong)
            st.markdown(f"<div style='color:#f87171;font-size:0.9rem;margin-bottom:0.5rem'>❌ Wrong: {wrong_str}</div>", unsafe_allow_html=True)

        # Power-ups
        if g["status"] == "playing":
            pu_cols = st.columns(3)
            with pu_cols[0]:
                disabled = g["powerups"]["extra_life"]
                if st.button("💝 Extra Life" + (" ✓" if disabled else ""), disabled=disabled, use_container_width=True):
                    use_powerup("extra_life"); st.rerun()
            with pu_cols[1]:
                disabled = g["powerups"]["reveal_vowel"]
                if st.button("🔍 Reveal Vowel" + (" ✓" if disabled else ""), disabled=disabled, use_container_width=True):
                    use_powerup("reveal_vowel"); st.rerun()
            with pu_cols[2]:
                disabled = g["powerups"]["skip_letter"]
                if st.button("⏭️ Reveal Letter" + (" ✓" if disabled else ""), disabled=disabled, use_container_width=True):
                    use_powerup("skip_letter"); st.rerun()

        # Keyboard
        if g["status"] == "playing":
            st.markdown("---")
            render_keyboard(guessed, set(wrong))

        # After game actions
        if g["status"] in ("won","lost"):
            act_cols = st.columns(2)
            with act_cols[0]:
                if g["status"] == "won" and g["campaign_lvl"]:
                    new_lvl = p.get("campaign_level", 1)
                    if new_lvl <= 40:
                        if st.button(f"▶️ Campaign Level {min(new_lvl,40)}", type="primary", use_container_width=True):
                            diff = level_difficulty(new_lvl)
                            start_game(random.choice(ALL_CATEGORIES), diff, campaign_lvl=new_lvl)
                            st.rerun()
                    else:
                        st.success("🎖️ Campaign Complete!")
                else:
                    if st.button("🔄 Retry", type="primary", use_container_width=True):
                        start_game(g["category"], g["difficulty"], campaign_lvl=g["campaign_lvl"])
                        st.rerun()
            with act_cols[1]:
                if st.button("🏠 Back to Setup", use_container_width=True):
                    st.session_state.game = None
                    st.rerun()

# ─────────────────────────────────────────────
#  PAGE: ACHIEVEMENTS
# ─────────────────────────────────────────────
def page_achievements():
    p = get_player()
    if not p:
        st.session_state.page = "login"; st.rerun()

    st.markdown('<h2 class="grad-title" style="font-size:1.8rem;font-weight:900">🏅 Achievements</h2>', unsafe_allow_html=True)

    unlocked = [a for a in ACHIEVEMENTS if a["check"](p, st.session_state.history)]
    locked   = [a for a in ACHIEVEMENTS if not a["check"](p, st.session_state.history)]

    st.markdown(f"**{len(unlocked)}/{len(ACHIEVEMENTS)} unlocked** &nbsp;·&nbsp; Keep playing to earn more!")
    st.progress(len(unlocked) / len(ACHIEVEMENTS))

    st.divider()

    col1, col2 = st.columns(2, gap="medium")
    for i, a in enumerate(ACHIEVEMENTS):
        unlk = a["check"](p, st.session_state.history)
        rc = RARITY_COLOR[a["rarity"]]
        bg = "rgba(124,58,237,0.12)" if unlk else "rgba(255,255,255,0.02)"
        op = "1" if unlk else "0.45"
        col = col1 if i % 2 == 0 else col2
        with col:
            st.markdown(f"""
            <div style="background:{bg};border:1px solid {rc+'55'};border-radius:14px;padding:0.9rem;margin-bottom:0.6rem;opacity:{op};display:flex;align-items:center;gap:0.75rem">
              <span style="font-size:2rem">{a['icon']}</span>
              <div style="flex:1">
                <b style="color:#e2e8f0">{a['title']}</b>
                {'<span style="font-size:0.7rem;background:' + rc + '33;color:' + rc + ';border-radius:99px;padding:1px 8px;margin-left:6px">' + a['rarity'].upper() + '</span>' if unlk else ''}
                <br><small style="color:#94a3b8">{a['desc']}</small>
              </div>
              <span style="font-size:1.4rem">{'✅' if unlk else '🔒'}</span>
            </div>
            """, unsafe_allow_html=True)

# ─────────────────────────────────────────────
#  PAGE: PYTHON CODE
# ─────────────────────────────────────────────
PYTHON_CODE = '''import random

# ============================================
#   HANGMAN GAME — CodeAlpha Python Task 1
# ============================================

WORD_LIST = [
    "python", "variable", "function", "algorithm",
    "hangman", "programming", "developer", "keyboard",
    "debugging", "recursion", "iteration", "exception",
]

HANGMAN_STAGES = [
    """  +---+\\n  |   |\\n      |\\n      |\\n      |\\n      |\\n  =========""",
    """  +---+\\n  |   |\\n  O   |\\n      |\\n      |\\n      |\\n  =========""",
    """  +---+\\n  |   |\\n  O   |\\n  |   |\\n      |\\n      |\\n  =========""",
    """  +---+\\n  |   |\\n  O   |\\n /|   |\\n      |\\n      |\\n  =========""",
    """  +---+\\n  |   |\\n  O   |\\n /|\\\\  |\\n      |\\n      |\\n  =========""",
    """  +---+\\n  |   |\\n  O   |\\n /|\\\\  |\\n /    |\\n      |\\n  =========""",
    """  +---+\\n  |   |\\n  O   |\\n /|\\\\  |\\n / \\\\  |\\n      |\\n  ========="""
]


def get_random_word():
    """Select a random word from the word list."""
    return random.choice(WORD_LIST)


def display_word(word, guessed_letters):
    """Display the word with guessed letters revealed."""
    return " ".join(
        letter if letter in guessed_letters else "_"
        for letter in word
    )


def get_hint(word):
    """Give a partial hint: first and last letter."""
    if len(word) <= 2:
        return word
    return word[0] + "_" * (len(word) - 2) + word[-1]


def play_hangman():
    """Main game loop for Hangman."""
    print("\\n" + "=" * 40)
    print("   WELCOME TO HANGMAN GAME!")
    print("   CodeAlpha Python Internship — Task 1")
    print("=" * 40 + "\\n")

    word = get_random_word()
    guessed_letters = set()
    wrong_guesses = []
    max_wrong = 6

    print(f"A word has been selected ({len(word)} letters).")
    print(f"Hint: {get_hint(word)}")
    print("You have 6 attempts. Good luck!\\n")

    while True:
        # Display hangman stage
        stage_index = len(wrong_guesses)
        print(HANGMAN_STAGES[stage_index])

        # Display current word state
        current = display_word(word, guessed_letters)
        print(f"\\nWord: {current}")
        print(f"Wrong guesses ({len(wrong_guesses)}/{max_wrong}): "
              f"{', '.join(wrong_guesses) if wrong_guesses else 'None'}")
        print(f"All guessed: "
              f"{', '.join(sorted(guessed_letters)) if guessed_letters else 'None'}")

        # Check win condition
        if "_" not in current:
            print("\\n🎉 CONGRATULATIONS! You guessed the word!")
            print(f"The word was: {word.upper()}")
            break

        # Check lose condition
        if len(wrong_guesses) >= max_wrong:
            print(HANGMAN_STAGES[6])
            print(f"\\n💀 GAME OVER! You have been hanged!")
            print(f"The word was: {word.upper()}")
            break

        # Get player input
        print()
        guess = input("Enter a letter: ").lower().strip()

        # Validate input
        if len(guess) != 1 or not guess.isalpha():
            print("⚠️  Please enter a single letter!")
            continue

        if guess in guessed_letters or guess in wrong_guesses:
            print("⚠️  You already guessed that letter!")
            continue

        guessed_letters.add(guess)

        # Check correctness
        if guess in word:
            print(f"✅ Good guess! '{guess}' is in the word!")
        else:
            wrong_guesses.append(guess)
            remaining = max_wrong - len(wrong_guesses)
            print(f"❌ Wrong! '{guess}' is NOT in the word. "
                  f"{remaining} attempt(s) remaining.")

    # Play again?
    print()
    again = input("Play again? (y/n): ").lower().strip()
    if again == "y":
        play_hangman()
    else:
        print("\\nThanks for playing! Goodbye! 👋")


if __name__ == "__main__":
    play_hangman()
'''

def page_python():
    st.markdown('<h2 class="grad-title" style="font-size:1.8rem;font-weight:900">🐍 Python Source Code</h2>', unsafe_allow_html=True)
    st.markdown("The original console-based Python Hangman — the foundation of this web app.")

    c1, c2, c3 = st.columns(3)
    with c1:
        st.markdown('<div class="card"><b>🎯 Task Goal</b><br><small style="color:#94a3b8">Create a text-based Hangman game where the player guesses one letter at a time</small></div>', unsafe_allow_html=True)
    with c2:
        st.markdown('<div class="card"><b>🔧 Key Concepts</b><br><small style="color:#94a3b8">random, while loop, if-else, strings, sets, functions — core Python fundamentals</small></div>', unsafe_allow_html=True)
    with c3:
        st.markdown('<div class="card"><b>⬆️ This Web App</b><br><small style="color:#94a3b8">Same logic wrapped in Streamlit — 40 levels, 8 categories, power-ups & more</small></div>', unsafe_allow_html=True)

    st.divider()

    col_code, col_run = st.columns([3, 1], gap="large")

    with col_code:
        st.markdown("#### 📄 hangman.py")
        st.code(PYTHON_CODE, language="python")

    with col_run:
        st.markdown("#### 🚀 How to Run")
        st.markdown("""
**Step 1:** Save as `hangman.py`

**Step 2:** Make sure Python 3 is installed

**Step 3:** Open terminal and run:
```
python hangman.py
```

**Step 4:** Follow prompts to guess letters!

---
**Key Functions:**

- `get_random_word()` — picks a random word
- `display_word()` — shows guessed letters
- `get_hint()` — reveals first/last letter
- `play_hangman()` — main game loop

---
**Data Structures:**

- `set` — for guessed letters (fast lookup)
- `list` — for wrong guesses (ordered)
- `str` — for the secret word

---
""")
        st.info("💡 This app uses the exact same game logic — just with a Streamlit UI instead of print/input!")

        st.divider()
        st.markdown("#### 📊 Python vs Web")
        comp_data = {
            "Feature": ["Input", "Display", "State", "UI"],
            "Python": ["input()", "print()", "Variables", "Console"],
            "This App": ["Buttons", "HTML", "session_state", "Streamlit"],
        }
        st.table(comp_data)

# ─────────────────────────────────────────────
#  MAIN ROUTER
# ─────────────────────────────────────────────
def main():
    page = st.session_state.page

    if page == "login" or not st.session_state.current_player_id:
        page_login()
        return

    render_sidebar()

    if page == "dashboard":
        page_dashboard()
    elif page == "play":
        page_play()
    elif page == "achievements":
        page_achievements()
    elif page == "python":
        page_python()
    else:
        st.session_state.page = "dashboard"
        st.rerun()

main()
