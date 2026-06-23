import { useState } from "react";

const PYTHON_CODE = `import random

# ============================================
#   HANGMAN GAME - CodeAlpha Python Task 1
# ============================================

WORD_LIST = [
    "python", "variable", "function", "algorithm",
    "hangman", "programming", "developer", "keyboard"
]

HANGMAN_STAGES = [
    # 0 wrong guesses
    """
      +---+
      |   |
          |
          |
          |
          |
    =========""",
    # 1 wrong guess
    """
      +---+
      |   |
      O   |
          |
          |
          |
    =========""",
    # 2 wrong guesses
    """
      +---+
      |   |
      O   |
      |   |
          |
          |
    =========""",
    # 3 wrong guesses
    """
      +---+
      |   |
      O   |
     /|   |
          |
          |
    =========""",
    # 4 wrong guesses
    """
      +---+
      |   |
      O   |
     /|\\\\  |
          |
          |
    =========""",
    # 5 wrong guesses
    """
      +---+
      |   |
      O   |
     /|\\\\  |
     /    |
          |
    =========""",
    # 6 wrong guesses (Game Over)
    """
      +---+
      |   |
      O   |
     /|\\\\  |
     / \\\\  |
          |
    =========""",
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

def play_hangman():
    """Main game loop for Hangman."""
    print("\\n" + "="*40)
    print("   WELCOME TO HANGMAN GAME!")
    print("="*40 + "\\n")

    word = get_random_word()
    guessed_letters = set()
    wrong_guesses = []
    max_wrong = 6

    print(f"A word has been selected ({len(word)} letters). Try to guess it!")
    print("You have 6 attempts before the man is hanged.\\n")

    while True:
        # Display hangman stage
        stage = len(wrong_guesses)
        print(HANGMAN_STAGES[stage])

        # Display current word state
        current_display = display_word(word, guessed_letters)
        print(f"\\nWord: {current_display}")
        print(f"Wrong guesses ({len(wrong_guesses)}/{max_wrong}): "
              f"{', '.join(wrong_guesses) if wrong_guesses else 'None'}")
        print(f"Guessed letters: "
              f"{', '.join(sorted(guessed_letters)) if guessed_letters else 'None'}")

        # Check win condition
        if "_" not in current_display:
            print("\\n🎉 CONGRATULATIONS! You guessed the word!")
            print(f"The word was: {word.upper()}")
            break

        # Check lose condition
        if len(wrong_guesses) >= max_wrong:
            print(f"\\n💀 GAME OVER! You've been hanged!")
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

        # Check if guess is correct
        if guess in word:
            print(f"✅ Good guess! '{guess}' is in the word!")
        else:
            wrong_guesses.append(guess)
            remaining = max_wrong - len(wrong_guesses)
            print(f"❌ Wrong! '{guess}' is NOT in the word. "
                  f"{remaining} attempts remaining.")

    # Play again?
    print()
    again = input("Play again? (y/n): ").lower().strip()
    if again == "y":
        play_hangman()
    else:
        print("\\nThanks for playing! Goodbye! 👋")

if __name__ == "__main__":
    play_hangman()
`;

export function PythonCodePage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(PYTHON_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = PYTHON_CODE.split("\n");

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          🐍 Python Code
          <span className="text-sm font-normal bg-green-500/20 text-green-400 px-3 py-1 rounded-full border border-green-500/30">
            CodeAlpha Task 1
          </span>
        </h1>
        <p className="text-muted-foreground mt-1">Console-based Hangman game in Python</p>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InfoCard icon="🎯" title="Task Goal" desc="Create a text-based Hangman game where the player guesses one letter at a time" />
        <InfoCard icon="🔧" title="Key Concepts" desc="random, while loop, if-else, strings, lists — core Python fundamentals" />
        <InfoCard icon="📋" title="Requirements" desc="5 predefined words, max 6 wrong guesses, basic console input/output" />
      </div>

      {/* Code Block */}
      <div className="glass-card rounded-2xl overflow-hidden border border-card-border">
        <div className="flex items-center justify-between px-5 py-3 bg-card border-b border-card-border">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <span className="text-sm text-muted-foreground font-mono">hangman.py</span>
          </div>
          <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              copied
                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                : "bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
            }`}
          >
            {copied ? "✓ Copied!" : "📋 Copy Code"}
          </button>
        </div>

        <div className="overflow-auto max-h-[60vh]">
          <table className="w-full text-sm font-mono">
            <tbody>
              {lines.map((line, i) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="select-none text-right pr-4 pl-4 py-0.5 text-muted-foreground/40 text-xs w-10 border-r border-white/5 group-hover:text-muted-foreground/70">
                    {i + 1}
                  </td>
                  <td className="pl-5 pr-4 py-0.5 whitespace-pre">
                    <CodeLine line={line} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* How to Run */}
      <div className="glass-card rounded-2xl p-5 border border-cyan-500/20">
        <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
          🚀 How to Run
        </h3>
        <div className="space-y-3">
          <Step n={1} text='Save the code above as "hangman.py"' />
          <Step n={2} text="Make sure Python 3.x is installed on your system" />
          <Step n={3} text='Open terminal and navigate to the file location' />
          <Step n={4} text='Run: python hangman.py' code />
          <Step n={5} text="Follow the prompts to guess letters!" />
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="glass-card rounded-2xl p-4 border border-card-border">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="font-semibold text-foreground text-sm mb-1">{title}</div>
      <div className="text-xs text-muted-foreground leading-relaxed">{desc}</div>
    </div>
  );
}

function Step({ n, text, code }: { n: number; text: string; code?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-400 flex-shrink-0 mt-0.5">
        {n}
      </div>
      {code ? (
        <code className="bg-card px-3 py-1 rounded-lg text-green-400 font-mono text-sm border border-green-500/20">
          {text}
        </code>
      ) : (
        <span className="text-foreground/80 text-sm">{text}</span>
      )}
    </div>
  );
}

function CodeLine({ line }: { line: string }) {
  if (line.startsWith("#")) {
    return <span className="text-green-400/70 italic">{line}</span>;
  }
  if (line.trim().startsWith('"""') || line.trim().endsWith('"""')) {
    return <span className="text-green-500/80 italic">{line}</span>;
  }

  const keywordsRegex = /\b(import|from|def|return|if|elif|else|while|for|in|not|and|or|True|False|None|print|input|set|len|join|sorted|range)\b/g;
  const stringRegex = /(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g;

  let result = line;
  const parts: Array<{ text: string; type: string }> = [];
  let lastIndex = 0;

  const allMatches: Array<{ start: number; end: number; type: string; text: string }> = [];

  let m;
  keywordsRegex.lastIndex = 0;
  while ((m = keywordsRegex.exec(line)) !== null) {
    allMatches.push({ start: m.index, end: m.index + m[0].length, type: "keyword", text: m[0] });
  }
  stringRegex.lastIndex = 0;
  while ((m = stringRegex.exec(line)) !== null) {
    allMatches.push({ start: m.index, end: m.index + m[0].length, type: "string", text: m[0] });
  }
  allMatches.sort((a, b) => a.start - b.start);

  const filtered: typeof allMatches = [];
  let cursor = 0;
  for (const match of allMatches) {
    if (match.start >= cursor) {
      filtered.push(match);
      cursor = match.end;
    }
  }

  lastIndex = 0;
  for (const match of filtered) {
    if (match.start > lastIndex) {
      parts.push({ text: line.slice(lastIndex, match.start), type: "plain" });
    }
    parts.push({ text: match.text, type: match.type });
    lastIndex = match.end;
  }
  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), type: "plain" });
  }

  if (parts.length === 0) return <span className="text-foreground/80">{line || " "}</span>;

  return (
    <>
      {parts.map((p, i) =>
        p.type === "keyword" ? (
          <span key={i} className="text-purple-400">{p.text}</span>
        ) : p.type === "string" ? (
          <span key={i} className="text-amber-400">{p.text}</span>
        ) : (
          <span key={i} className="text-foreground/80">{p.text}</span>
        )
      )}
    </>
  );
}
