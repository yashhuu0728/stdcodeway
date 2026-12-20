export const PLAYGROUND_TEMPLATES = {
  html: {
    label: 'HTML',
    mode: 'web',
    filename: 'index.html',
    hint: 'Edit the HTML below — the live preview updates instantly!',
    starter: `<div class="hero-card">
  <span class="tag">Student Project</span>
  <h1>Hello, stdcodeway!</h1>
  <p>Edit this HTML card and see your changes come alive in real time.</p>
  <button class="btn" onclick="alert('Nice! You clicked your own button!')">
    Click Me
  </button>
</div>`,
    companionCss: `body {
  font-family: system-ui, -apple-system, sans-serif;
  background: linear-gradient(135deg, #eff6ff, #f5f3ff 55%, #ecfdf5);
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  box-sizing: border-box;
}
.hero-card {
  background: #ffffff;
  border-radius: 24px;
  padding: 32px;
  max-width: 380px;
  text-align: center;
  box-shadow: 0 20px 50px rgba(37, 99, 235, 0.12);
  border: 1px solid #e2e8f0;
}
.tag {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: #2563eb;
  background: #dbeafe;
  padding: 4px 12px;
  border-radius: 999px;
  margin-bottom: 12px;
}
h1 {
  margin: 0 0 10px;
  color: #0f172a;
  font-size: 26px;
}
p {
  margin: 0 0 20px;
  color: #475569;
  line-height: 1.5;
}
.btn {
  background: linear-gradient(90deg, #2563eb, #7c3aed);
  color: #fff;
  border: none;
  padding: 12px 24px;
  border-radius: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(124, 58, 237, 0.25);
}`,
  },
  css: {
    label: 'CSS',
    mode: 'web',
    filename: 'styles.css',
    hint: 'Tweak colors, border-radius, gap, or hover transforms to restyle the badges!',
    starter: `body {
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  box-sizing: border-box;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  width: 100%;
  max-width: 460px;
}
.tile {
  padding: 22px 14px;
  border-radius: 18px;
  text-align: center;
  font-weight: 700;
  transition: transform 0.25s ease;
  cursor: pointer;
}
.tile:hover {
  transform: translateY(-6px) scale(1.03);
}
.blue { background: #2563eb; }
.purple { background: #7c3aed; }
.green { background: #10b981; }`,
    companionHtml: `<div class="grid">
  <div class="tile blue">Electric</div>
  <div class="tile purple">Purple</div>
  <div class="tile green">Emerald</div>
</div>`,
  },
  python: {
    label: 'Python',
    mode: 'simulator',
    filename: 'main.py',
    hint: 'Browser simulator supports print(), variables, f-strings, arithmetic, and simple for-range loops.',
    starter: `name = "Student"
level = 2
xp = 150

print("Welcome to stdcodeway!")
print(f"{name} is Level {level} with {xp} XP")

for i in range(1, 4):
    print("Quest bonus:", i * 25)`,
  },
  java: {
    label: 'Java',
    mode: 'simulator',
    filename: 'Main.java',
    hint: 'Browser simulator supports System.out.println(), variables, string + concatenation, and simple for loops.',
    starter: `public class Main {
  public static void main(String[] args) {
    String course = "Java Foundations";
    int xp = 120;

    System.out.println("Hello from " + course);
    System.out.println("Starting XP: " + xp);

    for (int i = 1; i <= 3; i++) {
      System.out.println("Practice round #" + i);
    }
  }
}`,
  },
  c: {
    label: 'C',
    mode: 'simulator',
    filename: 'main.c',
    hint: 'Browser simulator supports printf() with %d / %f / %s, numeric variables, and simple for loops.',
    starter: `#include <stdio.h>

int main() {
  int streak = 5;
  int score = 95;

  printf("stdcodeway C Lab\\n");
  printf("Streak: %d days | Score: %d\\n", streak, score);

  for (int i = 1; i <= 3; i++) {
    printf("Level %d cleared!\\n", i);
  }
  return 0;
}`,
  },
  cpp: {
    label: 'C++',
    mode: 'simulator',
    filename: 'main.cpp',
    hint: 'Browser simulator supports cout << with strings, variables, arithmetic, endl, and simple for loops.',
    starter: `#include <iostream>
#include <string>
using namespace std;

int main() {
  string name = "Student";
  int xp = 180;

  cout << "Welcome to stdcodeway C++!" << endl;
  cout << name << " has " << xp << " XP" << endl;

  for (int i = 1; i <= 3; i++) {
    cout << "Round " << i << " bonus: " << i * 20 << endl;
  }
  return 0;
}`,
  },
  javascript: {
    label: 'JavaScript',
    mode: 'js-live',
    filename: 'script.js',
    hint: 'Runs real JavaScript inside a sandboxed browser console! Use console.log() to inspect output.',
    starter: `const quests = [50, 30, 80, 60];

const getTotal = (list) => list.reduce((sum, n) => sum + n, 0);
const totalXP = getTotal(quests);
const rank = totalXP >= 200 ? "Pro Coder" : "Rising Star";

console.log("Hello from live JavaScript!");
console.log(\`Total XP: \${totalXP}\`);
console.log(\`Rank unlocked: \${rank}\`);`,
  },
};
