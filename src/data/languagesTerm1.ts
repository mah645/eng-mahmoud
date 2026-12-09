import { LessonData, TermCurriculum, UnitData } from '../types';
import { buildExercises, buildUnitBank } from './curriculumHelpers';

// ============================================================================
// LANGUAGES TERM 1 - UNIT 1, LESSON 1: Algorithms, Flowcharts & Variables
// ============================================================================
const enT1U1L1: LessonData = {
  id: 'en_t1_u1_l1',
  unitId: 'en_t1_u1',
  termId: 'term1',
  track: 'languages',
  order: 1,
  title: 'Lesson 1: Algorithms, Flowcharts & Variables',
  subtitle: 'Problem-solving workflow, visual flowcharts, pseudocode, and data types in memory',
  estimatedMinutes: 35,
  studyQAs: [
    {
      id: 'qa_1',
      partLabel: 'Part 1 · Definition of an Algorithm',
      question: 'What is an algorithm and what core properties must it satisfy to be valid?',
      answer: 'An algorithm is a finite, unambiguous, step-by-step logical procedure designed to solve a specific problem. A valid algorithm must satisfy clarity (no ambiguity), defined inputs and outputs, finiteness (terminates after a bounded number of steps), and effectiveness.',
      keyTakeaway: 'Algorithms are language-independent logic blueprints before any code is written.'
    },
    {
      id: 'qa_2',
      partLabel: 'Part 2 · Problem-Solving Lifecycle',
      question: 'What is the proper engineering sequence for solving a programming problem?',
      answer: 'First, define the problem and specify inputs/outputs; second, design the algorithm and draw its flowchart or pseudocode; third, write source code; fourth, test and debug errors; fifth, document the solution for maintainability.',
      keyTakeaway: 'Jumping straight to code without designing the algorithm creates hard-to-trace logic bugs.'
    },
    {
      id: 'qa_3',
      partLabel: 'Part 3 · Standard Flowchart Symbols',
      question: 'What does each standard flowchart symbol represent?',
      answer: 'Oval (Terminal) denotes Start/End; Parallelogram represents Input/Output; Rectangle represents Processing and arithmetic assignments; Diamond represents a Decision/Condition with True/False branches; Arrows show execution flow direction.',
      keyTakeaway: 'The Diamond is the branching symbol that splits execution into two distinct paths.'
    },
    {
      id: 'qa_4',
      partLabel: 'Part 4 · Pseudocode',
      question: 'Why do engineers write pseudocode before writing actual Python code?',
      answer: 'Pseudocode blends plain human language with structured programming keywords (IF, WHILE, RETURN) without strict syntax rules, allowing teams to verify logic quickly across different programming languages.',
      keyTakeaway: 'Pseudocode bridges abstract reasoning and executable code.'
    },
    {
      id: 'qa_5',
      partLabel: 'Part 5 · Variables vs Constants',
      question: 'How does a variable differ from a constant in computer memory?',
      answer: 'A variable is a named memory location in RAM whose stored value can be updated during program execution. A constant holds a fixed reference value (like PI = 3.14159) that should not be altered while the program runs.',
      keyTakeaway: 'Using constants protects critical values from accidental modification.'
    },
    {
      id: 'qa_6',
      partLabel: 'Part 6 · Identifier Naming Rules',
      question: 'What are the strict rules for naming variables (identifiers) in Python?',
      answer: 'An identifier must begin with a letter or underscore (_), never with a digit; it cannot contain spaces or special symbols (@, $); it cannot match reserved keywords (if, class, return); and identifiers are case-sensitive (score vs Score).',
      keyTakeaway: 'Descriptive snake_case names like student_grade dramatically improve readability.'
    },
    {
      id: 'qa_7',
      partLabel: 'Part 7 · Primitive Data Types',
      question: 'What are the four core primitive data types and how do they affect operations?',
      answer: 'Integers (int) store whole numbers; floating-point numbers (float) store decimals; strings (str) store text inside quotes; booleans (bool) store True or False. Data types dictate valid operations: "5" + "3" concatenates to "53", whereas 5 + 3 adds to 8.',
      keyTakeaway: 'Always verify the data type before performing arithmetic.'
    },
    {
      id: 'qa_8',
      partLabel: 'Part 8 · Type Casting & Operator Precedence',
      question: 'What is explicit type casting and what is the order of arithmetic precedence?',
      answer: 'Type casting converts a value from one type to another, e.g., int("42"). Operator precedence follows: Parentheses (), Exponents (**), Multiplication/Division/Floor/Modulo (* / // %), then Addition/Subtraction (+ -).',
      keyTakeaway: 'Use explicit parentheses in complex formulas to eliminate ambiguity.',
      codeSnippet: 'x = int(input("Score: "))\nresult = (x + 10) * 2 ** 2'
    },
    {
      id: 'qa_9',
      partLabel: 'Part 9 · Programming Error Categories',
      question: 'How do you distinguish Syntax, Runtime, and Logic errors?',
      answer: 'A Syntax Error violates language grammar and stops execution before running; a Runtime Error occurs mid-execution (such as dividing by zero); a Logic Error lets the program finish without crashing but produces wrong outputs.',
      keyTakeaway: 'Logic errors are the hardest to catch because no error message is raised.'
    }
  ],
  exercises: buildExercises(
    'en_t1_u1_l1',
    [
      ['Which property is NOT required for a valid algorithm?', ['Finiteness', 'Unambiguous steps', 'Dependence on Python syntax specifically', 'Defined outputs'], 2, 'Algorithms are independent of any specific programming language.', 'medium'],
      ['In a flowchart calculating (a + b + c) / 3, which symbol holds the calculation?', ['Oval', 'Parallelogram', 'Rectangle', 'Diamond'], 2, 'Arithmetic processing and assignments always go inside a Rectangle.', 'medium'],
      ['What is the exact output of the Python expression: 2 + 3 * 2 ** 2?', ['20', '14', '26', '100'], 1, 'Exponentiation runs first (2**2=4), then multiplication (3*4=12), then addition (2+12=14).', 'hard'],
      ['Which identifier is an invalid variable name in Python?', ['_total_marks', 'student2_age', '2nd_score', 'maxValue'], 2, 'Identifiers cannot begin with a digit, making 2nd_score invalid.', 'medium'],
      ['If a user enters 15 via input() without casting, what data type is stored?', ['int', 'float', 'str', 'bool'], 2, 'input() always returns a string (str) unless explicitly cast.', 'medium'],
      ['A program computes circle area using 2 * 3.14 * r instead of 3.14 * r * r. What kind of error is this?', ['Syntax Error', 'Runtime Error', 'Logic Error', 'Indentation Error'], 2, 'The program runs smoothly but computes circumference instead of area — a Logic Error.', 'medium'],
      ['How many flow arrows should exit the Start terminal oval in a standard flowchart?', ['Exactly 1', '2', '3', '0'], 0, 'Program execution begins with a single outgoing flow line from Start.', 'medium'],
      ['What does 17 // 5 + 17 % 5 evaluate to in Python?', ['5', '6', '4.4', '7'], 0, '17 // 5 gives 3 (floor division) and 17 % 5 gives 2 (remainder); 3 + 2 = 5.', 'hard'],
      ['Which statement demonstrates explicit type casting?', ['x = 5 + 2.0', 'y = int("108")', 'z = "AI" + "2026"', 'flag = True'], 1, 'int("108") explicitly converts a string into an integer.', 'medium'],
      ['Why is documentation placed at the final stage of problem solving?', ['To speed up CPU clock rate', 'To make code understandable and maintainable for future engineers', 'To prevent division by zero automatically', 'To compile machine code'], 1, 'Documentation records assumptions, inputs, and logic for long-term maintenance.', 'medium'],
      ['What happens when Python executes: age = int("twenty")?', ['Stores 20', 'Raises a Runtime ValueError', 'Stores 0', 'Skips the line'], 1, 'Non-numeric words cannot be parsed by int(), causing a ValueError.', 'hard'],
      ['Which flowchart shape receives user keyboard input?', ['Rectangle', 'Diamond', 'Parallelogram', 'Circle'], 2, 'Parallelogram is reserved for Input and Output operations.', 'medium'],
      ['Given x = "10" and y = 3, what does x * y produce in Python?', ['30', '"101010"', 'SyntaxError', '"103"'], 1, 'Multiplying a string by an integer repeats the string.', 'hard'],
      ['Why do cross-functional teams review algorithms in pseudocode first?', ['It runs natively on GPUs', 'It expresses pure logic clearly without language-specific syntax friction', 'It eliminates testing', 'It encrypts variables'], 1, 'Pseudocode highlights control logic cleanly across teams.', 'medium'],
      ['Which primitive type is best for storing whether a student passed an exam?', ['str', 'float', 'bool', 'list'], 2, 'Booleans represent binary True/False states cleanly.', 'medium'],
      ['What does (5 > 3) and (10 == 5 * 2) evaluate to?', ['False', 'True', 'None', '10'], 1, 'Both conditions are True, so the logical AND returns True.', 'medium'],
      ['Which step directly precedes writing source code in problem solving?', ['Documentation', 'Algorithm design and flowcharting', 'Deployment', 'User survey'], 1, 'Designing and validating logic precedes implementation.', 'medium'],
      ['Compare bool("") and bool("0") in Python:', ['Both are False', 'Both are True', 'First is False, second is True', 'First is True, second is False'], 2, 'An empty string "" is falsy, whereas any non-empty string including "0" is truthy.', 'hard'],
      ['To read two numbers and print the larger one in a flowchart, how many Diamond symbols are needed at minimum?', ['0', '1', '3', '4'], 1, 'A single decision diamond (A > B) handles both outcomes.', 'medium'],
      ['In RAM, what happens when executing a = 5 followed by a = 12?', ['Two variables named a coexist', 'Variable a is reassigned to reference 12', 'A constant error occurs', 'a becomes 17'], 1, 'Variables are mutable bindings whose values can be overwritten.', 'medium'],
      ['Which word is a Python reserved keyword and cannot be used as a variable name?', ['score', 'return', 'value1', 'average'], 1, 'return is reserved for exiting functions.', 'medium'],
      ['When is a division-by-zero bug triggered if the denominator comes from user input?', ['During typing', 'At Runtime when the user enters 0', 'During documentation', 'Never'], 1, 'ZeroDivisionError is a classic Runtime Error triggered by live data.', 'medium'],
      ['What is the result of float(7 // 2)?', ['3.5', '3.0', '4.0', '3'], 1, '7 // 2 first yields integer 3, and float(3) converts it to 3.0.', 'hard'],
      ['Which statement accurately defines a Constant?', ['A value changing every loop', 'A named value fixed at definition and unchanged throughout execution', 'A loop counter', 'A comparison operator'], 1, 'Constants protect invariant configuration or math values.', 'medium'],
      ['Why does Python reject: my score = 95?', ['95 is too large', 'Identifiers cannot contain spaces', '= is invalid', 'my is reserved'], 1, 'Use an underscore (my_score) instead of a space.', 'medium'],
      ['Which flowchart symbol connects distant parts of a flowchart on the same page?', ['Diamond', 'Small Circle (Connector)', 'Rectangle', 'Parallelogram'], 1, 'A connector circle avoids messy crossing arrows.', 'hard'],
      ['If x = 4 and y = 5, what does not (x < y or x == 4) return?', ['True', 'False', '4', '5'], 1, 'Inside parentheses evaluates to True; not True yields False.', 'hard'],
      ['What is the standard precedence order of logical operators in Python?', ['or, then and, then not', 'not, then and, then or', 'and, then or, then not', 'Equal precedence left-to-right'], 1, 'not binds tightest, followed by and, then or.', 'hard'],
      ['What is the manual step-by-step tracking of variable values to catch logic bugs called?', ['Compiling', 'Dry Run / Trace Table', 'Encryption', 'Overfitting'], 1, 'A trace table reveals how variables evolve on every instruction.', 'hard'],
      ['Which practice best protects an algorithm processing student exam scores?', ['Ignoring negative inputs', 'Performing Input Validation before calculation', 'Storing everything in one variable', 'Removing the Stop symbol'], 1, 'Validating inputs early prevents runtime crashes and corrupted averages.', 'medium']
    ],
    [
      ['Explain the difference between a Logic Error and a Runtime Error, giving one concrete Python example for each.', ['logic', 'runtime', 'zero', 'output'], 'A Runtime Error crashes execution mid-run (e.g., dividing by zero when input is 0), whereas a Logic Error completes execution without crashing but produces incorrect results (e.g., forgetting parentheses in an average formula).', 'Distinguishing crash behavior from silent wrong outputs is key to debugging.', 'medium'],
      ['Why do software engineers design flowcharts or pseudocode before writing production code?', ['logic', 'design', 'bugs', 'plan'], 'They verify control flow, edge cases, and decision branches independent of syntax details, catching design flaws early before costly coding begins.', 'Early design verification dramatically reduces bug rates.', 'medium'],
      ['Explain why choosing the proper data type (int vs float vs str) matters in financial or AI calculations.', ['memory', 'precision', 'operations', 'type'], 'Data types enforce valid operations (preventing text concatenation instead of numeric addition), control decimal precision, and optimize memory allocation.', 'Type discipline prevents subtle runtime and precision bugs.', 'hard'],
      ['List the four essential properties of an algorithm and explain how finiteness is guaranteed.', ['clarity', 'input', 'output', 'finiteness'], 'Clarity, defined inputs, defined outputs, finiteness, and effectiveness. Finiteness is guaranteed by ensuring loops and conditions strictly advance toward a termination state.', 'Without finiteness, an algorithm hangs forever.', 'medium'],
      ['Explain how parentheses alter operator precedence with a numeric example.', ['parentheses', 'precedence', 'multiplication', 'addition'], 'Parentheses force inner expressions to evaluate first; for example 2 + 3 * 4 evaluates to 14, whereas (2 + 3) * 4 evaluates to 20.', 'Explicit grouping prevents unintended evaluation order.', 'medium'],
      ['What is a Trace Table (Dry Run) and how does it help uncover hidden algorithmic flaws?', ['trace', 'variables', 'step', 'bug'], 'A trace table logs every variable value line-by-line during a manual walkthrough, exposing wrong loop bounds or formula errors immediately.', 'Tracing builds strong debugging intuition.', 'hard'],
      ['Compare Variables and Constants in terms of mutability and give an AI engineering example of each.', ['variable', 'constant', 'mutable', 'fixed'], 'Variables update during execution (e.g., epoch_counter or loss), while constants hold fixed reference values (e.g., MAX_EPOCHS or PI) protected from accidental edits.', 'Immutability guards critical configuration parameters.', 'medium'],
      ['Describe what happens when you attempt arithmetic between a string and an integer without explicit casting.', ['casting', 'typeerror', 'string', 'int'], 'Python raises a TypeError because operands are incompatible; explicit casting with int() or float() is required to convert user text into numbers.', 'Explicit casting prevents ambiguous conversions.', 'medium'],
      ['Outline the five stages of the programming problem-solving lifecycle from definition to documentation.', ['define', 'design', 'code', 'test', 'document'], '1. Problem definition, 2. Algorithm/flowchart design, 3. Coding, 4. Testing and debugging, 5. Documentation.', 'Structured engineering ensures reliable software.', 'medium'],
      ['State four rules governing valid variable identifiers in Python.', ['letter', 'digit', 'space', 'keyword'], 'Must start with a letter or underscore, cannot start with a digit, cannot contain spaces or special symbols, and cannot be a reserved keyword.', 'Clean naming prevents syntax errors and improves clarity.', 'medium']
    ],
    [
      ['A student wrote a payroll calculator: net = salary - salary * 0.10 + 500, reading salary via input() without int() or float().', 'What occurs when the user enters 4000?', ['Prints 4100', 'Prints 3600', 'Raises a Runtime TypeError because input() returned a string', 'Prints 4500'], 2, 'Multiplying string "4000" by float 0.10 fails with TypeError.', 'hard'],
      ['In a flowchart validating positive input (n > 0), a False branch loops back to the Input parallelogram until a valid positive number is entered.', 'If the user enters -5, then 0, then 4, how many times is the Input symbol executed?', ['1 time', '2 times', '3 times', 'Infinite loop'], 2, 'Rejected at -5, rejected at 0, accepted at 4 -> 3 input executions.', 'hard'],
      ['An e-commerce checkout sets constant TAX = 0.14 and reads a product price of "100.5" from the user.', 'Which casting function preserves the decimal value accurately?', ['int()', 'float()', 'bool()', 'str()'], 1, 'float() parses "100.5" without losing the .5 fractional cents.', 'medium'],
      ['A grading flowchart checks conditions in an order that classifies score 85 as "Pass" instead of "Very Good" without crashing.', 'How should this defect be classified?', ['Syntax Error', 'Runtime Error', 'Logic Error', 'Hardware Failure'], 2, 'The program runs to completion with wrong business output — a Logic Error.', 'hard'],
      ['To compute the average of a=10, b=20, c=30, a developer wrote avg = a + b + c / 3.', 'What wrong result is printed and what is the fix?', ['Prints 20; no fix needed', 'Prints 40; fix with (a + b + c) / 3', 'Prints 60; fix with a / 3', 'Prints 10'], 1, 'Division precedes addition: 30/3=10, then 10+20+10=40 instead of 20.', 'hard']
    ],
    [
      ['A finite, unambiguous sequence of logical steps designed to solve a problem.', ['algorithm'], 'Algorithm', 'The logical blueprint independent of programming language.', 'medium'],
      ['A standardized graphical diagram showing steps, decisions, and control flow.', ['flowchart'], 'Flowchart', 'Visualizes program structure using standard shapes.', 'medium'],
      ['The diamond-shaped flowchart symbol used for conditional branching.', ['decision', 'diamond'], 'Decision Symbol (Diamond)', 'Branches flow based on True/False conditions.', 'medium'],
      ['The rectangular flowchart symbol used for calculations and data processing.', ['process', 'rectangle'], 'Process Symbol (Rectangle)', 'Represents assignments and computations.', 'medium'],
      ['The parallelogram symbol in a flowchart representing reading or displaying data.', ['input/output', 'parallelogram', 'input output'], 'Input / Output Symbol (Parallelogram)', 'Marks user input or screen output.', 'medium'],
      ['The oval flowchart symbol marking the beginning or termination of an algorithm.', ['terminal', 'oval', 'start/end'], 'Terminal Symbol (Oval)', 'Marks Start and End points.', 'medium'],
      ['Human-readable structured logic notation independent of strict programming syntax.', ['pseudocode'], 'Pseudocode', 'Bridges plain prose and executable code.', 'medium'],
      ['A named RAM storage location whose value can change during execution.', ['variable'], 'Variable', 'Holds dynamic program state.', 'medium'],
      ['A named storage value initialized once and protected from modification.', ['constant'], 'Constant', 'Safeguards fixed reference parameters.', 'medium'],
      ['An error violating language grammar rules that prevents execution from starting.', ['syntax error'], 'Syntax Error', 'Detected by the parser or compiler.', 'medium'],
      ['An error occurring during program execution, such as division by zero.', ['runtime error'], 'Runtime Error', 'Halts a running program unexpectedly.', 'medium'],
      ['An error where the program runs cleanly but outputs an incorrect result.', ['logic error'], 'Logic Error', 'Caused by flawed formulas or conditions.', 'medium'],
      ['The systematic process of locating and fixing errors in software.', ['debugging'], 'Debugging', 'Essential verification step after coding.', 'medium'],
      ['Explicitly converting a value from one data type to another, e.g., int("5").', ['type casting', 'casting'], 'Type Casting', 'Ensures compatible operand types.', 'medium'],
      ['Data type storing whole numbers without fractional parts.', ['int', 'integer'], 'Integer (int)', 'Used for counts, indices, and discrete values.', 'medium'],
      ['Data type representing real numbers with decimal points.', ['float', 'floating point'], 'Floating-Point (float)', 'Used for continuous measurements.', 'medium'],
      ['Data type holding strictly True or False.', ['bool', 'boolean'], 'Boolean (bool)', 'Drives conditional logic and loops.', 'medium'],
      ['Data type representing sequences of characters enclosed in quotes.', ['str', 'string'], 'String (str)', 'Stores text data.', 'medium'],
      ['Special words built into a language that cannot serve as variable names.', ['reserved keywords', 'keywords'], 'Reserved Keywords', 'Examples include if, while, return.', 'medium'],
      ['Programmer-chosen names for variables, functions, and classes.', ['identifiers'], 'Identifiers', 'Subject to language naming rules.', 'hard'],
      ['Rules determining the evaluation order of operators in an expression.', ['operator precedence', 'precedence'], 'Operator Precedence', 'Parentheses override default priority.', 'medium'],
      ['Arithmetic operator (%) returning the remainder of integer division.', ['modulo', 'modulus', 'remainder'], 'Modulo Operator (%)', 'Useful for parity and cyclic checks.', 'hard'],
      ['Arithmetic operator (//) returning the integer quotient without decimals.', ['floor division'], 'Floor Division (//)', 'Discards fractional remainder.', 'hard'],
      ['A tabular manual walkthrough recording variable states at each execution step.', ['trace table', 'dry run'], 'Trace Table', 'Reveals subtle logic errors before deployment.', 'hard'],
      ['Written notes and specifications explaining how a program operates.', ['documentation'], 'Documentation', 'Supports collaboration and maintenance.', 'medium'],
      ['Checking user-supplied inputs for validity before processing them.', ['input validation'], 'Input Validation', 'Prevents crashes from malformed inputs.', 'hard'],
      ['A small circular flowchart symbol linking split branches on a page.', ['connector'], 'Connector', 'Keeps complex flowcharts legible.', 'hard'],
      ['The algorithmic property guaranteeing termination after finite steps.', ['finiteness'], 'Finiteness', 'Prevents infinite execution.', 'hard'],
      ['Logical operator returning True only when both operands are True.', ['and'], 'Logical AND', 'Requires simultaneous satisfaction.', 'medium'],
      ['Logical operator inverting True to False and False to True.', ['not'], 'Logical NOT', 'Reverses boolean truth value.', 'medium']
    ]
  )
};

// ============================================================================
// LANGUAGES TERM 1 - UNIT 1, LESSON 2: Conditionals, Loops & Functions
// ============================================================================
const enT1U1L2: LessonData = {
  id: 'en_t1_u1_l2',
  unitId: 'en_t1_u1',
  termId: 'term1',
  track: 'languages',
  order: 2,
  title: 'Lesson 2: Conditionals, Loops & Modular Functions',
  subtitle: 'Multi-branch decisions, counted vs conditional loops, and modular code design',
  estimatedMinutes: 40,
  studyQAs: [
    {
      id: 'qa_1',
      partLabel: 'Part 1 · Multi-Branch Conditionals',
      question: 'How does if / elif / else evaluate branches and why is branch ordering critical?',
      answer: 'Python evaluates conditions top-down and executes ONLY the first branch that evaluates to True, skipping all remaining elif/else blocks. Putting broad conditions (>= 50) before strict ones (>= 90) traps high scores in the lower grade.',
      keyTakeaway: 'Order overlapping numeric ranges from most restrictive to least restrictive.'
    },
    {
      id: 'qa_2',
      partLabel: 'Part 2 · Nested Conditions',
      question: 'When should we use nested conditions and how can they be simplified?',
      answer: 'Nested conditions test a secondary requirement only after a primary condition passes (e.g., account exists -> check password). Deep nesting can often be flattened using logical operators (and / or) or early returns.',
      keyTakeaway: 'Flatter condition logic improves code readability.'
    },
    {
      id: 'qa_3',
      partLabel: 'Part 3 · Counted for Loops & range()',
      question: 'When do we choose a for loop and how does range(start, stop, step) work?',
      answer: 'Use a for loop when iteration count is known or when traversing a collection. range(1, 10, 2) yields 1, 3, 5, 7, 9 because the stop bound is always exclusive.',
      keyTakeaway: 'Remember: start is inclusive, stop is exclusive.',
      codeSnippet: 'for i in range(2, 11, 2):\n    print(i)  # 2, 4, 6, 8, 10'
    },
    {
      id: 'qa_4',
      partLabel: 'Part 4 · Conditional while Loops',
      question: 'What distinguishes while from for and how do infinite loops happen?',
      answer: 'A while loop repeats as long as a boolean condition stays True, ideal when iterations depend on runtime events (like valid user input). Forgetting to update the loop control variable creates an infinite loop.',
      keyTakeaway: 'Every while loop must have a path that drives its condition to False.'
    },
    {
      id: 'qa_5',
      partLabel: 'Part 5 · Loop Control (break & continue)',
      question: 'What is the operational difference between break and continue?',
      answer: 'break terminates the enclosing loop immediately and exits; continue skips only the remainder of the current iteration and jumps to the next cycle.',
      keyTakeaway: 'break exits the loop; continue skips to the next iteration.'
    },
    {
      id: 'qa_6',
      partLabel: 'Part 6 · Nested Loops',
      question: 'How are total iterations calculated in nested loops?',
      answer: 'For every single iteration of the outer loop, the inner loop runs to completion. Total inner executions equal outer_count × inner_count, essential for matrices and grids.',
      keyTakeaway: 'Nested loops multiply execution counts.'
    },
    {
      id: 'qa_7',
      partLabel: 'Part 7 · Functions, Parameters & Arguments',
      question: 'What is the difference between Parameters and Arguments?',
      answer: 'Parameters are the placeholder variable names in the function header (def calc(x, y):), while Arguments are the concrete values passed at call time (calc(10, 20)).',
      keyTakeaway: 'Functions eliminate duplication and isolate single responsibilities.'
    },
    {
      id: 'qa_8',
      partLabel: 'Part 8 · return vs print & Variable Scope',
      question: 'Why prefer return over print in computational functions, and how do Local vs Global scopes work?',
      answer: 'return hands the computed value back to the caller for further arithmetic and exits the function; print only displays text and returns None. Local variables exist inside the function only, whereas global variables span the whole module.',
      keyTakeaway: 'Pure functions using parameters and return avoid global side-effect bugs.'
    }
  ],
  exercises: buildExercises(
    'en_t1_u1_l2',
    [
      ['What is printed by: for i in range(1, 6, 2): print(i)?', ['1 2 3 4 5', '1 3 5', '1 3', '2 4 6'], 1, 'Starts at 1, steps by 2, stops before 6 -> 1, 3, 5.', 'medium'],
      ['Given: if x >= 50: grade="Pass" elif x >= 90: grade="A". If x = 95, what is grade?', ['A', 'Pass', 'SyntaxError', 'None'], 1, 'First condition x >= 50 matches 95 immediately, skipping elif.', 'hard'],
      ['Which statement skips the rest of the current loop iteration without exiting the loop?', ['break', 'return', 'continue', 'pass'], 2, 'continue jumps straight to the next iteration.', 'medium'],
      ['How many times does "AI" print with outer range(4) and inner range(3)?', ['7', '12', '3', '4'], 1, '4 × 3 = 12 executions.', 'medium'],
      ['What does a Python function return if it has no return statement?', ['0', 'False', 'None', 'RuntimeError'], 2, 'Functions without an explicit return implicitly yield None.', 'medium'],
      ['Which construct best handles prompting for a password until the user enters the correct one?', ['for with range(5)', 'while password != correct_password', 'Single print', 'Single if'], 1, 'Unknown retry counts require a conditional while loop.', 'medium'],
      ['What prints from: x = 10\ndef f(): x = 5\nf()\nprint(x)?', ['5', '10', '15', 'Error'], 1, 'x=5 inside f() is local and leaves global x=10 untouched.', 'hard'],
      ['Given def power(base, exp=2): return base ** exp, what does power(5) return?', ['Error', '25', '10', '7'], 1, 'Default parameter exp=2 computes 5**2 = 25.', 'medium'],
      ['How many times does the loop run: i = 5\nwhile i > 0: i -= 2?', ['2', '3', '5', 'Infinite'], 1, 'i enters at 5, 3, 1 then becomes -1 and stops -> 3 iterations.', 'hard'],
      ['What is sum(range(1, 5))?', ['15', '10', '14', '6'], 1, 'range(1, 5) yields 1 + 2 + 3 + 4 = 10.', 'medium'],
      ['Which snippet causes an infinite loop?', ['for i in range(10): pass', 'x = 1\nwhile x < 5: print(x)', 'while False: print(1)', 'for x in [1,2]: break'], 1, 'x stays 1 forever because it is never incremented.', 'medium'],
      ['What happens to statements placed directly after return in the same block?', ['Execute after return', 'Unreachable code — never executed', 'Execute twice', 'Start a loop'], 1, 'return immediately exits the function.', 'medium'],
      ['What is printed after: for i in range(5): if i == 3: break\nprint(i)?', ['5', '4', '3', '2'], 2, 'Loop breaks when i == 3, leaving i at 3.', 'hard'],
      ['What best describes Modular Programming?', ['Writing everything in one line', 'Decomposing software into small, reusable, single-purpose functions', 'Banning loops', 'Using only global variables'], 1, 'Modularity improves testability and reuse.', 'medium'],
      ['What sequence does range(10, 0, -3) generate?', ['10, 7, 4, 1', '10, 7, 4, 1, -2', '10, 8, 6, 4, 2', 'Empty'], 0, 'Decrements by 3 stopping before 0: 10, 7, 4, 1.', 'hard'],
      ['If a grade-average function result must feed into a scholarship formula, the function must use:', ['print()', 'return', 'input()', 'break'], 1, 'return provides a reusable value to callers.', 'medium'],
      ['What prints: for i in range(3): continue\nprint("Done")?', ['Done 3 times', 'Done once', 'Nothing', 'SyntaxError'], 1, 'print("Done") sits outside the loop and runs once.', 'medium'],
      ['In calc(8, 4), the values 8 and 4 are known as:', ['Constants', 'Arguments', 'Globals', 'Loops'], 1, 'Concrete values passed at call time are arguments.', 'medium'],
      ['Which single-line condition equals: if a > 0: if b > 0: print("Q1")?', ['if a > 0 or b > 0:', 'if a > 0 and b > 0:', 'if not (a > 0):', 'if a == b:'], 1, 'Sequential nested ifs require both conditions via and.', 'medium'],
      ['Which loop executes zero times?', ['while 1 == 1:', 'for i in range(5, 5):', 'for i in range(1):', 'while True:'], 1, 'range(5, 5) is empty.', 'hard'],
      ['What prints: count = 0\nfor i in range(1, 6):\n  if i % 2 == 0: count += 1\nprint(count)?', ['3', '2', '5', '1'], 1, 'Even numbers in 1..5 are 2 and 4 -> count is 2.', 'medium'],
      ['Why should global mutations inside functions be minimized?', ['Slows CPU', 'Introduces hidden side effects and coupling across functions', 'Blocks return', 'Deletes RAM'], 1, 'Shared mutable globals make debugging unpredictable.', 'hard'],
      ['Evaluate: def f(a, b): return a + b\nprint(f(2, f(3, 4)))', ['9', '7', '5', 'Error'], 0, 'f(3, 4)=7, then f(2, 7)=9.', 'medium'],
      ['How many lines print: for x in range(2): for y in range(2): if x == y: continue; print(x, y)?', ['4', '2', '1', '3'], 1, '(0,0) and (1,1) are skipped; only (0,1) and (1,0) print.', 'hard'],
      ['How does pass differ from continue in Python?', ['Both exit loop', 'pass is a no-op placeholder continuing the same iteration; continue jumps to next iteration', 'pass halts Python', 'Identical'], 1, 'pass satisfies syntax without altering control flow.', 'hard'],
      ['Why use break or return early once a linear search finds its target?', ['To scan remaining items anyway', 'To stop unnecessary iterations and save execution time', 'To delete the list', 'To restart loop'], 1, 'Early termination improves average-case efficiency.', 'medium'],
      ['What prints: def mystery(n):\n  if n <= 1: return 1\n  return n * mystery(n - 1)\nprint(mystery(4))?', ['10', '24', '16', '4'], 1, 'Recursive factorial: 4 * 3 * 2 * 1 = 24.', 'hard'],
      ['What prevents infinite recursion and Stack Overflow?', ['Infinite loop', 'Base Case', 'Global variable', 'pass'], 1, 'Base Case terminates the recursive chain.', 'hard'],
      ['What happens if indentation is missing inside an if or for body in Python?', ['Runs normally', 'Raises IndentationError', 'Turns into while', 'Ignored'], 1, 'Python defines code blocks strictly through indentation.', 'medium'],
      ['What is the key benefit of Default Parameters in a function?', ['Prevents calling the function', 'Allows calling with fewer arguments using sensible fallbacks', 'Doubles RAM usage', 'Deletes locals'], 1, 'Improves API ergonomics while keeping overrides flexible.', 'medium']
    ],
    [
      ['Compare for loops and while loops, stating when each is the preferred engineering choice.', ['for', 'while', 'known', 'condition'], 'Use for when iteration count is known or iterating over sequences; use while when repetition depends on a runtime condition whose iteration count is unknown beforehand.', 'Matching loop type to termination logic prevents errors.', 'medium'],
      ['Explain the difference between break and continue inside loops and their effect on execution flow.', ['break', 'continue', 'exit', 'iteration'], 'break immediately exits the loop entirely upon meeting a condition, whereas continue abandons only the current iteration and proceeds to the next cycle.', 'Both give precise flow control inside loops.', 'medium'],
      ['Why should calculation functions use return instead of print?', ['return', 'print', 'reuse', 'value'], 'return passes computed data back to the caller so it can be stored, tested, or reused in further math, while print merely writes text and returns None.', 'Separating computation from I/O enables reusable modules.', 'medium'],
      ['Distinguish Local Scope from Global Scope and explain why globals should be minimized.', ['local', 'global', 'side effect', 'function'], 'Local variables exist solely inside their function; globals span the entire file. Minimizing globals prevents accidental cross-function mutations and makes code testable.', 'Encapsulation keeps functions predictable.', 'hard'],
      ['Explain Recursion and why every recursive function requires a Base Case.', ['recursion', 'itself', 'base case', 'stop'], 'Recursion solves a problem by having a function call itself on smaller inputs. A Base Case is mandatory to halt recursion and avoid RecursionError / Stack Overflow.', 'Missing base cases crash the call stack.', 'hard'],
      ['Explain how misordered elif branches corrupt a student grading system.', ['order', 'first', 'branch', 'skip'], 'Because Python stops at the first True condition, checking >= 50 before >= 90 classifies a score of 95 as Pass instead of A.', 'Always order conditions from strictest to broadest.', 'medium'],
      ['Describe how range(start, stop, step) works and give an example counting down from 10 to 2.', ['start', 'stop', 'step', 'exclusive'], 'range begins at start, increments/decrements by step, and stops strictly before stop. Countdown: range(10, 1, -2).', 'Stop value is never included in generated numbers.', 'medium'],
      ['What are the architectural benefits of decomposing large programs into functions?', ['reuse', 'maintain', 'test', 'modular'], 'Functions eliminate code duplication, simplify unit testing, clarify intent, and allow teams to work independently.', 'Modularity is core to clean software engineering.', 'medium'],
      ['How does an infinite while loop happen and how do you prevent it?', ['update', 'condition', 'infinite'], 'It happens when the loop condition remains True forever because the control variable never updates; prevent it by updating state inside every path.', 'Always trace the termination path.', 'medium'],
      ['Differentiate Parameters from Arguments and explain Default Parameters.', ['parameter', 'argument', 'default'], 'Parameters are variables listed in the function definition; arguments are actual values passed at call time. Default parameters supply fallback values if omitted.', 'Clear terminology aids API documentation.', 'medium']
    ],
    [
      ['A student wrote:\ndef calc_tax(price):\n  print(price * 0.14)\nfollowed by: total = 100 + calc_tax(100).', 'Why does Python crash on that addition?', ['Tax is too high', 'calc_tax uses print and implicitly returns None, which cannot be added to 100', '0.14 is invalid', 'Function name has underscore'], 1, 'Adding int 100 and None raises TypeError.', 'hard'],
      ['A login routine allows up to 3 attempts via while attempts < 3. On attempt 3, the user enters the correct password.', 'How should the loop respond immediately?', ['Execute continue', 'Execute break to exit the retry loop and grant access', 'Loop to 5', 'Reset password'], 1, 'break exits immediately once authentication succeeds.', 'medium'],
      ['To print a 5×5 multiplication grid using nested loops, a developer put an empty print() inside the inner loop.', 'How will the output render?', ['5 neat rows', 'Each product on a separate line instead of row formatting', 'Prints nothing', 'Single horizontal line'], 1, 'print() inside the inner loop forces a newline after every cell instead of every row.', 'hard'],
      ['A developer wrote: def check(n): if n > 10: return "Big" elif n > 20: return "Huge", and called check(35).', 'What does it return and why?', ['"Huge"', '"Big" because n > 10 matches first and returns immediately', 'None', 'SyntaxError'], 1, 'First matching condition wins; >20 is never reached.', 'hard'],
      ['With global score = 0, a developer wrote def add(): score = score + 10 without declaring global score or passing a parameter.', 'Which error is raised?', ['SyntaxError', 'UnboundLocalError because assignment makes score local before it is read', 'ZeroDivisionError', 'NameError on print'], 1, 'Assigning to score inside a function marks it local, causing UnboundLocalError on the right-hand read.', 'hard']
    ],
    [
      ['Control flow structure selecting execution paths based on boolean conditions.', ['conditional branching', 'if statement', 'branching'], 'Conditional Branching', 'Controls decision paths.', 'medium'],
      ['Fallback conditional branch executed only when all prior if/elif tests fail.', ['else'], 'else Branch', 'Handles default fallback logic.', 'medium'],
      ['A conditional statement placed inside another conditional block.', ['nested condition', 'nested conditions'], 'Nested Conditions', 'Tests dependent sequential conditions.', 'medium'],
      ['Loop construct ideal for iterating a known count or over a sequence.', ['for loop', 'for'], 'for Loop', 'Iterates cleanly over ranges or collections.', 'medium'],
      ['Loop construct repeating while a boolean condition holds True.', ['while loop', 'while'], 'while Loop', 'Ideal for event- or validation-driven loops.', 'medium'],
      ['A loop whose termination condition never becomes False.', ['infinite loop'], 'Infinite Loop', 'Occurs when control state fails to advance.', 'medium'],
      ['Statement that immediately terminates and exits an enclosing loop.', ['break'], 'break', 'Supports early exit.', 'medium'],
      ['Statement that skips remaining body instructions and advances to the next iteration.', ['continue'], 'continue', 'Skips current cycle only.', 'medium'],
      ['Null-operation placeholder statement used where syntax expects a body.', ['pass'], 'pass', 'Keeps empty stubs syntactically valid.', 'hard'],
      ['Built-in Python function generating an integer sequence from start to stop-1.', ['range', 'range()'], 'range()', 'Drives counted for loops.', 'medium'],
      ['Placing one loop completely inside the body of another loop.', ['nested loops', 'nested loop'], 'Nested Loops', 'Multiplies outer and inner cycle counts.', 'medium'],
      ['Named, reusable block of code encapsulating a specific task.', ['function'], 'Function', 'Foundation of modular code.', 'medium'],
      ['Placeholder variables listed in a function definition header.', ['parameters', 'parameter'], 'Parameters', 'Receive incoming argument values.', 'medium'],
      ['Actual values supplied when invoking a function.', ['arguments', 'argument'], 'Arguments', 'Bound to parameters at call time.', 'medium'],
      ['Keyword that exits a function and hands a result back to its caller.', ['return'], 'return', 'Enables composable computations.', 'medium'],
      ['Implicit value returned by any Python function lacking a return statement.', ['none'], 'None', 'Represents absence of a value.', 'medium'],
      ['Variable defined inside a function and accessible only within it.', ['local variable'], 'Local Variable', 'Isolated to the function call frame.', 'medium'],
      ['Variable defined at module top level accessible across functions.', ['global variable'], 'Global Variable', 'Persists for module lifetime.', 'medium'],
      ['Parameter assigned a fallback value in the function header.', ['default parameter'], 'Default Parameter', 'Makes arguments optional at call sites.', 'hard'],
      ['Technique where a function calls itself on smaller subproblems.', ['recursion'], 'Recursion', 'Requires a termination base case.', 'hard'],
      ['Condition that stops recursive calls without recursing further.', ['base case'], 'Base Case', 'Prevents stack overflow.', 'hard'],
      ['Python error raised when block whitespace alignment is inconsistent.', ['indentationerror'], 'IndentationError', 'Python uses indentation to delimit blocks.', 'medium'],
      ['Crash caused by exceeding maximum call-stack depth in unbounded recursion.', ['stack overflow', 'recursionerror'], 'RecursionError / Stack Overflow', 'Triggered when base case is missing.', 'hard'],
      ['Design practice dividing software into independent functional units.', ['modular programming'], 'Modular Programming', 'Boosts maintainability and reuse.', 'hard'],
      ['Keyword permitting a function to rebind a module-level variable.', ['global'], 'global Keyword', 'Use sparingly to avoid coupling.', 'hard'],
      ['Numeric variable incremented or decremented each iteration to track repetitions.', ['counter'], 'Counter', 'Counts iterations or matches.', 'medium'],
      ['Variable accumulating a running sum or product across loop cycles.', ['accumulator'], 'Accumulator', 'Tracks running totals.', 'hard'],
      ['Third argument in range() specifying the increment or decrement interval.', ['step'], 'Step', 'Supports skipping or reverse counting.', 'medium'],
      ['Boolean threshold ensuring a loop eventually stops.', ['termination condition'], 'Termination Condition', 'Guarantees loop finiteness.', 'medium'],
      ['Statements placed after return or break that can never execute.', ['unreachable code', 'dead code'], 'Unreachable Code', 'Indicates logic oversight.', 'hard']
    ]
  )
};

const enT1U1Bank = buildUnitBank(
  'en_t1_u1',
  [enT1U1L1, enT1U1L2],
  [
    ['Evaluate: 10 % 3 + 2 ** 3', ['9', '11', '8', '10'], 0, '10%3=1 and 2**3=8 -> 9.', 'medium'],
    ['Which algorithm violates finiteness?', ['Summing 5 inputs', 'while x != 0: x += 1 starting at x=1', 'Swapping two variables', 'Printing evens to 20'], 1, 'Incrementing positive x moves away from 0 forever.', 'hard'],
    ['Evaluate: def g(x, y=3): return x * y\nprint(g(4) + g(2, 5))', ['22', '18', '26', '14'], 0, 'g(4)=12 and g(2,5)=10 -> 22.', 'hard'],
    ['Which flowchart symbol checks the quadratic discriminant b^2 - 4ac < 0?', ['Rectangle', 'Diamond', 'Parallelogram', 'Oval'], 1, 'Boolean checks belong in a Diamond.', 'medium'],
    ['Evaluate: s = 0\nfor i in range(1, 10, 3): s += i\nprint(s)', ['12', '15', '22', '10'], 0, '1 + 4 + 7 = 12.', 'hard'],
    ['What error occurs from print("Hello) missing a closing quote?', ['Logic Error', 'Runtime Error', 'Syntax Error', 'TypeError'], 2, 'Unclosed string literal is a Syntax Error.', 'medium'],
    ['What is x after: x = 1\nwhile x < 10: x *= 3?', ['9', '27', '10', '3'], 1, '1 -> 3 -> 9 -> 27 (loop exits at 27).', 'hard'],
    ['Which variable name follows clean Python conventions for pass status?', ['x1', 'is_passed', '2pass', 'pass'], 1, 'is_passed is descriptive and valid.', 'medium'],
    ['Evaluate: bool(0) or bool("False")', ['False', 'True', 'None', 'Error'], 1, 'Non-empty string "False" evaluates to True.', 'hard'],
    ['Which statement returns a value from a function to its caller?', ['print(avg)', 'return avg', 'break avg', 'output avg'], 1, 'return passes values back.', 'medium']
  ],
  [
    ['Analyze how missing input validation causes runtime crashes in a percentage calculator.', ['zero', 'validation', 'runtime', 'divide'], 'Unvalidated denominator 0 or non-numeric strings trigger ZeroDivisionError or ValueError at runtime.', 'Validation protects execution.', 'hard'],
    ['Connect Trace Tables to debugging logic flaws inside nested loops.', ['trace', 'variables', 'nested', 'logic'], 'Recording outer and inner loop counters step-by-step exposes off-by-one and premature reset defects.', 'Manual tracing clarifies complex iterations.', 'hard'],
    ['Explain how to choose between local and global scope in a grading system.', ['local', 'global', 'protect', 'parameter'], 'Keep intermediate calculations local and pass results via parameters and return rather than mutating globals.', 'Isolation prevents state corruption.', 'medium'],
    ['Explain the golden ordering rule for numeric-range elif branches.', ['order', 'top', 'strict', 'first'], 'Order from strictest/highest threshold downward because the first True branch exits the chain.', 'Prevents shadowing narrower ranges.', 'medium'],
    ['Explain how default parameters reduce duplicate helper functions.', ['default', 'duplicate', 'flexible'], 'One function with sensible defaults serves both common and customized calls.', 'Reduces boilerplate.', 'medium']
  ],
  [
    ['A student wants odd numbers 1..9 and writes:\ni = 1\nwhile i <= 9:\n  if i % 2 == 0: continue\n  print(i)\n  i += 1', 'What happens at runtime?', ['Prints odds cleanly', 'Infinite loop at i=2 because continue skips i += 1', 'Prints evens', 'SyntaxError'], 1, 'At i=2, continue jumps past i += 1 forever.', 'hard'],
    ['A discount function returns the new price, but the caller invokes it inside a loop without assigning or printing its return value.', 'What is the actual effect?', ['Updates prices automatically', 'Computed return values are silently discarded', 'Stops loop', 'Doubles prices'], 1, 'Return values must be captured or used by the caller.', 'medium'],
    ['A signup screen executes age = int(input("Age: ")) and checks age >= 18.', 'What happens if the user presses Enter with empty input?', ['Stores 0', 'Raises ValueError because empty string cannot convert to int', 'Treats as minor', 'Retries'], 1, 'int("") immediately raises ValueError.', 'hard'],
    ['In a flowchart summing 1..N, Sum = 0 was placed inside the loop body instead of before the loop.', 'What incorrect output results?', ['Correct sum', 'Sum resets every cycle, leaving only N at the end', 'Infinite loop', 'Zero'], 1, 'Resetting inside the loop destroys the running total.', 'hard'],
    ['A recursive countdown def count(n): print(n); count(n-1) omits a stopping check.', 'What occurs when calling count(5)?', ['Prints 5..1 and stops', 'Recurses into negatives until crashing with RecursionError', 'Prints 5 only', 'Returns None'], 1, 'Without a Base Case, recursion exhausts the stack.', 'hard']
  ],
  [
    ['Operators (==, !=, >, <) yielding a boolean comparison result.', ['comparison operators', 'relational operators'], 'Comparison Operators', 'Evaluate to True or False.', 'medium'],
    ['Leading whitespace defining code blocks in Python.', ['indentation'], 'Indentation', 'Replaces curly braces for block scope.', 'medium'],
    ['Triple-quoted string placed inside a function to document its behavior.', ['docstring'], 'Docstring', 'Accessible via help().', 'hard'],
    ['Stopping condition terminating a recursive function.', ['base case'], 'Base Case', 'Prevents infinite recursion.', 'hard'],
    ['Defect where code executes completely without crashing but gives wrong answers.', ['logic error'], 'Logic Error', 'Requires trace-table inspection.', 'medium'],
    ['Built-in function returning the number of items in a sequence.', ['len', 'len()'], 'len()', 'Works on strings, lists, dicts, and sets.', 'medium'],
    ['Logical operator returning True if at least one operand is True.', ['or'], 'Logical OR', 'Short-circuits on first True.', 'medium'],
    ['Naming style separating lowercase words with underscores, e.g., total_score.', ['snake_case', 'snake case'], 'Snake Case', 'Python PEP 8 standard for variables/functions.', 'hard'],
    ['Automatic type promotion performed by Python, such as int + float.', ['implicit conversion', 'implicit casting'], 'Implicit Type Conversion', 'Preserves precision automatically.', 'hard'],
    ['Assigning an initial starting value (e.g., total = 0) before looping.', ['initialization'], 'Initialization', 'Prevents uninitialized reads.', 'hard']
  ]
);

// ============================================================================
// LANGUAGES TERM 1 - UNIT 2, LESSON 1: Lists, Strings, Tuples, Sets & Dicts
// ============================================================================
const enT1U2L1: LessonData = {
  id: 'en_t1_u2_l1',
  unitId: 'en_t1_u2',
  termId: 'term1',
  track: 'languages',
  order: 1,
  title: 'Lesson 1: Lists, Strings, Tuples, Sets & Dictionaries',
  subtitle: 'Composite data structures, indexing & slicing, mutability, and O(1) hash lookup',
  estimatedMinutes: 40,
  studyQAs: [
    {
      id: 'qa_1',
      partLabel: 'Part 1 · Lists',
      question: 'What is a Python List and how does zero-based indexing work?',
      answer: 'A List is an ordered, mutable collection enclosed in square brackets []. Elements occupy numbered positions called indices starting at 0, allowing sequential processing of collections like student grades.',
      keyTakeaway: 'Lists store ordered, changeable sequences of items.'
    },
    {
      id: 'qa_2',
      partLabel: 'Part 2 · Negative Indexing & Slicing',
      question: 'How do negative indices and list slicing [start:stop] work?',
      answer: 'Index -1 refers to the last element and -2 the second-to-last. Slicing arr[start:stop] extracts a new sublist from start up to stop-1 without mutating the original list.',
      keyTakeaway: 'arr[::-1] cleanly reverses any sequence using a -1 step.',
      codeSnippet: 'nums = [10, 20, 30, 40, 50]\nprint(nums[-1])    # 50\nprint(nums[1:4])   # [20, 30, 40]'
    },
    {
      id: 'qa_3',
      partLabel: 'Part 3 · Mutating Lists (append, insert, remove, pop)',
      question: 'How do append, insert, remove, and pop differ?',
      answer: 'append(x) adds to the end; insert(i, x) inserts at index i and shifts following elements; remove(x) deletes the first matching value; pop(i) removes and returns the item at index i.',
      keyTakeaway: 'Appending at the tail is fast; inserting at index 0 shifts every element.'
    },
    {
      id: 'qa_4',
      partLabel: 'Part 4 · Tuples vs Lists',
      question: 'What separates a Tuple from a List and when should you pick a Tuple?',
      answer: 'Lists are mutable ([]), whereas Tuples are immutable (()) after creation. Choose Tuples for fixed structured records like coordinates or RGB colors to prevent accidental edits and save memory.',
      keyTakeaway: 'Immutability makes Tuples safe as dictionary keys.'
    },
    {
      id: 'qa_5',
      partLabel: 'Part 5 · String Immutability & Processing',
      question: 'Why are strings immutable and which methods power text processing?',
      answer: 'Characters cannot be overwritten in place (s[0]="A" fails); instead methods like strip(), lower(), replace(), split(), and join() return new transformed strings.',
      keyTakeaway: 'split() and join() form the foundation of text tokenization in AI.'
    },
    {
      id: 'qa_6',
      partLabel: 'Part 6 · Dictionaries (Key-Value Maps)',
      question: 'How do Dictionaries store data and why are lookups near-instant?',
      answer: 'Dictionaries map unique immutable keys to values {key: value}. Internally backed by a Hash Table, they resolve lookups in constant O(1) average time regardless of size.',
      keyTakeaway: 'Use dict.get(key, default) to avoid KeyError on missing keys.'
    },
    {
      id: 'qa_7',
      partLabel: 'Part 7 · Sets',
      question: 'What are Sets best used for?',
      answer: 'A Set is an unordered collection of unique elements supporting union (|) and intersection (&). Converting a list to set() removes duplicates immediately and gives O(1) membership checks.',
      keyTakeaway: 'Sets eliminate duplicates and accelerate membership testing.'
    },
    {
      id: 'qa_8',
      partLabel: 'Part 8 · Aliasing vs Copying & 2D Matrices',
      question: 'Why is b = a dangerous for lists, and how are 2D matrices indexed?',
      answer: 'b = a creates an alias pointing to the same list in memory so modifying b mutates a. Use a.copy() for an independent copy. 2D grids are lists of lists accessed via matrix[row][col].',
      keyTakeaway: 'Always copy lists before in-place sorting if you need the original order.'
    }
  ],
  exercises: buildExercises(
    'en_t1_u2_l1',
    [
      ['What prints: arr = [10, 20, 30, 40]\nprint(arr[-2] + arr[1])?', ['50', '60', '40', 'IndexError'], 0, 'arr[-2]=30 and arr[1]=20 -> 50.', 'medium'],
      ['Which data structure is immutable after creation?', ['List', 'Dictionary', 'Tuple', 'Set'], 2, 'Tuples cannot be modified in place.', 'medium'],
      ['What prints: a = [1, 2, 3]\nb = a\nb.append(4)\nprint(len(a))?', ['3', '4', '1', 'Error'], 1, 'b and a alias the same list, so len(a) becomes 4.', 'hard'],
      ['Which string method splits "AI and Python" into a list of words?', ['join()', 'strip()', 'split()', 'replace()'], 2, 'split() breaks text at whitespace into a list.', 'medium'],
      ['What prints: s = "Python"\nprint(s[1:4])?', ['"Pyt"', '"yth"', '"ytho"', '"tho"'], 1, 'Indices 1, 2, 3 produce "yth".', 'medium'],
      ['Which structure removes duplicates from [1, 2, 2, 3, 3, 3] fastest?', ['Tuple', 'Set', 'String', 'Matrix'], 1, 'set() deduplicates automatically.', 'medium'],
      ['How does d.get("k") differ from d["k"] when "k" is absent?', ['Identical', 'd.get() returns None safely; d["k"] raises KeyError', 'd.get() deletes d', 'd["k"] inserts it'], 1, 'get() provides safe fallback lookup.', 'hard'],
      ['What prints: nums = [5, 10, 15]\nx = nums.pop(1)\nprint(x, nums)?', ['10 [5, 15]', '5 [10, 15]', '15 [5, 10]', 'None [5, 10]'], 0, 'pop(1) removes and returns 10.', 'medium'],
      ['What occurs on: text = "AI"\ntext[0] = "B"?', ['"BI"', 'Raises TypeError because strings are immutable', '"BAI"', 'Ignored'], 1, 'Strings do not support item assignment.', 'medium'],
      ['In matrix m = [[1, 2], [3, 4], [5, 6]], how do you access 6?', ['m[2][1]', 'm[1][2]', 'm[3][2]', 'm[2][0]'], 0, 'Row index 2, column index 1.', 'medium'],
      ['What is len({"a": 1, "b": 2, "a": 5})?', ['3', '2', '4', '1'], 1, 'Duplicate key "a" overwrites earlier value -> length 2.', 'hard'],
      ['Evaluate: " ".join(["Deep", "Learning"])', ['"DeepLearning"', '"Deep Learning"', '["Deep", "Learning"]', 'Error'], 1, 'join joins elements using space separator.', 'medium'],
      ['Which list method deletes an item by matching its value rather than index?', ['pop()', 'del', 'remove()', 'clear()'], 2, 'remove(val) searches and removes first matching value.', 'medium'],
      ['Evaluate: items = [10, 20, 30, 40, 50]\nprint(items[::-1])', ['[10, 20]', '[50, 40, 30, 20, 10]', '[50]', 'Error'], 1, 'Step -1 reverses the entire list.', 'hard'],
      ['Why cannot a List serve as a Dictionary key?', ['Too long', 'Lists are mutable and not hashable', 'Too slow', 'Cannot hold strings'], 1, 'Dictionary keys must be immutable/hashable.', 'hard'],
      ['Evaluate: {1, 2, 3} & {2, 3, 4}', ['{1, 2, 3, 4}', '{2, 3}', '{1, 4}', 'Error'], 1, '& computes set intersection.', 'hard'],
      ['How do you create an independent copy of list orig?', ['copy = orig', 'copy = orig.copy()', 'copy = orig[0]', 'copy = len(orig)'], 1, 'orig.copy() allocates a new list.', 'medium'],
      ['Evaluate: "  AI Lab  ".strip().lower()', ['"AI Lab"', '"ai lab"', '"  ai lab  "', '"AILAB"'], 1, 'strip removes outer spaces; lower converts case.', 'medium'],
      ['Accessing list[5] on a 4-element list raises:', ['KeyError', 'IndexError', 'ValueError', 'TypeError'], 1, 'Valid indices are 0..3; 5 is out of range.', 'medium'],
      ['Compare t = (5,) and t2 = (5):', ['Both tuples', 't is a tuple while t2 is an int', 't is a list', 'Both ints'], 1, 'Trailing comma defines a 1-element tuple.', 'hard'],
      ['Which membership check is fastest across 100,000 integers?', ['x in list', 'x in set', 'Print all', 'Nested loop'], 1, 'Set lookup uses hashing in O(1).', 'hard'],
      ['Evaluate: d = {"x": 10}; d["y"] = 20; print(list(d.keys()))', ['[10, 20]', '["x", "y"]', '[("x", 10)]', '["y"]'], 1, 'keys() returns dictionary keys.', 'medium'],
      ['What does insert(0, "First") do on a 1000-item list?', ['Deletes first item', 'Places "First" at index 0 and shifts all 1000 items right', 'Appends at end', 'Sorts list'], 1, 'Head insertion requires O(n) shifting.', 'medium'],
      ['Evaluate: [x*2 for x in range(4) if x % 2 == 1]', ['[0, 2, 4, 6]', '[2, 6]', '[1, 3]', '[2, 4]'], 1, 'Odds 1 and 3 doubled yield [2, 6].', 'hard'],
      ['Which structure best stores 50 students each having a name and grade?', ['List of Dictionaries', 'Single int', 'Single string', 'Set of numbers'], 0, 'List of dicts preserves order and named fields.', 'medium'],
      ['Compare "machine".find("z") vs "machine".index("z"):', ['Both return -1', 'find returns -1; index raises ValueError', 'Both crash', 'Both return 0'], 1, 'find() is safe when substring may be absent.', 'hard'],
      ['Which mutates a list in-place and returns None?', ['sorted(arr)', 'arr.sort()', 'arr.copy()', 'len(arr)'], 1, 'list.sort() modifies in-place and returns None.', 'hard'],
      ['Evaluate: word = "Neural"\nprint(word.replace("e", "3").upper())', ['"N3URAL"', '"n3ural"', '"NEURAL"', '"N3ural"'], 0, 'Replaces e with 3 then uppercases all letters.', 'medium'],
      ['How do you merge two dictionaries d1 and d2 in modern Python?', ['d1 + d2', 'd1 | d2 or d1.update(d2)', 'd1 * d2', 'd1 - d2'], 1, 'Use | or update() rather than +.', 'hard'],
      ['Evaluate: matrix = [[0]*3 for _ in range(2)]\nmatrix[0][1] = 9\nprint(matrix)', ['[[0, 9, 0], [0, 9, 0]]', '[[0, 9, 0], [0, 0, 0]]', '[[9, 0, 0], [0, 0, 0]]', 'Error'], 1, 'List comprehension creates independent rows.', 'hard']
    ],
    [
      ['Compare List, Tuple, and Set regarding mutability, ordering, and uniqueness.', ['mutable', 'ordered', 'unique', 'immutable'], 'Lists are ordered, mutable, and allow duplicates; Tuples are ordered, immutable, and allow duplicates; Sets are unordered, mutable, and enforce uniqueness.', 'Choosing the right container optimizes memory and safety.', 'medium'],
      ['Explain the list aliasing bug (b = a) and how to prevent it.', ['alias', 'memory', 'copy', 'mutate'], 'b = a binds two names to the same list object in memory, so editing b mutates a. Prevent it with a.copy() or a[:].', 'Prevents silent data corruption.', 'hard'],
      ['Why are Dictionaries heavily used in AI pipelines and fast caches?', ['key', 'value', 'hash', 'o(1)'], 'Dictionaries map unique keys to values via Hash Tables, enabling near-instant O(1) retrieval without scanning elements sequentially.', 'Essential for feature vocabularies and lookups.', 'medium'],
      ['Explain what string immutability means and how text modifications actually work in Python.', ['immutable', 'new', 'replace', 'assign'], 'Strings cannot be modified in place; methods like replace() or upper() allocate a brand-new string that must be reassigned to a variable.', 'Forgetting reassignment discards changes.', 'medium'],
      ['Describe how split() and join() prepare text for Natural Language Processing.', ['split', 'tokens', 'join', 'text'], 'split() tokenizes sentences into word lists for filtering/counting, and join() reassembles processed tokens back into clean strings.', 'Core text preprocessing primitives.', 'hard'],
      ['Distinguish arr.sort() from sorted(arr) in terms of mutation and return value.', ['in-place', 'new', 'none', 'original'], 'arr.sort() sorts in-place and returns None; sorted(arr) leaves the original intact and returns a new sorted list.', 'Important when preserving raw order.', 'hard'],
      ['Explain Negative Indexing and why it simplifies working with dynamic-length lists.', ['negative', 'end', 'last', 'length'], 'Negative indices count backward from -1 (last element), avoiding verbose len(arr) - 1 calculations.', 'Cleaner and less error-prone indexing.', 'medium'],
      ['How is a 2D Matrix built and indexed in Python?', ['row', 'col', 'list', 'two'], 'Built as a list of inner row lists and accessed with two indices: matrix[row][col].', 'Used for images, tables, and grids.', 'medium'],
      ['Why is dict.get() safer than direct dict[key] indexing in production apps?', ['keyerror', 'none', 'safe', 'default'], 'Direct indexing crashes with KeyError on missing keys, whereas get() returns None or a provided default safely.', 'Prevents crashes on optional fields.', 'medium'],
      ['Explain Python slicing [start:stop:step] and how to reverse a sequence with it.', ['start', 'stop', 'step', 'reverse'], 'Extracts elements from start up to stop-1 stepping by step; using [::-1] reverses the sequence.', 'Concise sequence manipulation.', 'hard']
    ],
    [
      ['A teacher initializes a 3×4 grade grid as grades = [[0]*4]*3 and sets grades[0][0] = 95.', 'What appears when printing all 3 students?', ['Only student 0 gets 95', 'All 3 rows show 95 at index 0 because [[0]*4]*3 aliased the same row object 3 times', 'IndexError', 'All zeros'], 1, 'Multiplying a nested list repeats references; use list comprehension instead.', 'hard'],
      ['A developer deduplicates attendee names by converting a list to a set before displaying.', 'What side effect should they expect?', ['Half the names vanish', 'Original insertion order is not preserved by set', 'Names duplicate again', 'Strings fail'], 1, 'Sets are unordered; use dict.fromkeys() when order matters.', 'hard'],
      ['Sensor data arrives as "25,30,28,31". A developer writes sum("25,30,28,31".split(",")).', 'Why does this fail?', ['split returns a list of strings, which sum() cannot add without casting elements to int first', 'Commas are invalid', 'sum fails on lists', 'Too short'], 0, 'Cast each token via [int(x) for x in s.split(",")].', 'hard'],
      ['A seating app stored reserved seats in a Tuple and attempted seats.remove(12) on cancellation.', 'What occurs?', ['Seat 12 is removed', 'AttributeError because Tuples are immutable and lack remove()', 'Converts to List', 'Adds 12'], 1, 'Mutable reservations require a List or Set.', 'medium'],
      ['A function inspects student = {"name": "Ali", "grade": 88} and checks for an optional "bonus" field.', 'Which expression avoids crashing when "bonus" is absent?', ['student["bonus"]', 'student.get("bonus", 0)', 'student.pop("bonus")', 'student[0]'], 1, 'get() safely defaults to 0.', 'medium']
    ],
    [
      ['Ordered, mutable Python collection written with square brackets [].', ['list'], 'List', 'Primary dynamic sequence container.', 'medium'],
      ['Ordered, immutable Python collection written with parentheses ().', ['tuple'], 'Tuple', 'Protects fixed multi-value records.', 'medium'],
      ['Unordered collection of unique elements supporting union and intersection.', ['set'], 'Set', 'Ideal for deduplication and membership checks.', 'medium'],
      ['Collection mapping unique immutable keys to values.', ['dictionary', 'dict'], 'Dictionary (dict)', 'Backed by a fast hash table.', 'medium'],
      ['Integer position locating an element inside a sequence starting from 0.', ['index'], 'Index', 'Supports positive and negative addressing.', 'medium'],
      ['Syntax [start:stop:step] extracting a subsequence without mutating the original.', ['slicing'], 'Slicing', 'Creates a shallow subsequence.', 'medium'],
      ['Property of an object whose contents can change in place after creation.', ['mutable'], 'Mutable', 'Applies to List, Dict, and Set.', 'hard'],
      ['Property of an object whose state cannot change after creation.', ['immutable'], 'Immutable', 'Applies to int, str, and Tuple.', 'hard'],
      ['List method adding a single element to the end.', ['append', 'append()'], 'append()', 'Runs in O(1) amortized time.', 'medium'],
      ['List method placing an item at a specific index and shifting later items.', ['insert', 'insert()'], 'insert()', 'Takes (index, value).', 'medium'],
      ['List method removing and returning the element at a given index.', ['pop', 'pop()'], 'pop()', 'Defaults to the last item.', 'medium'],
      ['List method removing the first occurrence of a given value.', ['remove', 'remove()'], 'remove()', 'Raises ValueError if absent.', 'medium'],
      ['String method breaking text into a list of substrings at a delimiter.', ['split', 'split()'], 'split()', 'Defaults to splitting on whitespace.', 'medium'],
      ['String method concatenating a list of strings with a separator.', ['join', 'join()'], 'join()', 'Inverse of split().', 'medium'],
      ['String method removing leading and trailing whitespace.', ['strip', 'strip()'], 'strip()', 'Essential for input sanitization.', 'medium'],
      ['Dictionary method returning a value safely or a fallback if the key is missing.', ['get', 'dict.get', 'get()'], 'dict.get()', 'Prevents KeyError.', 'medium'],
      ['Exception raised when accessing a sequence index beyond its bounds.', ['indexerror'], 'IndexError', 'Triggered by out-of-range indices.', 'medium'],
      ['Exception raised when indexing a missing key directly in a dictionary.', ['keyerror'], 'KeyError', 'Avoided via get() or in.', 'medium'],
      ['Two variables referencing the exact same mutable object in memory.', ['aliasing'], 'Aliasing', 'Solved by copy().', 'hard'],
      ['Concise single-line syntax for constructing a new list from an iterable.', ['list comprehension'], 'List Comprehension', 'Clean and Pythonic.', 'hard'],
      ['Method sorting a list in place and returning None.', ['sort', 'list.sort'], 'list.sort()', 'Modifies the original list.', 'hard'],
      ['Built-in function returning a new sorted list without altering the original.', ['sorted', 'sorted()'], 'sorted()', 'Preserves original order.', 'hard'],
      ['Underlying data structure mapping keys to memory buckets via a hash function.', ['hash table'], 'Hash Table', 'Powers Dictionary and Set O(1) lookup.', 'hard'],
      ['Counting backward from -1 to index items from the end of a sequence.', ['negative indexing'], 'Negative Indexing', 'Convenient tail access.', 'medium'],
      ['Grid of rows and columns represented as a list of lists.', ['2d matrix', '2d list', 'matrix'], '2D Matrix', 'Represents tables and image grids.', 'medium'],
      ['Set operation (&) returning elements common to both sets.', ['intersection'], 'Intersection', 'Finds shared items.', 'hard'],
      ['Set operation (|) combining all unique elements from two sets.', ['union'], 'Union', 'Merges sets without duplicates.', 'hard'],
      ['String method returning the index of a substring or -1 if not found.', ['find', 'find()'], 'find()', 'Non-throwing alternative to index().', 'hard'],
      ['Data representation pairing a unique identifier with associated content.', ['key-value pair', 'key-value pairs'], 'Key-Value Pairs', 'Core pattern of dictionaries and JSON.', 'medium'],
      ['Removing whitespace, duplicates, and case inconsistencies prior to analysis.', ['data cleaning'], 'Data Cleaning', 'Vital before ML training.', 'hard']
    ]
  )
};

// ============================================================================
// LANGUAGES TERM 1 - UNIT 2, LESSON 2: Search, Sorting & Big-O Complexity
// ============================================================================
const enT1U2L2: LessonData = {
  id: 'en_t1_u2_l2',
  unitId: 'en_t1_u2',
  termId: 'term1',
  track: 'languages',
  order: 2,
  title: 'Lesson 2: Search, Sorting & Big-O Complexity',
  subtitle: 'Linear vs Binary search, Bubble/Selection/Insertion/Merge sort, and time-space tradeoffs',
  estimatedMinutes: 45,
  studyQAs: [
    {
      id: 'qa_1',
      partLabel: 'Part 1 · Big-O Notation',
      question: 'What is Big-O notation and why not benchmark algorithms with a stopwatch alone?',
      answer: 'Wall-clock seconds depend on CPU speed and background load. Big-O measures how operation counts grow relative to input size n in the worst case: O(1) constant, O(log n) logarithmic, O(n) linear, O(n log n), and O(n²) quadratic.',
      keyTakeaway: 'Big-O captures algorithmic scalability independent of hardware.'
    },
    {
      id: 'qa_2',
      partLabel: 'Part 2 · Linear Search',
      question: 'How does Linear Search operate and when is it appropriate?',
      answer: 'Linear Search inspects elements sequentially from index 0 until finding the target or reaching the end. It works on unsorted data with O(1) extra space, but takes O(n) worst-case time.',
      keyTakeaway: 'Best for tiny lists or single searches on unsorted data.'
    },
    {
      id: 'qa_3',
      partLabel: 'Part 3 · Binary Search',
      question: 'What prerequisite does Binary Search require and why does it achieve O(log n)?',
      answer: 'Binary Search strictly requires a sorted array. It compares the target against the middle element and discards half of the remaining search space on every comparison.',
      keyTakeaway: 'Searching 1 million sorted items takes at most ~20 comparisons!',
      codeSnippet: 'mid = (low + high) // 2\nif arr[mid] == target: return mid'
    },
    {
      id: 'qa_4',
      partLabel: 'Part 4 · Bubble Sort',
      question: 'How does Bubble Sort work and what is its complexity?',
      answer: 'Repeatedly compares adjacent pairs and swaps out-of-order items so the largest values bubble to the end. Worst/average time is O(n²), improving to O(n) on already-sorted input when using an early-exit swapped flag.',
      keyTakeaway: 'Simple to understand, but too slow for large datasets.'
    },
    {
      id: 'qa_5',
      partLabel: 'Part 5 · Selection Sort',
      question: 'How does Selection Sort differ from Bubble Sort?',
      answer: 'Selection Sort scans the unsorted suffix for the minimum element and performs at most one swap per pass, minimizing memory writes, yet remains O(n²) across all input orders.',
      keyTakeaway: 'Minimizes swaps (at most n), unlike Bubble Sort.'
    },
    {
      id: 'qa_6',
      partLabel: 'Part 6 · Insertion Sort',
      question: 'Why does Insertion Sort shine on nearly sorted arrays?',
      answer: 'Insertion Sort inserts each item into its sorted prefix by shifting larger items right. When data is mostly sorted, few shifts occur, yielding near-linear O(n) performance.',
      keyTakeaway: 'Used inside hybrid industrial sorters like Timsort for small runs.'
    },
    {
      id: 'qa_7',
      partLabel: 'Part 7 · Merge Sort (Divide & Conquer)',
      question: 'How does Merge Sort apply Divide and Conquer?',
      answer: 'Recursively splits the list into halves down to single-element sublists, then merges sorted halves linearly. Guarantees O(n log n) worst-case time at the cost of O(n) auxiliary space.',
      keyTakeaway: 'Predictable O(n log n) performance even on adversarial inputs.'
    },
    {
      id: 'qa_8',
      partLabel: 'Part 8 · Space Complexity & Tradeoffs',
      question: 'What is the Time-Space Tradeoff in algorithm engineering?',
      answer: 'Space complexity measures auxiliary memory required. Engineers often trade extra memory (e.g., Hash Tables or Merge Sort buffers) to slash execution time from O(n²) or O(n) down to O(n log n) or O(1).',
      keyTakeaway: 'Great systems balance CPU latency against memory constraints.'
    }
  ],
  exercises: buildExercises(
    'en_t1_u2_l2',
    [
      ['What is the worst-case time complexity of Binary Search on n sorted items?', ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'], 2, 'Each comparison halves the remaining search space -> O(log n).', 'medium'],
      ['What strict prerequisite must hold before running Binary Search?', ['Positive integers only', 'The list must be sorted', 'Even length', 'No zeros'], 1, 'Discarding half the list is invalid without sorted order.', 'medium'],
      ['What time complexity describes accessing arr[5] directly by index?', ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'], 2, 'Direct offset addressing takes constant O(1) time.', 'medium'],
      ['Approximately how many comparisons does Binary Search need in the worst case for 1,024 sorted items?', ['512', '1024', '10 to 11', '100'], 2, 'log2(1024) = 10.', 'hard'],
      ['Which sorting algorithm splits into halves and merges them back in guaranteed O(n log n)?', ['Bubble Sort', 'Selection Sort', 'Merge Sort', 'Insertion Sort'], 2, 'Merge Sort guarantees O(n log n) via Divide and Conquer.', 'medium'],
      ['Order Big-O classes from fastest to slowest for huge n:', ['O(n^2) < O(n) < O(log n)', 'O(1) < O(log n) < O(n) < O(n log n) < O(n^2)', 'O(log n) < O(1) < O(n)', 'O(n) < O(log n) < O(1)'], 1, 'Constant beats logarithmic, linear, linearithmic, and quadratic.', 'hard'],
      ['After one full ascending pass of Bubble Sort on [9, 4, 7, 1], which value sits at the last index?', ['1', '4', '7', '9'], 3, 'Largest element 9 bubbles to the end on pass 1.', 'hard'],
      ['Which O(n^2) sort performs the fewest memory swaps?', ['Bubble Sort', 'Selection Sort', 'Merge Sort', 'Random Sort'], 1, 'Selection Sort executes at most one swap per outer pass.', 'hard'],
      ['Two nested loops each iterating n times yield what complexity?', ['O(2n)', 'O(n)', 'O(n^2)', 'O(log n)'], 2, 'n * n = O(n²).', 'medium'],
      ['Why skip Binary Search for a single search on an unsorted list?', ['Sorting costs O(n log n), which is slower than one O(n) Linear Search', 'Binary Search causes syntax errors', 'Sorting deletes items', 'Linear Search is O(1)'], 0, 'Sorting up front only pays off across repeated searches.', 'hard'],
      ['What auxiliary space complexity does standard Merge Sort require?', ['O(1)', 'O(n)', 'O(n^2)', 'O(log n)'], 1, 'Temporary merge buffers scale linearly with n.', 'hard'],
      ['When does Linear Search beat Binary Search?', ['Sorted millions', 'Small or unsorted lists searched once', 'Always', 'Text keys'], 1, 'Zero setup overhead on tiny/unsorted lists.', 'medium'],
      ['What is Insertion Sort time complexity on an already-sorted list?', ['O(n^2)', 'O(n)', 'O(log n)', 'O(1)'], 1, 'Zero shifts needed -> linear O(n).', 'hard'],
      ['In Binary Search with low=0 and high=9, what is mid?', ['5', '4', '4.5', '0'], 1, '(0 + 9) // 2 = 4.', 'medium'],
      ['Which paradigm splits a problem into subproblems and combines their solutions?', ['Greedy', 'Divide and Conquer', 'Brute Force', 'Backtracking'], 1, 'Powers Merge Sort and Binary Search.', 'medium'],
      ['In Bubble Sort, if an entire pass completes with zero swaps, what does it mean?', ['List is reversed', 'List is already sorted; stop early', 'Error occurred', 'All elements equal'], 1, 'No swaps means every adjacent pair is ordered.', 'medium'],
      ['If input n doubles from 1,000 to 2,000 on an O(n^2) algorithm, how much does runtime grow?', ['2x', '4x', '8x', 'Unchanged'], 1, '(2n)² = 4n² -> 4x slower.', 'hard'],
      ['What is the list [8, 3, 5, 2] after step 1 of ascending Selection Sort?', ['[3, 8, 5, 2]', '[2, 3, 5, 8]', '[2, 8, 5, 3]', '[3, 5, 2, 8]'], 1, 'Minimum value 2 swaps with index 0 (8) -> [2, 3, 5, 8].', 'hard'],
      ['Which operation runs in O(1) time?', ['Printing all items', 'Summing a list', 'Checking if n is even (n % 2 == 0)', 'Sorting a list'], 2, 'Single arithmetic check is constant time.', 'medium'],
      ['Simplify 3n² + 50n + 1000 in Big-O notation:', ['O(3n²)', 'O(n² + n)', 'O(n²)', 'O(1000)'], 2, 'Drop constants and lower-order terms -> O(n²).', 'hard'],
      ['In Binary Search, if arr[mid] > target, how are bounds updated?', ['Stop', 'high = mid - 1 to search left half', 'low = mid + 1', 'Switch to linear'], 1, 'Target must lie left of mid.', 'hard'],
      ['Why do large-scale AI pipelines prefer O(n log n) over O(n²) sorting?', ['Better colors', 'n² explodes astronomically at millions of records while n log n stays tractable', 'O(n²) fails in Python', 'Needs no input'], 1, 'At n=10^6, n²=10^12 vs n log n ≈ 2×10^7.', 'medium'],
      ['Which Python list operation takes O(n) rather than O(1)?', ['arr[0]', 'arr.append(5)', 'arr.insert(0, 5)', 'len(arr)'], 2, 'insert(0, 5) shifts all n elements.', 'hard'],
      ['What is a Stable Sort?', ['Never crashes', 'Preserves relative input order of equal-key items', 'Runs in O(1)', 'Sorts positives only'], 1, 'Critical for multi-column sorting.', 'hard'],
      ['Which pair of algorithms are both Stable Sorts?', ['Merge Sort and Insertion Sort', 'Unmodified Selection Sort', 'Random shuffle', 'None'], 0, 'Both preserve original tie order.', 'hard'],
      ['How many comparisons does Binary Search need to confirm absence in 16 sorted items?', ['16', '4 to 5', '8', '1'], 1, 'log2(16) = 4 halvings.', 'medium'],
      ['Trace pass 1 of ascending Bubble Sort on [3, 1, 4, 2]:', ['[1, 3, 2, 4]', '[1, 2, 3, 4]', '[3, 1, 2, 4]', '[4, 3, 2, 1]'], 0, '3>1 swaps -> [1,3,4,2]; 3<4 stays; 4>2 swaps -> [1,3,2,4].', 'hard'],
      ['How do O(n) and O(2n) compare in Big-O analysis?', ['O(2n) is different class', 'Both simplify to O(n) linear growth', 'O(2n) is quadratic', 'O(n) is constant'], 1, 'Constant factors are dropped in asymptotic Big-O.', 'medium'],
      ['Which search inspects index 0, 1, 2... sequentially?', ['Binary Search', 'Linear Search', 'Hash Search', 'Tree Search'], 1, 'Sequential scanning defines Linear Search.', 'medium'],
      ['What does Time-Space Tradeoff mean?', ['Dimming screen', 'Spending extra memory (like lookup tables) to speed up execution time', 'Deleting old code', 'Lowering CPU clock'], 1, 'Fundamental engineering balance.', 'medium']
    ],
    [
      ['Why is Big-O analysis more reliable than timing code with a stopwatch?', ['hardware', 'cpu', 'growth', 'input'], 'Stopwatch timing varies with CPU hardware and system load, whereas Big-O measures asymptotic step growth as input size n scales.', 'Hardware-independent comparison.', 'medium'],
      ['Compare Linear Search and Binary Search across preconditions, Big-O, and use cases.', ['linear', 'binary', 'sorted', 'logarithmic'], 'Linear Search works on unsorted data in O(n) for small/one-off lookups; Binary Search requires sorted data and achieves O(log n) for large repeated queries.', 'Sorting prerequisite determines choice.', 'medium'],
      ['Explain how Bubble Sort operates and why it bears that name.', ['adjacent', 'swap', 'largest', 'end'], 'Compares adjacent pairs and swaps out-of-order items so larger values progressively bubble toward the end of the array.', 'O(n²) worst case.', 'medium'],
      ['Explain how Merge Sort achieves O(n log n) and describe its memory cost.', ['divide', 'split', 'merge', 'memory'], 'Splits arrays recursively into halves (log n levels) and merges them linearly (n work per level), requiring O(n) extra memory for merge buffers.', 'Time-space tradeoff in action.', 'hard'],
      ['When does Insertion Sort outperform Bubble Sort and Selection Sort?', ['nearly sorted', 'shift', 'linear', 'small'], 'On small or nearly sorted inputs, Insertion Sort stops shifting early and approaches O(n), whereas Selection Sort remains O(n²).', 'Adaptive to existing order.', 'hard'],
      ['Explain the Time-Space Tradeoff with a concrete data-structure example.', ['time', 'space', 'hash', 'speed'], 'Using a Hash Table/Dictionary consumes extra RAM for hash buckets in exchange for slashing search latency from O(n) to O(1).', 'Core optimization principle.', 'hard'],
      ['Simplify T(n) = 5n² + 120n + 900 in Big-O and justify why terms are dropped.', ['dominant', 'constants', 'drop', 'n2'], 'Simplifies to O(n²) because constants and lower-order terms become negligible relative to n² as n grows very large.', 'Asymptotic dominance.', 'medium'],
      ['How do you compute mid safely and avoid infinite loops in Binary Search?', ['integer', 'mid', 'low', 'high'], 'Use integer floor division (low + high) // 2 and strictly update low = mid + 1 or high = mid - 1 so bounds shrink every iteration.', 'Prevents boundary stalls.', 'hard'],
      ['Define Stable Sorting and explain when stability matters.', ['relative order', 'equal', 'stable'], 'Stable sorting preserves original order of equal keys, crucial when sorting records sequentially by multiple fields (e.g., name then grade).', 'Maintains secondary sort order.', 'hard'],
      ['Contrast searching 1 million sorted items with Linear Search vs Binary Search.', ['million', 'twenty', 'half'], 'Linear Search checks up to 1,000,000 items; Binary Search needs at most ~20 comparisons by halving the space each step.', 'Demonstrates power of O(log n).', 'medium']
    ],
    [
      ['An e-commerce app runs Binary Search directly on 500,000 unsorted products.', 'What failure occurs?', ['Runs fast in O(log n)', 'Fails to find existing products because the array is unsorted', 'SyntaxError', 'Deletes half the items'], 1, 'Binary Search assumption of sorted order is violated.', 'medium'],
      ['A leaderboard was sorted alphabetically, then sorted by score using Selection Sort, scrambling alphabetical order among tied players.', 'Which property was missing?', ['Logarithmic time', 'Stability (Stable Sort)', 'Negative indexing', 'Recursion'], 1, 'Standard Selection Sort is unstable across equal keys.', 'hard'],
      ['A sort took 0.05s on 1,000 items and 5.0s on 10,000 items.', 'Which complexity best explains this 100x jump for 10x data?', ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], 2, '10² = 100x runtime growth indicates O(n²).', 'hard'],
      ['A real-time system holds 10M user IDs with rare additions and 50,000 lookups/sec.', 'Which lookup strategy is optimal?', ['Unsorted list + Linear Search', 'Hash Set/Dict (O(1)) or sorted array + Binary Search (O(log n))', 'Bubble Sort per query', 'Random shuffle'], 1, 'High query frequency demands O(1) or O(log n).', 'hard'],
      ['A student wrote while low < high instead of while low <= high in Binary Search and missed targets at the final remaining index.', 'Why did it fail?', ['When low == high, one unchecked element remains and < exits prematurely', 'high is negative', 'mid is float', 'List is short'], 0, 'Equality low == high must still be inspected.', 'hard']
    ],
    [
      ['Mathematical notation describing worst-case runtime growth relative to input size n.', ['big-o', 'big o'], 'Big-O Notation', 'Standard measure of algorithmic scalability.', 'medium'],
      ['Search checking elements sequentially from start to end.', ['linear search'], 'Linear Search', 'O(n) worst-case; works on unsorted data.', 'medium'],
      ['Search halving a sorted array on each comparison.', ['binary search'], 'Binary Search', 'O(log n) worst-case; requires sorted input.', 'medium'],
      ['Analysis focusing on the maximum steps an algorithm can take for size n.', ['worst case'], 'Worst Case', 'Provides upper-bound performance guarantees.', 'medium'],
      ['Runtime complexity independent of input size.', ['o(1)', 'constant time'], 'O(1) Constant Time', 'Direct index or hash lookup.', 'medium'],
      ['Runtime growing proportionally to log2(n) via repeated halving.', ['o(log n)', 'logarithmic time'], 'O(log n) Logarithmic Time', 'Hallmark of Binary Search.', 'medium'],
      ['Runtime scaling directly in proportion to n.', ['o(n)', 'linear time'], 'O(n) Linear Time', 'Single pass over data.', 'medium'],
      ['Runtime scaling with n squared, typical of nested loops over data.', ['o(n^2)', 'o(n2)', 'quadratic time'], 'O(n²) Quadratic Time', 'Slow on large inputs.', 'medium'],
      ['Sorting algorithm repeatedly swapping out-of-order adjacent pairs.', ['bubble sort'], 'Bubble Sort', 'Simple educational O(n²) sort.', 'medium'],
      ['Sorting algorithm selecting the minimum unsorted item per pass for a single swap.', ['selection sort'], 'Selection Sort', 'Minimizes total swaps.', 'medium'],
      ['Sorting algorithm inserting each item into its position in the sorted prefix.', ['insertion sort'], 'Insertion Sort', 'O(n) on nearly sorted inputs.', 'medium'],
      ['Divide-and-conquer sort splitting halves and merging in O(n log n).', ['merge sort'], 'Merge Sort', 'Guaranteed O(n log n) with O(n) extra space.', 'medium'],
      ['Algorithm paradigm splitting a problem recursively and combining sub-results.', ['divide and conquer'], 'Divide and Conquer', 'Powers Merge Sort and Binary Search.', 'medium'],
      ['Amount of working memory an algorithm requires relative to input size.', ['space complexity'], 'Space Complexity', 'Measured in Big-O.', 'medium'],
      ['Design balance spending extra memory to reduce execution time.', ['time-space tradeoff'], 'Time-Space Tradeoff', 'Guides data structure selection.', 'hard'],
      ['Sorting property preserving initial order of equal-valued items.', ['stable sort'], 'Stable Sort', 'Satisfied by Merge and Insertion Sort.', 'hard'],
      ['Sorting within the original array using O(1) auxiliary memory.', ['in-place', 'in-place sort'], 'In-Place Sort', 'Avoids extra allocation.', 'hard'],
      ['Middle index evaluated in each Binary Search step.', ['mid', 'middle element'], 'Midpoint (Mid)', 'Computed via (low + high) // 2.', 'medium'],
      ['Upper boundary index of the active Binary Search window.', ['high'], 'High Bound', 'Moves to mid - 1 when target is smaller.', 'medium'],
      ['Lower boundary index of the active Binary Search window.', ['low'], 'Low Bound', 'Moves to mid + 1 when target is larger.', 'medium'],
      ['Optimal input scenario yielding minimal runtime (e.g., target at index 0).', ['best case'], 'Best Case', 'O(1) for Linear Search at index 0.', 'medium'],
      ['Boolean tracker halting Bubble Sort early if a pass makes zero swaps.', ['swapped flag', 'flag'], 'Swapped Flag', 'Enables O(n) best-case Bubble Sort.', 'hard'],
      ['Prefix portion already ordered during an iterative sorting algorithm.', ['sorted subarray'], 'Sorted Subarray', 'Grows by one item per pass.', 'hard'],
      ['O(1) lookup technique mapping keys via a hash function.', ['hashing', 'hash search'], 'Hashing', 'Underpins Python dictionaries and sets.', 'hard'],
      ['Number of comparisons Linear Search makes when an item is absent.', ['n'], 'n Comparisons', 'Must inspect all n elements.', 'medium'],
      ['Exchanging positions of two elements in an array.', ['swap'], 'Swap', 'Written cleanly in Python as a, b = b, a.', 'medium'],
      ['Combining two sorted subarrays into one sorted array in O(n).', ['merge'], 'Merge', 'Core step of Merge Sort.', 'medium'],
      ['Behavior of a runtime function as input size approaches infinity.', ['asymptotic growth'], 'Asymptotic Growth', 'Basis for dropping constants in Big-O.', 'hard'],
      ['Exhaustively testing every candidate solution without pruning.', ['brute force'], 'Brute Force', 'Often exponential or quadratic.', 'hard'],
      ['Complexity class bounded by a polynomial like n² or n³.', ['polynomial time'], 'Polynomial Time', 'Generally considered tractable vs exponential.', 'hard']
    ]
  )
};

const enT1U2Bank = buildUnitBank(
  'en_t1_u2',
  [enT1U2L1, enT1U2L2],
  [
    ['Evaluate: d = {"ai": 90, "prog": 85}\nd.update({"ai": 98})\nprint(d["ai"])', ['90', '98', '188', 'Error'], 1, 'update() overwrites existing key "ai" with 98.', 'medium'],
    ['Which sort guarantees O(n log n) in the worst case?', ['Bubble Sort', 'Selection Sort', 'Merge Sort', 'Insertion Sort'], 2, 'Merge Sort guarantees O(n log n) always.', 'medium'],
    ['Evaluate: nums = [1, 2, 3, 4]\nprint(nums[-3:-1])', ['[2, 3]', '[1, 2, 3]', '[3, 4]', '[2, 3, 4]'], 0, 'Index -3 is 2, -1 is 4 (excluded) -> [2, 3].', 'hard'],
    ['If Binary Search needs at most 14 comparisons, what is the max list size?', ['140', '16,384', '1,000', '100'], 1, '2^14 = 16,384.', 'hard'],
    ['Which creates a new sorted list without altering the original?', ['list.sort()', 'sorted(list)', 'list.reverse()', 'list.copy()'], 1, 'sorted() preserves the input list.', 'medium'],
    ['How many items are in set("intelligence")?', ['12', '7', '8', '9'], 1, 'Unique characters: i, n, t, e, l, g, c = 7.', 'hard'],
    ['What is the average complexity of (k in my_dict)?', ['O(n)', 'O(n^2)', 'O(1)', 'O(log n)'], 2, 'Hash table lookup is O(1).', 'medium'],
    ['What happens on: x = (10, 20, 30)\nx[1] = 50?', ['(10, 50, 30)', 'TypeError because Tuples are immutable', '[10, 50, 30]', 'None'], 1, 'Tuples forbid item reassignment.', 'medium'],
    ['When does Insertion Sort approach O(n)?', ['Reversed input', 'Sorted or nearly sorted input', 'Negative numbers', 'Never'], 1, 'Minimal shifting on nearly sorted arrays.', 'hard'],
    ['Evaluate: text = "AI-ML-DL"\nprint("-".join(text.split("-")[:2]))', ['"AI-ML"', '"AI-ML-DL"', '"ML-DL"', '["AI", "ML"]'], 0, 'Splits to 3, slices first 2, joins with "-".', 'hard']
  ],
  [
    ['Design a data-structure plan for a library lookup by ISBN with a duplicate-free inspection queue.', ['dict', 'set', 'lookup', 'duplicate'], 'Use a Dictionary mapping ISBN -> book details for O(1) lookup, and a Set for the duplicate-free inspection queue.', 'Right container per job maximizes speed.', 'hard'],
    ['Explain why Insertion Sort can beat Merge Sort on a tiny 15-element array.', ['small', 'overhead', 'memory', 'recursion'], 'Recursion and temporary array allocation overhead in Merge Sort outweighs the tiny quadratic cost of Insertion Sort on 15 items.', 'Hidden constant factors matter for small n.', 'hard'],
    ['Contrast In-Place mutation vs returning a new copy, with examples.', ['in-place', 'copy', 'sort', 'sorted'], 'In-place saves memory by overwriting (arr.sort()), whereas returning a copy preserves original data (sorted(arr) or arr.copy()).', 'Protects reference data when needed.', 'medium'],
    ['Explain how negative indexing and slicing streamline Python string handling.', ['negative', 'slice', 'reverse', 'end'], 'Allows reading suffixes without len(), reversing with [::-1], and extracting substrings concisely.', 'Reduces boilerplate loops.', 'medium'],
    ['Compare how input order (sorted, random, reversed) affects Insertion Sort vs Merge Sort.', ['sorted', 'reversed', 'consistent'], 'Insertion Sort ranges from O(n) on sorted to O(n²) on reversed; Merge Sort stays O(n log n) across all orders.', 'Predictable performance.', 'hard']
  ],
  [
    ['A chat filter scans 10,000 banned words using a list and linear loop on every message.', 'How do you upgrade lookup from O(n) to O(1)?', ['Convert to Tuple', 'Convert banned words to a Set and use the "in" operator', 'Use Bubble Sort', 'Use split()'], 1, 'Hash Set membership runs in O(1).', 'hard'],
    ['A developer wrote sorted_list = scores.sort() and printed sorted_list[0].', 'What error occurs?', ['Prints highest score', 'TypeError because sort() returns None and None[0] fails', 'Prints 0', 'Prints lowest score'], 1, 'Use sorted(scores) to get a returned list.', 'hard'],
    ['To check if "Omar" exists in a students dictionary without raising KeyError:', 'Which check is safest?', ['students["Omar"]', 'if "Omar" in students:', 'students.sort()', 'students.append("Omar")'], 1, '"in" tests dictionary keys safely in O(1).', 'medium'],
    ['An AI tokenizer receives [" AI ", "ai", "ML "].', 'What pipeline yields clean lowercase unique tokens?', ['strip(), lower(), then set()', 'sort() only', 'pop() then append()', 'Cast to Tuple'], 0, 'Stripping and lowercasing before set() merges " AI " and "ai".', 'hard'],
    ['Binary Search runs on 64 items for a target smaller than the smallest element.', 'How many times is high updated before low <= high breaks?', ['1', 'About 6 times (log2 64)', '64', 'Never'], 1, '64 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1 -> 0.', 'hard']
  ],
  [
    ['Arranging elements in ascending or descending order.', ['sorting'], 'Sorting', 'Enables Binary Search.', 'medium'],
    ['Membership operator testing presence in a list, set, or dict keys.', ['in'], 'in Operator', 'Returns boolean True/False.', 'medium'],
    ['Built-in constructor removing duplicates from a sequence.', ['set', 'set()'], 'set()', 'Deduplicates via hashing.', 'medium'],
    ['Creating an independent list copy without sharing memory references.', ['copy', 'copy()', 'shallow copy'], 'copy()', 'Prevents aliasing bugs.', 'hard'],
    ['Dictionary method yielding (key, value) pairs for iteration.', ['items', 'dict.items', 'items()'], 'dict.items()', 'Unpacks keys and values together.', 'medium'],
    ['Halving search algorithm running in O(log n) on sorted data.', ['binary search'], 'Binary Search', 'Eliminates half the range per step.', 'medium'],
    ['Extra memory complexity required by Merge Sort.', ['o(n)'], 'O(n)', 'Used for merge buffers.', 'hard'],
    ['Integer midpoint formula in Binary Search.', ['(low + high) // 2', 'mid'], '(low + high) // 2', 'Produces valid integer index.', 'medium'],
    ['Immutable sequence suitable as a composite dictionary key.', ['tuple'], 'Tuple', 'Hashable when elements are immutable.', 'hard'],
    ['Repeatedly dividing a search interval into two equal halves.', ['bisection', 'halving'], 'Bisection', 'Core mechanism of O(log n) search.', 'hard']
  ]
);

export const LANGUAGES_TERM1_UNITS: UnitData[] = [
  {
    id: 'en_t1_u1',
    termId: 'term1',
    track: 'languages',
    order: 1,
    title: 'Unit 1: Programming Foundations & Algorithmic Thinking',
    subtitle: 'Algorithms, flowcharts, variables, conditionals, loops, and modular functions',
    lessons: [enT1U1L1, enT1U1L2],
    unitBank: enT1U1Bank,
  },
  {
    id: 'en_t1_u2',
    termId: 'term1',
    track: 'languages',
    order: 2,
    title: 'Unit 2: Data Structures & Algorithm Complexity',
    subtitle: 'Lists, strings, tuples, sets, dictionaries, search, sorting, and Big-O',
    lessons: [enT1U2L1, enT1U2L2],
    unitBank: enT1U2Bank,
  },
];

export const LANGUAGES_TERM1_CURRICULUM: TermCurriculum = {
  termId: 'term1',
  track: 'languages',
  title: 'Term 1 — Programming Foundations & Data Structures',
  subtitle: 'Programming & Artificial Intelligence Curriculum (Languages Track)',
  units: LANGUAGES_TERM1_UNITS,
};
