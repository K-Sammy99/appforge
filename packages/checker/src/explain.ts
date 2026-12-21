/**
 * Turns common error messages into plain-language help for beginners.
 * Used when a learner's program crashes during a check, and by the
 * "AppForge: Explain an Error" command.
 */

export interface Explanation {
  /** Short name for the kind of problem. */
  title: string;
  /** What it means and what to try, in plain words. */
  help: string;
  /** "file.ts, line 4", if the error says where. */
  where?: string;
  /** The line of the error that matched, trimmed. */
  original: string;
}

interface Rule {
  test: RegExp;
  title: string;
  help: (m: RegExpMatchArray) => string;
}

const RULES: Rule[] = [
  {
    test: /ReferenceError: (\S+) is not defined/,
    title: "Unknown name",
    help: (m) =>
      `Your code uses "${m[1]}", but nothing with that name exists yet. Check the spelling, including capital letters, and make sure you created it (for example with const ${m[1]} = ...) above the line that uses it.`,
  },
  {
    test: /Cannot access '([^']+)' before initialization/,
    title: "Used before it was created",
    help: (m) =>
      `"${m[1]}" is used on a line above the one that creates it. Code runs from top to bottom: move the line that creates "${m[1]}" higher up.`,
  },
  {
    test: /TypeError: Assignment to constant variable/,
    title: "Changing a const",
    help: () =>
      "You tried to change a value made with const. const values can't change. If it needs to change, create it with let instead of const.",
  },
  {
    test: /Identifier '([^']+)' has already been declared/,
    title: "Name used twice",
    help: (m) =>
      `"${m[1]}" is created twice in the same file. Each name can only be created once. Rename one of them, or remove the extra const / let.`,
  },
  {
    test: /Missing initializer in const declaration/,
    title: "const without a value",
    help: () => "A const must get its value straight away, like const total = 10; Add = and a value.",
  },
  {
    test: /TypeError: (\S+?) is not a function/,
    title: "Not a function",
    help: (m) =>
      `The code calls "${m[1]}" with brackets ( ), but it isn't a function. Check the spelling of the function name, and that you defined it with function ${m[1].split(".").pop()}(...).`,
  },
  {
    test: /TypeError: Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']+)'\))?/,
    title: "Something is empty",
    help: (m) =>
      `The code tried to read ${m[2] ? `"${m[2]}"` : "a property"} from something that is ${m[1]} (empty). The value before the dot doesn't exist yet: check its name and that it was given a value.`,
  },
  {
    test: /SyntaxError: (?:Unexpected end of input|missing \) after argument list|Unexpected token '?[)}\]]'?)/,
    title: "Brackets don't match",
    help: () =>
      "A bracket ( ) { } or [ ] or a quote mark is missing or extra. Every opening bracket needs a closing one. Click just after a bracket: VS Code highlights its partner. Look at the line the error mentions and the line above it.",
  },
  {
    test: /SyntaxError: (?:Invalid or unexpected token|Unterminated string)/,
    title: "Text isn't closed",
    help: () =>
      "Some text is missing its closing quote mark. Text must start and end with the same kind of quote: \"like this\" or 'like this'.",
  },
  {
    test: /SyntaxError: Unexpected (?:identifier|token|string|number)/,
    title: "Code VS Code can't read",
    help: () =>
      "Something on that line is typed in a way the computer doesn't understand: often a missing comma, bracket or operator such as + between two values. Compare it carefully with the example in the lesson.",
  },
  {
    test: /ERR_UNKNOWN_FILE_EXTENSION.*\.ts|Unknown file extension "\.ts"/,
    title: "Node.js is too old for TypeScript",
    help: () =>
      "Your Node.js can't run .ts files yet. Install the current LTS version of Node.js (22.18 or newer), then close and reopen VS Code. Click Check my setup to confirm.",
  },
  {
    test: /Cannot find module '([^']+)'|ERR_MODULE_NOT_FOUND/,
    title: "File or package not found",
    help: (m) =>
      `Node.js couldn't find ${m[1] ? `"${m[1]}"` : "the file"}. If it's a file, check the name and that your terminal is in the right folder. If it's a package, install it with npx expo install (in an app) or npm install.`,
  },
  {
    test: /(?:is not recognized as (?:an internal or external command|the name of a cmdlet)|command not found: |: command not found)/,
    title: "Command not found",
    help: () =>
      "The terminal doesn't know that command. Check the spelling. If it's node, npm or npx, Node.js isn't installed or VS Code needs reopening: click Check my setup.",
  },
  {
    test: /EADDRINUSE|[Pp]ort \d+ is (?:already )?(?:in use|being used)/,
    title: "Already running",
    help: () =>
      "Your app is already running in another terminal. Use that one, or stop it there with Ctrl+C before starting again.",
  },
  {
    test: /Project is incompatible with this version of Expo Go/,
    title: "Expo Go version mismatch",
    help: () =>
      "The Expo Go app on your phone runs a different Expo version from your project. Use the browser instead (press w in the terminal where your app is running). Expo's guide explains other options.",
  },
  {
    test: /Text strings must be rendered within a <Text> component/,
    title: "Words outside <Text>",
    help: () =>
      "In React Native, every bit of text on screen must be inside <Text> ... </Text>. Find words (or a stray character like a semicolon) sitting directly inside a <View> and wrap them in <Text>.",
  },
  {
    test: /Adjacent JSX elements must be wrapped in an enclosing tag/,
    title: "Two things where one is expected",
    help: () =>
      "A component can only return one outer element. Wrap the elements side by side in a <View> ... </View>.",
  },
  {
    test: /Expected corresponding JSX closing tag for <(\w+)>/,
    title: "Missing closing tag",
    help: (m) => `A <${m[1]}> is opened but not closed. Add </${m[1]}> where it should end.`,
  },
  {
    test: /Please tell me who you are|Author identity unknown/,
    title: "Git doesn't know who you are",
    help: () =>
      'Git labels every commit with your name and email. Run git config --global user.name "Your Name" and git config --global user.email "you@example.com", then commit again.',
  },
  {
    test: /not a git repository/,
    title: "Not a Git project",
    help: () =>
      "This folder isn't a Git project. Check your terminal is inside your app's folder (cd habit-app), or run git init there to start one.",
  },
  {
    test: /Email address not authorized/i,
    title: "Supabase won't send to that email",
    help: () =>
      "Supabase's free built-in email sender only delivers to the email addresses of your Supabase team. Sign up in your app with the same email as your Supabase account.",
  },
  {
    test: /email rate limit exceeded/i,
    title: "Too many emails this hour",
    help: () =>
      "Supabase's built-in email sender only allows a few emails per hour. Wait a while and try again. For practice only, you can turn off Confirm email in Supabase under Authentication, then Sign In / Providers, then Email.",
  },
  {
    test: /Invalid login credentials/i,
    title: "Wrong email or password",
    help: () =>
      "The email or password doesn't match an account. Check both carefully. If you just signed up, click the link in the confirmation email first.",
  },
  {
    test: /Email not confirmed/i,
    title: "Email not confirmed yet",
    help: () => "Open the confirmation email from Supabase and click its link, then sign in again.",
  },
  {
    test: /permission denied for table (\w+)/,
    title: "The database didn't allow it",
    help: (m) =>
      `Signed-in users aren't allowed to use the ${m[1]} table yet. Run the grant line from your SQL in the Supabase SQL Editor: grant select, insert, update, delete on table public.${m[1]} to authenticated;`,
  },
  {
    test: /new row violates row-level security policy/,
    title: "Blocked by a security rule",
    help: () =>
      "A Row Level Security policy rejected this row. Usually that means the row's user_id isn't the signed-in user. Don't send user_id from the app; let the database fill it in.",
  },
  {
    test: /violates check constraint "(\w+)"/,
    title: "The database refused that value",
    help: (m) =>
      `The rule "${m[1]}" in your table rejected it. For habit_name_length, a name must be 1 to 60 characters. If adding the rule itself failed, an existing row breaks it: shorten or delete that row in the Table Editor, then run the SQL again.`,
  },
  {
    test: /permission denied for function (\w+)/,
    title: "Not allowed to call that function",
    help: (m) =>
      `Only signed-in users may call ${m[1]}. Sign in first. If you are signed in, run the grant line from your SQL again: grant execute on function public.${m[1]}() to authenticated;`,
  },
  {
    test: /Could not find the function public\.(\w+)/,
    title: "The database function doesn't exist yet",
    help: (m) =>
      `Supabase can't find ${m[1]}. Paste your supabase/level-5.sql into the Supabase SQL Editor and click Run, then try again. Check the name in supabase.rpc('${m[1]}') matches exactly.`,
  },
  {
    test: /Type '"(\/[^"]*)"' is not assignable to type '[^']*(?:RelativePathString|ExternalPathString)/,
    title: "Expo Router doesn't know that screen yet",
    help: (m) =>
      `Make sure the file for ${m[1]} exists in src/app (for example src/app${m[1]}.tsx). Route types update while npx expo start is running, so start it (or restart it) and the error goes away.`,
  },
  {
    test: /Type '([^']+)' is not assignable to type '([^']+)'/,
    title: "Wrong type of value",
    help: (m) =>
      `A value of type ${m[1]} is used where TypeScript expects ${m[2]}. For example, text in quotes ("40") is a string, while 40 without quotes is a number.`,
  },
];

const WHERE = /([\w./\\-]+\.(?:tsx?|jsx?))[:(](\d+)/;

export function explainError(text: string): Explanation | undefined {
  for (const rule of RULES) {
    const m = text.match(rule.test);
    if (!m) continue;
    const line = text.split(/\r?\n/).find((l) => rule.test.test(l)) ?? m[0];
    const w = text.match(WHERE);
    return {
      title: rule.title,
      help: rule.help(m),
      where: w ? `${w[1].split(/[\\/]/).pop()}, line ${w[2]}` : undefined,
      original: line.trim().slice(0, 300),
    };
  }
  return undefined;
}
