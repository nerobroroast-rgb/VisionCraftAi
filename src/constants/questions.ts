export interface Question {
  id: string;
  section: string;
  number: number;
  title: string;
  hint: string;
  placeholder: string;
}

export const questions: Question[] = [
  { id: "biggestDream", section: "My goals", number: 1, title: "What is your biggest dream or goal?", hint: "Think about the future that feels most like you. It can be big, small, or still taking shape.", placeholder: "I would love to…" },
  { id: "career", section: "My goals", number: 2, title: "What career or business success do you want to achieve?", hint: "A role, a creative practice, a business, or a way you want to spend your days.", placeholder: "I imagine my work…" },
  { id: "financial", section: "My goals", number: 3, title: "What financial goals do you have?", hint: "Share what financial ease, security, or abundance would look like for you.", placeholder: "Financially, I want…" },
  { id: "home", section: "My goals", number: 4, title: "What kind of home or lifestyle do you dream of?", hint: "Picture the little details: the light, the pace, the view, the feeling.", placeholder: "My ideal everyday life…" },
  { id: "health", section: "My goals", number: 5, title: "What health and fitness goals do you have?", hint: "Focus on how you want to feel and what you would enjoy doing.", placeholder: "I want to feel…" },
  { id: "travel", section: "My goals", number: 6, title: "What travel destinations would you love to visit?", hint: "Name real places, faraway or close to home, that call to you.", placeholder: "I have always wanted to see…" },
  { id: "relationships", section: "My goals", number: 7, title: "What relationship, love, or family goals do you have?", hint: "Describe the connections and moments you want more of.", placeholder: "I want to nurture…" },
  { id: "growth", section: "My goals", number: 8, title: "What personal growth or learning goals matter to you?", hint: "A skill, a new perspective, more confidence, or a quieter kind of growth.", placeholder: "I would like to learn…" },
  { id: "weeklyStep", section: "My action plan", number: 9, title: "What is one small step you can take this week?", hint: "A tiny step counts. Make it specific enough to put on your calendar.", placeholder: "This week, I can…" },
  { id: "resources", section: "My action plan", number: 10, title: "What resources or support might you need?", hint: "People, tools, time, information, or a little encouragement all count.", placeholder: "I could use…" },
  { id: "obstacle", section: "My action plan", number: 11, title: "What is a possible obstacle?", hint: "Naming a challenge can make it feel easier to meet with care.", placeholder: "One thing that might get in the way…" },
  { id: "response", section: "My action plan", number: 12, title: "If that happens, what will you do?", hint: "Think of a kind, practical plan B that keeps you moving.", placeholder: "If that happens, I will…" },
  { id: "progress", section: "Monthly reset", number: 13, title: "What progress have you made?", hint: "There is no minimum. Notice the effort, not only the milestone.", placeholder: "Recently, I…" },
  { id: "learned", section: "Monthly reset", number: 14, title: "What did you learn?", hint: "A surprising lesson, a new strength, or something you now know you need.", placeholder: "I learned that…" },
  { id: "release", section: "Monthly reset", number: 15, title: "What no longer fits your vision?", hint: "Your vision is allowed to change as you do.", placeholder: "I am ready to let go of…" },
  { id: "nextStep", section: "Monthly reset", number: 16, title: "What is your next step?", hint: "Choose the next helpful move, not the whole staircase.", placeholder: "Next, I will…" },
];
