# Logic Prototypes

Represent the questioned state transitions, data shape or API behavior in a small module using the existing language. Keep a thin terminal/browser harness only when interaction helps the user explore cases; a runnable example can be enough.

Show the input, action and resulting state. Use an in-memory store unless persistence is the question, in which case choose explicitly scoped scratch data. Preserve the real model's relevant constraints rather than hiding them behind a convincing UI.

Reuse a task runner if convenient, otherwise give a direct command. Exercise the scenario that distinguishes the competing assumptions. Do not add a full test suite, portable framework, production database or API merely to make the demonstration comprehensive.

Finish with the answer, evidence and limitations. Integrate the validated logic into real code only if authorized; no automatic commit, throwaway branch or external Issue update follows.
