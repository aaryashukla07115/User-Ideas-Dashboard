"""
╔══════════════════════════════════════════════════════════╗
║          HANGMAN GAME — CodeAlpha Python Task 1          ║
║                                                          ║
║  Author  : [Your Name]                                   ║
║  Task    : Task 1 — Hangman Game                         ║
║  Program : CodeAlpha Python Programming Internship       ║
╚══════════════════════════════════════════════════════════╝

Description:
    A console-based Hangman game where the player guesses
    letters one at a time to reveal a hidden word.
    The game tracks wrong guesses and displays the hangman
    stage after each mistake (max 6 wrong guesses).

Features:
    ✅ Random word selection from multiple categories
    ✅ Visual hangman stages (ASCII art)
    ✅ Input validation
    ✅ Win / lose detection
    ✅ Play-again option
    ✅ Score tracking across rounds
"""

import random
import os


# ──────────────────────────────────────────────
#  CONSTANTS
# ──────────────────────────────────────────────

MAX_WRONG_GUESSES = 6

WORD_BANK = {
    "Python": [
        "variable", "function", "algorithm", "exception",
        "decorator", "generator", "recursion", "debugging",
        "iteration", "inheritance", "encapsulation", "module",
    ],
    "Science": [
        "gravity", "electron", "molecule", "evolution",
        "hypothesis", "experiment", "radiation", "osmosis",
        "photosynthesis", "chromosome", "catalyst", "neutron",
    ],
    "Technology": [
        "algorithm", "database", "encryption", "bandwidth",
        "interface", "protocol", "compiler", "blockchain",
        "virtualization", "repository", "framework", "latency",
    ],
    "General": [
        "hangman", "programming", "developer", "keyboard",
        "challenge", "adventure", "solution", "discovery",
        "knowledge", "achievement", "excellence", "innovation",
    ],
}

HANGMAN_STAGES = [
    # 0 wrong guesses
    r"""
   +-------+
   |       |
           |
           |
           |
           |
   ==========""",

    # 1 wrong guess
    r"""
   +-------+
   |       |
   O       |
           |
           |
           |
   ==========""",

    # 2 wrong guesses
    r"""
   +-------+
   |       |
   O       |
   |       |
           |
           |
   ==========""",

    # 3 wrong guesses
    r"""
   +-------+
   |       |
   O       |
  /|       |
           |
           |
   ==========""",

    # 4 wrong guesses
    r"""
   +-------+
   |       |
   O       |
  /|\      |
           |
           |
   ==========""",

    # 5 wrong guesses
    r"""
   +-------+
   |       |
   O       |
  /|\      |
  /        |
           |
   ==========""",

    # 6 wrong guesses — GAME OVER
    r"""
   +-------+
   |       |
   O       |
  /|\      |
  / \      |
           |
   ==========""",
]


# ──────────────────────────────────────────────
#  HELPER FUNCTIONS
# ──────────────────────────────────────────────

def clear_screen():
    """Clear the terminal screen."""
    os.system("cls" if os.name == "nt" else "clear")


def get_random_word():
    """Pick a random word from a random category."""
    category = random.choice(list(WORD_BANK.keys()))
    word = random.choice(WORD_BANK[category])
    return word, category


def display_word(word: str, guessed: set) -> str:
    """Return the word with unguessed letters shown as underscores."""
    return "  ".join(
        letter.upper() if letter in guessed else "_"
        for letter in word
    )


def display_hangman(wrong_count: int) -> str:
    """Return the ASCII hangman stage for the given wrong guess count."""
    return HANGMAN_STAGES[min(wrong_count, MAX_WRONG_GUESSES)]


def get_hint(word: str) -> str:
    """Return a subtle hint: first letter + blanks + last letter."""
    if len(word) <= 2:
        return word.upper()
    return f"{word[0].upper()} {'_ ' * (len(word) - 2)}{word[-1].upper()}"


def display_board(word: str, guessed: set, wrong: list, category: str, score: dict):
    """Print the full game board."""
    clear_screen()
    print("=" * 50)
    print("        HANGMAN  —  CodeAlpha Python Task 1")
    print("=" * 50)
    print(f"  Wins: {score['wins']}  |  Losses: {score['losses']}  |  Category: {category}")
    print("=" * 50)

    # Hangman art
    print(display_hangman(len(wrong)))

    # Word display
    print(f"\n  Word  :  {display_word(word, guessed)}")
    print(f"  Hint  :  {get_hint(word)}")
    print(f"  Length:  {len(word)} letters\n")

    # Wrong guesses
    if wrong:
        print(f"  ❌ Wrong ({len(wrong)}/{MAX_WRONG_GUESSES}): {', '.join(w.upper() for w in wrong)}")
    else:
        print(f"  ❌ Wrong (0/{MAX_WRONG_GUESSES}): None yet")

    # Guessed letters
    if guessed:
        print(f"  ✅ Correct: {', '.join(sorted(g.upper() for g in guessed))}")

    print("\n" + "-" * 50)


# ──────────────────────────────────────────────
#  CORE GAME LOGIC
# ──────────────────────────────────────────────

def play_round(score: dict) -> bool:
    """
    Play one round of Hangman.

    Returns:
        True  — player won
        False — player lost
    """
    word, category = get_random_word()
    guessed_letters: set = set()
    wrong_guesses: list = []

    while True:
        display_board(word, guessed_letters, wrong_guesses, category, score)

        # ── Check win ──
        if all(letter in guessed_letters for letter in word):
            print(f"\n  🎉  CONGRATULATIONS! You guessed it!")
            print(f"  The word was: {word.upper()}")
            score["wins"] += 1
            input("\n  Press Enter to continue...")
            return True

        # ── Check loss ──
        if len(wrong_guesses) >= MAX_WRONG_GUESSES:
            print(f"\n  💀  GAME OVER! You have been hanged!")
            print(f"  The word was: {word.upper()}")
            score["losses"] += 1
            input("\n  Press Enter to continue...")
            return False

        # ── Get input ──
        try:
            guess = input("  Enter a letter: ").lower().strip()
        except (EOFError, KeyboardInterrupt):
            print("\n\n  Game interrupted. Goodbye!")
            raise SystemExit

        # ── Validate ──
        if len(guess) != 1:
            print("  ⚠️  Please enter exactly ONE letter!")
            input("  Press Enter to try again...")
            continue

        if not guess.isalpha():
            print("  ⚠️  Letters only please!")
            input("  Press Enter to try again...")
            continue

        if guess in guessed_letters or guess in wrong_guesses:
            print(f"  ⚠️  You already guessed '{guess.upper()}'!")
            input("  Press Enter to try again...")
            continue

        # ── Process guess ──
        if guess in word:
            guessed_letters.add(guess)
            remaining = sum(1 for c in word if c not in guessed_letters)
            if remaining > 0:
                print(f"  ✅  Great! '{guess.upper()}' is in the word! ({remaining} letter(s) left)")
                input("  Press Enter to continue...")
        else:
            wrong_guesses.append(guess)
            remaining_tries = MAX_WRONG_GUESSES - len(wrong_guesses)
            if remaining_tries > 0:
                print(f"  ❌  '{guess.upper()}' is NOT in the word! {remaining_tries} attempt(s) left.")
                input("  Press Enter to continue...")


def show_welcome():
    """Display the welcome screen."""
    clear_screen()
    print("""
╔══════════════════════════════════════════════╗
║                                              ║
║        🎯  HANGMAN GAME  🎯                 ║
║                                              ║
║   CodeAlpha Python Programming Internship    ║
║              Task 1                          ║
║                                              ║
║   Rules:                                     ║
║   • Guess the hidden word letter by letter   ║
║   • You have 6 wrong guesses before you lose ║
║   • Category hints are provided each round   ║
║                                              ║
╚══════════════════════════════════════════════╝
""")
    input("  Press Enter to start playing...")


def show_final_score(score: dict):
    """Display the final score summary."""
    clear_screen()
    total = score["wins"] + score["losses"]
    win_rate = round(score["wins"] / total * 100) if total > 0 else 0

    print("""
╔══════════════════════════════════════════════╗
║              FINAL SCORE SUMMARY             ║
╚══════════════════════════════════════════════╝
""")
    print(f"  🏆  Wins   : {score['wins']}")
    print(f"  💀  Losses : {score['losses']}")
    print(f"  🎮  Total  : {total} rounds")
    print(f"  📊  Win Rate: {win_rate}%\n")

    if win_rate >= 80:
        print("  ⭐  EXCELLENT! You're a word master!")
    elif win_rate >= 60:
        print("  👍  GOOD JOB! Keep practising!")
    elif win_rate >= 40:
        print("  💪  Not bad! You'll get better!")
    else:
        print("  📚  Keep learning — you'll improve!")

    print("\n  Thanks for playing HangmanPro!")
    print("  — CodeAlpha Python Internship, Task 1\n")


# ──────────────────────────────────────────────
#  MAIN ENTRY POINT
# ──────────────────────────────────────────────

def main():
    """Main game loop — keeps playing until the user quits."""
    score = {"wins": 0, "losses": 0}

    show_welcome()

    while True:
        play_round(score)

        print("\n" + "=" * 50)
        print(f"  Score → Wins: {score['wins']}  |  Losses: {score['losses']}")
        print("=" * 50)

        again = input("\n  Play again? (y/n): ").lower().strip()
        if again not in ("y", "yes"):
            break

    show_final_score(score)


if __name__ == "__main__":
    main()
