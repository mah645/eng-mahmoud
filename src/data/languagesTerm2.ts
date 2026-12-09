import { LessonData, TermCurriculum, UnitData } from '../types';
import { buildExercises, buildUnitBank } from './curriculumHelpers';

// ============================================================================
// LANGUAGES TERM 2 - UNIT 3, LESSON 1: AI Foundations, Agents & Search
// ============================================================================
const enT2U1L1: LessonData = {
  id: 'en_t2_u1_l1',
  unitId: 'en_t2_u1',
  termId: 'term2',
  track: 'languages',
  order: 1,
  title: 'Lesson 1: AI Foundations, Intelligent Agents & Search',
  subtitle: 'Narrow vs General AI, Turing Test, PEAS agents, BFS/DFS, A* search & Expert Systems',
  estimatedMinutes: 40,
  studyQAs: [
    {
      id: 'qa_1',
      partLabel: 'Part 1 · Defining AI & Its Levels',
      question: 'What is Artificial Intelligence and how does Narrow AI differ from AGI?',
      answer: 'AI builds systems capable of tasks associated with human intelligence like reasoning and learning. Narrow AI (ANI) excels at one specific task (translation, chess), whereas Artificial General Intelligence (AGI) is theoretical human-level versatility across domains.',
      keyTakeaway: 'Every real-world deployed AI system today belongs to Narrow AI.'
    },
    {
      id: 'qa_2',
      partLabel: 'Part 2 · The Turing Test',
      question: 'How does the Turing Test evaluate machine intelligence?',
      answer: 'Proposed by Alan Turing (1950): a human judge conducts text conversations with a hidden human and a hidden machine. If the judge cannot reliably identify the machine, it passes.',
      keyTakeaway: 'Measures conversational indistinguishability rather than internal consciousness.'
    },
    {
      id: 'qa_3',
      partLabel: 'Part 3 · Intelligent Agents & PEAS',
      question: 'What are the four components of the PEAS agent framework?',
      answer: 'An agent perceives its Environment (E) through Sensors (S) and acts via Actuators (A) to maximize a Performance Measure (P).',
      keyTakeaway: 'Higher sensor fidelity and rational policies drive stronger agent performance.'
    },
    {
      id: 'qa_4',
      partLabel: 'Part 4 · Environment Classification',
      question: 'How do Fully vs Partially Observable and Deterministic vs Stochastic environments differ?',
      answer: 'Fully observable environments reveal the complete state (e.g., Chess); partially observable ones hide details (foggy driving). Deterministic environments have predictable next states, unlike stochastic ones with randomness.',
      keyTakeaway: 'Environment properties dictate agent memory and planning needs.'
    },
    {
      id: 'qa_5',
      partLabel: 'Part 5 · State Space & Uninformed Search (BFS vs DFS)',
      question: 'How do Breadth-First Search (BFS) and Depth-First Search (DFS) compare?',
      answer: 'BFS explores level-by-level using a Queue (FIFO), guaranteeing the shortest unweighted path at higher memory cost. DFS dives down one branch using a Stack (LIFO), saving memory without guaranteeing shortest paths.',
      keyTakeaway: 'BFS guarantees shortest path steps; DFS saves memory on deep trees.'
    },
    {
      id: 'qa_6',
      partLabel: 'Part 6 · Informed Search & A*',
      question: 'What is a Heuristic h(n) and how does A* compute node priority?',
      answer: 'A heuristic h(n) estimates remaining cost from node n to the goal. A* combines actual path cost g(n) and heuristic estimate h(n) via f(n) = g(n) + h(n), finding optimal paths whenever h(n) is admissible (never overestimates).',
      keyTakeaway: 'A* balances past cost and future estimate to find optimal paths quickly.',
      codeSnippet: 'f(n) = g(n) + h(n)  # Actual cost + Heuristic estimate'
    },
    {
      id: 'qa_7',
      partLabel: 'Part 7 · Expert Systems',
      question: 'What are the core components of a rule-based Expert System?',
      answer: 'A Knowledge Base storing domain facts and IF-THEN rules, an Inference Engine applying Forward or Backward Chaining, and an Explanation Facility / UI.',
      keyTakeaway: 'Separating rules from the inference engine simplifies domain updates.'
    },
    {
      id: 'qa_8',
      partLabel: 'Part 8 · Traditional Programming vs AI',
      question: 'How does traditional rule coding differ conceptually from learning-based AI?',
      answer: 'Traditional programming takes human-written rules + data to produce answers; Machine Learning takes data + answers to infer the rules/models automatically.',
      keyTakeaway: 'AI learns patterns directly when explicit rules are too complex to hand-code.'
    }
  ],
  exercises: buildExercises(
    'en_t2_u1_l1',
    [
      ['Which AI category covers specialized tools like face recognition or chess engines?', ['AGI', 'Narrow AI (ANI)', 'ASI', 'Biological AI'], 1, 'Deployed systems specialize in single domains -> Narrow AI.', 'medium'],
      ['In PEAS for a self-driving car, cameras and LiDAR are:', ['Actuators', 'Sensors', 'Performance', 'Environment'], 1, 'They perceive external environment inputs -> Sensors.', 'medium'],
      ['Which uninformed search guarantees the fewest steps in an unweighted graph?', ['DFS', 'BFS', 'Hill Climbing', 'Random Walk'], 1, 'BFS explores level-by-level, hitting shallowest goals first.', 'medium'],
      ['What is the A* evaluation formula?', ['f(n) = g(n) - h(n)', 'f(n) = g(n) + h(n)', 'f(n) = g(n) * h(n)', 'f(n) = h(n) / g(n)'], 1, 'Actual cost g(n) plus heuristic estimate h(n).', 'medium'],
      ['Which data structure powers Breadth-First Search (BFS)?', ['Stack', 'Queue (FIFO)', 'Set', 'Dictionary'], 1, 'Queue preserves level-order traversal.', 'hard'],
      ['How is a Chess environment classified?', ['Partially observable & stochastic', 'Fully observable & deterministic', 'Continuous & random', 'Unpredictable'], 1, 'Both players see the full board and moves determine the next state.', 'hard'],
      ['Which Expert System module derives conclusions from IF-THEN rules?', ['SQL DB', 'Inference Engine', 'Compiler', 'Neural Layer'], 1, 'The Inference Engine applies chaining logic.', 'medium'],
      ['Which structure powers Depth-First Search (DFS)?', ['Queue', 'Stack (LIFO)', 'Hash Table', 'Heap'], 1, 'Stack or recursion dives deep first.', 'hard'],
      ['Who proposed the 1950 conversational imitation test?', ['John McCarthy', 'Alan Turing', 'Geoffrey Hinton', 'Ada Lovelace'], 1, 'Alan Turing introduced the Turing Test.', 'medium'],
      ['Why are BFS and DFS called Uninformed Search?', ['They fail', 'They have no heuristic estimate of goal distance', 'They delete nodes', 'They pick randomly'], 1, 'Uninformed search explores structure blindly without h(n).', 'hard'],
      ['When is heuristic h(n) Admissible for A*?', ['Overestimates cost', 'Never overestimates true remaining cost to the goal', 'Equals infinity', 'Is negative'], 1, 'Non-overestimation guarantees A* optimality.', 'hard'],
      ['Starting from known symptoms to deduce a medical diagnosis uses:', ['Forward Chaining', 'Backward Chaining', 'Bubble Sort', 'Binary Search'], 0, 'Data-driven reasoning moves forward from facts to conclusions.', 'hard'],
      ['How does a Simple Reflex Agent differ from a Goal-based Agent?', ['Reflex reacts only to current percepts without considering future consequences', 'No difference', 'Reflex is always slower', 'Goal-based lacks sensors'], 0, 'Goal-based agents evaluate actions against future target states.', 'hard'],
      ['Which item is an Actuator on a warehouse robot?', ['Thermal sensor', 'Motors and robotic gripper arms', 'Camera', 'Microphone'], 1, 'Actuators execute physical actions on the environment.', 'medium'],
      ['How does AI contrast with a conventional invoicing program?', ['Conventional uses fixed explicit rules; AI reasons, searches, or learns patterns', 'AI needs no power', 'Conventional is smarter', 'Both are random'], 0, 'AI adapts or searches complex spaces beyond fixed formulas.', 'medium'],
      ['Which search generally consumes more RAM on wide branching trees?', ['DFS', 'BFS', 'Hill Climbing', 'Binary Search'], 1, 'BFS stores an entire frontier level in its queue.', 'hard'],
      ['What is a core flaw of Hill Climbing search?', ['Lacks h(n)', 'Can get trapped in a suboptimal Local Maximum', 'Too much RAM', 'Needs sorting'], 1, 'Greedy local steps cannot cross valleys to higher global peaks.', 'hard'],
      ['Which heuristic is always admissible on a 2D map?', ['Euclidean straight-line distance', 'Double actual road length', 'Total city streets', 'Random constant'], 0, 'Straight-line distance never exceeds actual road travel.', 'hard'],
      ['What does Agent Rationality mean?', ['Having emotions', 'Choosing actions that maximize expected performance given percepts and knowledge', 'Speaking fluently', 'Never making mistakes'], 1, 'Rationality optimizes expected outcomes under available evidence.', 'hard'],
      ['Who coined the term "Artificial Intelligence" at the 1956 Dartmouth Conference?', ['Alan Turing', 'John McCarthy', 'Ada Lovelace', 'Guido van Rossum'], 1, 'John McCarthy coined the term in 1956.', 'medium'],
      ['In PEAS for a delivery drone, what does E represent?', ['Camera', 'Sky, wind, buildings, and weather (Environment)', 'Delivery speed', 'Propellers'], 1, 'E stands for Environment.', 'medium'],
      ['When is an environment Dynamic?', ['Frozen while agent thinks', 'Changes continuously while the agent deliberates (e.g., traffic)', 'Empty', '2D only'], 1, 'Dynamic environments evolve independently over time.', 'hard'],
      ['What characterizes Backward Chaining?', ['Starts from a target hypothesis and searches backward for supporting facts', 'Prints random rules', 'Skips Knowledge Base', 'Deletes facts'], 0, 'Goal-driven backward verification.', 'hard'],
      ['Which is a Competitive Multi-Agent environment?', ['Calculator', 'Two AI engines playing Chess', 'Single spellchecker', 'Wall clock'], 1, 'Each agent maximizes score against an opponent.', 'medium'],
      ['Which uninformed search finds the lowest-cost path when edge weights vary?', ['DFS', 'Uniform Cost Search (UCS)', 'Stack Search', 'Random Search'], 1, 'UCS expands the lowest cumulative path cost g(n).', 'hard'],
      ['What does g(n) represent in A*?', ['Estimated remaining cost', 'Actual known path cost from start to node n', 'Total tree nodes', 'Error rate'], 1, 'g(n) is past cost; h(n) is future estimate.', 'medium'],
      ['Why does Narrow AI fail outside its training domain?', ['Lacks general cross-domain reasoning beyond its narrow task', 'Code erases itself', 'Uses no RAM', 'Slow Wi-Fi'], 0, 'Narrow AI does not generalize autonomously across unrelated tasks.', 'medium'],
      ['Why include an Explanation Facility in a medical Expert System?', ['Decoration', 'So clinicians understand and trust the logical reasoning behind diagnoses', 'Larger file size', 'Hide rules'], 1, 'Transparency is essential in high-stakes medicine.', 'medium'],
      ['In a huge tree of depth 1000 where the goal sits at depth 2, which finds it much faster?', ['DFS', 'BFS', 'Random', 'Bubble Sort'], 1, 'BFS checks depths 1 and 2 immediately without diving to 1000.', 'hard'],
      ['How do better sensors impact an Intelligent Agent?', ['Worse decisions', 'Clearer perception reduces uncertainty and yields better decisions', 'No impact', 'Always breaks'], 1, 'Accurate percepts improve rational action selection.', 'medium']
    ],
    [
      ['Compare Narrow AI (ANI) and Artificial General Intelligence (AGI) with examples.', ['narrow', 'general', 'specific', 'human'], 'Narrow AI excels at a single defined task like translation or spam filtering, whereas AGI refers to hypothetical human-level adaptability across all cognitive domains.', 'Clarifies present capability vs long-term research.', 'medium'],
      ['Design a PEAS breakdown for an autonomous package-delivery drone.', ['performance', 'environment', 'actuators', 'sensors'], 'Performance: safe on-time delivery & battery efficiency; Environment: airspace, wind, buildings; Actuators: rotors & cargo release; Sensors: GPS, cameras, barometer.', 'PEAS frames agent architecture.', 'medium'],
      ['Compare BFS and DFS regarding data structure, memory usage, and shortest-path guarantees.', ['queue', 'stack', 'memory', 'shortest'], 'BFS uses a Queue, takes higher memory per level, and guarantees shortest unweighted paths; DFS uses a Stack, uses far less memory on deep trees, but may return longer paths.', 'Choice depends on depth and optimality needs.', 'hard'],
      ['Explain how A* combines g(n) and h(n) and why admissibility matters.', ['actual', 'heuristic', 'cost', 'optimal'], 'f(n) = g(n) + h(n) balances known path cost with goal-directed guidance; admissibility ensures h(n) never overestimates, preserving optimality.', 'Combines optimality and speed.', 'hard'],
      ['Describe the Turing Test and identify one major limitation.', ['judge', 'conversation', 'imitation', 'understanding'], 'A human judge chats with a hidden human and machine; passing means being indistinguishable. A limitation is testing linguistic mimicry rather than true comprehension or reasoning.', 'Historic milestone with philosophical limits.', 'hard'],
      ['Contrast Traditional Programming with Machine Learning in terms of inputs and outputs.', ['rules', 'data', 'patterns', 'outputs'], 'Traditional programming combines explicit rules + data to output answers; ML combines data + known answers to learn the rules/model automatically.', 'Enables solving tasks too complex for manual rules.', 'medium'],
      ['Explain the roles of the Knowledge Base and Inference Engine in an Expert System.', ['knowledge', 'inference', 'rules', 'facts'], 'The Knowledge Base stores facts and IF-THEN rules; the Inference Engine applies logical chaining to derive new conclusions.', 'Separates domain knowledge from reasoning logic.', 'medium'],
      ['What is a Partially Observable environment and how do agents cope with it?', ['hidden', 'memory', 'estimate', 'sensors'], 'Sensors cannot see the full state (e.g., hidden cards or fog); agents maintain internal state memory to track history and estimate hidden variables.', 'Internal models compensate for blind spots.', 'hard'],
      ['Explain why Hill Climbing gets stuck in Local Maxima.', ['local', 'global', 'neighbor', 'peak'], 'It only moves to immediately better neighbors, halting at a small local peak when surrounding moves dip before reaching a higher global peak.', 'Solved via random restarts or simulated annealing.', 'hard'],
      ['Distinguish Forward Chaining from Backward Chaining in Expert Systems.', ['forward', 'backward', 'facts', 'goal'], 'Forward Chaining reasons from known facts to derived conclusions; Backward Chaining starts with a goal/hypothesis and checks backward for supporting evidence.', 'Complementary inference strategies.', 'hard']
    ],
    [
      ['A cleaning robot built as a memoryless Simple Reflex Agent vacuums dust if seen, else moves randomly, inside a dark room with blind corners.', 'What failure arises?', ['Cleans twice as fast', 'Repeats useless loops in already-clean areas because it lacks memory of visited cells', 'Becomes AGI', 'Boosts suction'], 0, 'Partially observable spaces require internal memory to avoid looping.', 'hard'],
      ['In a maze solver, A* is given a heuristic h(n) equal to 3x the true remaining distance to speed up search.', 'What is the consequence?', ['Still guarantees optimal path', 'Searches faster but loses Admissibility and may return a suboptimal path', 'Turns into BFS', 'Crashes'], 1, 'Overestimating h(n) breaks A* optimality guarantees.', 'hard'],
      ['A GPS router evaluates two candidate nodes: Node A (g=10, h=5) and Node B (g=6, h=7).', 'Which node does A* expand first?', ['Node A (f=15)', 'Node B because f(B) = 6 + 7 = 13 < 15', 'Node A because g is larger', 'Randomly'], 1, 'A* expands lowest f(n) = g(n) + h(n).', 'medium'],
      ['Medical rules: R1 (High vibration -> Inspect turbine); R2 (Inspect turbine & temp > 900 -> Emergency shutdown). Facts: High vibration, temp = 950.', 'Using Forward Chaining, what concludes?', ['No rules fire', 'R1 derives Inspect turbine, triggering R2 for Emergency shutdown', 'Stops at R1', 'Needs Backward Chaining'], 1, 'Forward chaining cascades R1 into R2.', 'hard'],
      ['In a tree of infinite depth with a goal at depth 3, a developer runs standard DFS.', 'What risk occurs?', ['Out of RAM immediately', 'DFS can plunge down an infinite/deep wrong branch and never reach depth 3', 'Visits zero nodes', 'Finds it in 1 step'], 1, 'Use BFS or Iterative Deepening DFS.', 'hard']
    ],
    [
      ['Computing field simulating human cognitive abilities like learning and reasoning.', ['artificial intelligence', 'ai'], 'Artificial Intelligence (AI)', 'Broad discipline of intelligent systems.', 'medium'],
      ['AI specialized in performing one well-defined task.', ['narrow ai', 'ani', 'weak ai'], 'Narrow AI (ANI)', 'Encompasses current practical AI.', 'medium'],
      ['Hypothetical AI matching broad human-level intelligence across domains.', ['agi', 'artificial general intelligence'], 'Artificial General Intelligence (AGI)', 'Long-term AI research goal.', 'medium'],
      ['1950 test assessing if a machine can converse indistinguishably from a human.', ['turing test'], 'Turing Test', 'Proposed by Alan Turing.', 'medium'],
      ['Entity perceiving its environment via sensors and acting through actuators.', ['intelligent agent', 'agent'], 'Intelligent Agent', 'Core abstraction in AI.', 'medium'],
      ['Agent design specification listing Performance, Environment, Actuators, Sensors.', ['peas'], 'PEAS Framework', 'Structured agent blueprint.', 'medium'],
      ['Hardware or software inputs conveying environment state to an agent.', ['sensors'], 'Sensors', 'Cameras, microphones, radar.', 'medium'],
      ['Mechanisms through which an agent executes actions upon its environment.', ['actuators'], 'Actuators', 'Motors, displays, robotic arms.', 'medium'],
      ['Complete graph of possible states and transitions searched by an agent.', ['state space'], 'State Space', 'Searchable problem representation.', 'hard'],
      ['Queue-based search exploring shallowest levels first and guaranteeing shortest paths.', ['bfs', 'breadth-first search'], 'Breadth-First Search (BFS)', 'Optimal for unweighted steps.', 'medium'],
      ['Stack-based search exploring deepest branches first with low memory.', ['dfs', 'depth-first search'], 'Depth-First Search (DFS)', 'Memory-efficient traversal.', 'medium'],
      ['Estimated cost function guiding search toward the goal.', ['heuristic', 'h(n)'], 'Heuristic Function', 'Powers informed search.', 'medium'],
      ['Informed search using f(n) = g(n) + h(n) to find optimal paths efficiently.', ['a*', 'a star'], 'A* Search', 'Widely used in pathfinding.', 'medium'],
      ['Property ensuring a heuristic never overestimates true cost to the goal.', ['admissible heuristic', 'admissibility'], 'Admissible Heuristic', 'Required for A* optimality.', 'hard'],
      ['Rule-based software emulating human specialist reasoning.', ['expert system'], 'Expert System', 'Built on Knowledge Base + Inference Engine.', 'medium'],
      ['Repository storing facts and IF-THEN rules in an Expert System.', ['knowledge base'], 'Knowledge Base', 'Encodes domain expertise.', 'medium'],
      ['Reasoning component applying logical rules to derive conclusions.', ['inference engine'], 'Inference Engine', 'Executes forward/backward chaining.', 'medium'],
      ['Data-driven inference moving from known facts toward conclusions.', ['forward chaining'], 'Forward Chaining', 'Triggers rules as facts match.', 'hard'],
      ['Goal-driven inference working backward from a hypothesis to find supporting facts.', ['backward chaining'], 'Backward Chaining', 'Verifies targeted diagnoses.', 'hard'],
      ['Agent quality of choosing actions that maximize expected performance.', ['rationality', 'rational agent'], 'Rationality', 'Measured against available percepts.', 'hard'],
      ['Environment where sensors expose the complete state at every step.', ['fully observable'], 'Fully Observable', 'Example: Chess.', 'medium'],
      ['Environment hiding parts of its state from agent sensors.', ['partially observable'], 'Partially Observable', 'Requires memory or belief states.', 'medium'],
      ['Environment whose next state is strictly determined without randomness.', ['deterministic'], 'Deterministic', 'Opposite of stochastic.', 'hard'],
      ['Environment that continues changing while the agent deliberates.', ['dynamic'], 'Dynamic Environment', 'Requires real-time responsiveness.', 'hard'],
      ['Suboptimal solution superior to immediate neighbors but below global optimum.', ['local maximum'], 'Local Maximum', 'Pitfall of Hill Climbing.', 'hard'],
      ['Uninformed search expanding the node with smallest cumulative cost g(n).', ['uniform cost search', 'ucs'], 'Uniform Cost Search (UCS)', 'Optimal on weighted graphs.', 'hard'],
      ['Local greedy search always stepping to the best immediate neighbor.', ['hill climbing'], 'Hill Climbing', 'Low memory, prone to local optima.', 'hard'],
      ['1956 academic workshop where Artificial Intelligence was formally named.', ['dartmouth conference', 'dartmouth'], 'Dartmouth Conference', 'Birthplace of AI as a field.', 'hard'],
      ['Expert System module justifying how a conclusion was reached.', ['explanation facility'], 'Explanation Facility', 'Builds user trust.', 'hard'],
      ['Stateless agent reacting solely to the current percept via condition-action rules.', ['simple reflex agent'], 'Simple Reflex Agent', 'Fails in partially observable worlds.', 'medium']
    ]
  )
};

// ============================================================================
// LANGUAGES TERM 2 - UNIT 3, LESSON 2: Machine Learning & Evaluation
// ============================================================================
const enT2U1L2: LessonData = {
  id: 'en_t2_u1_l2',
  unitId: 'en_t2_u1',
  termId: 'term2',
  track: 'languages',
  order: 2,
  title: 'Lesson 2: Machine Learning, Training & Model Evaluation',
  subtitle: 'Supervised, Unsupervised & Reinforcement Learning, Overfitting, and Metrics',
  estimatedMinutes: 45,
  studyQAs: [
    {
      id: 'qa_1',
      partLabel: 'Part 1 · What is Machine Learning?',
      question: 'How does Machine Learning optimize predictions without hardcoded rules?',
      answer: 'ML algorithms adjust internal parameters automatically from experience/data to minimize a Loss Function measuring prediction error.',
      keyTakeaway: 'Data quality sets the ceiling for model performance.'
    },
    {
      id: 'qa_2',
      partLabel: 'Part 2 · Supervised Learning (Classification vs Regression)',
      question: 'How do Classification and Regression differ within Supervised Learning?',
      answer: 'Supervised Learning trains on labeled data. Classification predicts discrete categories (spam vs ham), while Regression predicts continuous numerical values (house price).',
      keyTakeaway: 'Discrete labels -> Classification; continuous numbers -> Regression.'
    },
    {
      id: 'qa_3',
      partLabel: 'Part 3 · Unsupervised Learning',
      question: 'What problems does Unsupervised Learning solve on unlabeled data?',
      answer: 'Discovers hidden structure without labels: Clustering (K-Means for customer segmentation) and Dimensionality Reduction (PCA to compress correlated features).',
      keyTakeaway: 'Ideal when human labeling is absent or expensive.'
    },
    {
      id: 'qa_4',
      partLabel: 'Part 4 · Reinforcement Learning',
      question: 'How does an agent learn via Reinforcement Learning?',
      answer: 'Through trial and error in an environment, receiving positive Rewards or penalties, learning a policy that maximizes long-term cumulative reward.',
      keyTakeaway: 'Learns from delayed environmental feedback rather than static labels.'
    },
    {
      id: 'qa_5',
      partLabel: 'Part 5 · Train / Validation / Test Splits',
      question: 'Why split datasets into Train, Validation, and Test sets?',
      answer: 'Train (~70%) fits parameters; Validation (~15%) tunes hyperparameters; Test (~15%) remains untouched until final evaluation to measure true generalization.',
      keyTakeaway: 'Testing on training data measures memorization, not generalization.'
    },
    {
      id: 'qa_6',
      partLabel: 'Part 6 · Overfitting vs Underfitting',
      question: 'How do Overfitting and Underfitting compare?',
      answer: 'Overfitting memorizes training noise (99% train, 60% test). Underfitting is too simple to capture patterns (low train and low test).',
      keyTakeaway: 'Fix Overfitting with more data, simpler models, or regularization.'
    },
    {
      id: 'qa_7',
      partLabel: 'Part 7 · Accuracy vs Precision, Recall & F1',
      question: 'Why can Accuracy mislead on imbalanced datasets?',
      answer: 'With 99% healthy cases and 1% fraud, predicting "healthy" always hits 99% Accuracy while missing 100% of fraud! Precision checks positive prediction exactness; Recall checks how many real positives were caught; F1 balances both.',
      keyTakeaway: 'Medical and fraud tasks prioritize Recall and F1-Score.'
    },
    {
      id: 'qa_8',
      partLabel: 'Part 8 · Feature Scaling',
      question: 'Why scale numeric features before training?',
      answer: 'Large-scale features (income 50,000) dominate small-scale ones (age 25) in distance and gradient calculations. Normalization [0,1] and Standardization keep scales balanced.',
      keyTakeaway: 'Distance-based models like KNN and K-Means require scaling.'
    }
  ],
  exercises: buildExercises(
    'en_t2_u1_l2',
    [
      ['Which ML paradigm uses labeled input-output pairs?', ['Unsupervised', 'Supervised Learning', 'Reinforcement', 'Random'], 1, 'Labels provide supervision.', 'medium'],
      ['Predicting a home sale price in dollars is a task of:', ['Classification', 'Regression', 'Clustering', 'Reinforcement'], 1, 'Continuous numerical targets use Regression.', 'medium'],
      ['A model scores 99% on train and 58% on test. What is happening?', ['Underfitting', 'Overfitting', 'Ideal fit', 'Missing labels'], 1, 'Memorizing noise prevents test generalization.', 'medium'],
      ['Which algorithm groups unlabeled data into K clusters?', ['Linear Regression', 'K-Means Clustering', 'Decision Tree', 'Logistic Regression'], 1, 'K-Means performs unsupervised clustering.', 'medium'],
      ['For screening a rare disease (1% prevalence), which metric ensures fewest missed patients?', ['Recall', 'Accuracy alone', 'Loop count', 'Print speed'], 0, 'High Recall minimizes False Negatives.', 'hard'],
      ['Which algorithm predicts binary class probabilities using Sigmoid?', ['Linear Regression', 'Logistic Regression', 'K-Means', 'PCA'], 1, 'Logistic Regression outputs probabilities in (0,1).', 'hard'],
      ['What is the primary job of the Validation Set?', ['Store keywords', 'Tune hyperparameters and monitor Overfitting', 'Encrypt data', 'Clear screen'], 1, 'Keeps Test Set uncontaminated during tuning.', 'hard'],
      ['What guides a Reinforcement Learning agent?', ['Image tags', 'Reward / Penalty signal', 'SQL table', 'Bubble Sort'], 1, 'Maximizes cumulative rewards.', 'medium'],
      ['What characterizes Underfitting?', ['High train & test', 'Poor accuracy on both train and test because model is too simple', 'High train, low test', 'CPU halt'], 1, 'Fails to capture underlying trend.', 'medium'],
      ['Which scaling technique maps values strictly into [0, 1]?', ['One-Hot Encoding', 'Min-Max Normalization', 'Cross-Entropy', 'Tokenization'], 1, 'Scales min to 0 and max to 1.', 'hard'],
      ['In a Confusion Matrix, what is a False Positive?', ['Sick predicted sick', 'Healthy predicted sick (false alarm)', 'Sick predicted healthy', 'Healthy predicted healthy'], 1, 'Incorrect positive prediction on negative truth.', 'hard'],
      ['How should categorical colors ["Red", "Green", "Blue"] be encoded without false numeric order?', ['1, 2, 3', 'One-Hot Encoding', 'Drop column', 'Sigmoid'], 1, 'Creates binary indicator columns.', 'hard'],
      ['What is K-Fold Cross-Validation used for?', ['Faster Wi-Fi', 'Reliable evaluation across K rotating train/validation folds', 'Adding noise', 'Blocking labels'], 1, 'Reduces single-split luck variance.', 'hard'],
      ['Why is Random Forest called an Ensemble method?', ['Uses 1 tree', 'Combines many diverse decision trees to cut variance/overfitting', 'Generates images', 'Needs no data'], 1, 'Aggregating trees stabilizes predictions.', 'medium'],
      ['Which directly reduces Overfitting?', ['Less data', 'More diverse data and Regularization', 'Infinite tree depth', 'Deleting test set'], 1, 'Constraints and diversity curb memorization.', 'medium'],
      ['In KNN, choosing K = 1 on noisy data causes:', ['Noise immunity', 'High sensitivity to outliers (Overfitting)', 'Linear boundary', 'Crash'], 1, 'Single nearest neighbor tracks noise.', 'hard'],
      ['What does PCA achieve in Unsupervised Learning?', ['Adds columns', 'Compresses correlated features into fewer principal components', 'Text-to-speech', 'Computes Accuracy'], 1, 'Dimensionality reduction speeds training.', 'hard'],
      ['How do Parameters differ from Hyperparameters?', ['No difference', 'Parameters (weights) are learned from data; Hyperparameters (K, max_depth) are set before training', 'Second lives in RAM only', 'First is manual'], 1, 'Hyperparameters govern the learning algorithm.', 'hard'],
      ['Which metric is the harmonic mean of Precision and Recall?', ['MAE', 'F1-Score', 'RMSE', 'R-Squared'], 1, '2 * (P*R)/(P+R).', 'medium'],
      ['What does Data Leakage from Test into Train cause?', ['Disk crash', 'Inflated, misleading test scores that fail in production', 'Slower boot', 'Better generalization'], 1, 'Model peeks at test distribution prematurely.', 'hard'],
      ['Which algorithm finds a separating Hyperplane with maximum margin?', ['K-Means', 'Support Vector Machine (SVM)', 'Linear Regression', 'A*'], 1, 'SVM maximizes margin width.', 'hard'],
      ['When is RMSE used?', ['Binary classification', 'Evaluating continuous numeric error in Regression', 'K-Means', 'Binary search'], 1, 'Root Mean Squared Error measures regression error.', 'hard'],
      ['Why never fit StandardScaler on the full dataset before splitting Train/Test?', ['Too slow', 'Avoids leaking test mean/variance into training', 'Deletes rows', 'Test needs no scaling'], 1, 'Fit on Train only; transform Test.', 'hard'],
      ['What metric measures node purity when splitting a Decision Tree?', ['Big-O', 'Gini Impurity or Entropy', 'Sigmoid', 'Euclidean Distance'], 1, 'Lower Gini/Entropy means purer class splits.', 'hard'],
      ['Choosing K too large in K-Means leads to:', ['One cluster', 'Over-fragmented, meaningless clusters', '2x speed', 'Crash'], 1, 'Use Elbow Method to pick optimal K.', 'hard'],
      ['On 950 normal and 50 spam emails, predicting "normal" always gives what Accuracy?', ['5%', '95%', '50%', '0%'], 1, '950/1000 = 95% despite 0% spam detection.', 'hard'],
      ['Connect High Variance and High Bias to fitting errors:', ['High Variance -> Overfitting; High Bias -> Underfitting', 'Opposite', 'Both optimal', 'Unrelated'], 0, 'Bias-Variance tradeoff governs generalization.', 'hard'],
      ['What comes first in an ML project lifecycle?', ['Run deep net', 'Problem framing, data cleaning & exploratory analysis (EDA)', 'Deploy app', 'Buy huge server'], 1, 'Clean data drives model quality.', 'medium'],
      ['What is the purpose of a Loss Function?', ['Delete duplicates', 'Quantify prediction error to guide weight updates', 'Hash passwords', 'Resize screen'], 1, 'Training minimizes loss.', 'medium'],
      ['Why prefer simpler models when accuracy matches complex ones?', ['Easier to interpret, faster, and less prone to Overfitting', 'More power', 'Skip CPU', 'Zero params'], 0, 'Occam’s Razor favors parsimony.', 'medium']
    ],
    [
      ['Compare Supervised, Unsupervised, and Reinforcement Learning with examples.', ['supervised', 'unsupervised', 'reinforcement', 'labeled'], 'Supervised learns from labeled data (fraud classification); Unsupervised discovers structure in unlabeled data (K-Means clustering); Reinforcement learns optimal policies via rewards/penalties (robotics/games).', 'Choosing the right paradigm frames the entire pipeline.', 'medium'],
      ['Explain Overfitting vs Underfitting using training and validation curves.', ['overfitting', 'underfitting', 'validation', 'gap'], 'Overfitting shows near-zero training error but high validation error (wide gap); Underfitting shows high error on both due to insufficient model capacity.', 'Curve inspection diagnoses fit state.', 'medium'],
      ['Why is Accuracy misleading on imbalanced datasets and what should replace it?', ['imbalanced', 'precision', 'recall', 'f1'], 'Majority classes inflate Accuracy even if minority targets are completely missed. Use Precision, Recall, F1-Score, and Confusion Matrix.', 'Critical for medicine and fraud.', 'hard'],
      ['Explain the Train/Validation/Test split and the danger of Data Leakage.', ['train', 'validation', 'test', 'leakage'], 'Train fits weights, Validation tunes hyperparameters, Test measures final generalization. Leakage lets test information influence training, inflating scores falsely.', 'Strict isolation ensures honest evaluation.', 'hard'],
      ['Explain the Bias-Variance Tradeoff in model selection.', ['bias', 'variance', 'tradeoff', 'complexity'], 'Increasing complexity lowers Bias (underfitting) but raises Variance (overfitting). Optimal generalization balances both to minimize total test error.', 'Core statistical learning principle.', 'hard'],
      ['Explain One-Hot Encoding and Feature Scaling in data preparation.', ['encoding', 'scaling', 'distance', 'categories'], 'One-Hot converts nominal categories into binary columns without false ordering; Scaling normalizes numeric ranges so large magnitudes do not dominate distances.', 'Essential preprocessing.', 'hard'],
      ['Contrast Classification and Regression within Supervised Learning.', ['discrete', 'continuous', 'classification', 'regression'], 'Classification outputs discrete class labels (e.g., disease/healthy), while Regression predicts continuous numerical values (e.g., temperature).', 'Target type defines task.', 'medium'],
      ['How does Random Forest overcome a single Decision Tree’s weakness?', ['trees', 'voting', 'random', 'variance'], 'Single trees easily overfit; Random Forest trains many trees on random data/feature subsets and averages/votes predictions to slash variance.', 'Ensemble power.', 'medium'],
      ['Describe how the K-Means clustering algorithm iterates to convergence.', ['centroids', 'distance', 'update', 'clusters'], 'Initializes K centroids, assigns each point to its nearest centroid, recomputes centroids as cluster means, and repeats until assignments stabilize.', 'Unsupervised clustering staple.', 'hard'],
      ['Give three practical methods to combat Overfitting.', ['data', 'regularization', 'simplify', 'cross-validation'], 'Add more diverse training data, apply L1/L2 regularization, reduce model complexity/depth, and validate with K-Fold Cross-Validation.', 'Improves generalization.', 'medium']
    ],
    [
      ['A housing model achieves R² = 0.98 on training and R² = 0.52 on test.', 'What is the diagnosis and cure?', ['Underfitting -> add complexity', 'Overfitting -> simplify model, add Regularization, or gather more data', 'Ready for production', 'Test on train data'], 1, 'Large train-test gap signals Overfitting.', 'medium'],
      ['On 0.5% fraud transactions, a developer celebrates 99.5% Accuracy while fraud Recall is 0%.', 'What does Recall = 0% reveal?', ['Great fraud detection', 'The model predicts every transaction as legitimate and catches zero fraud', 'Half are fraud', '99.5% is safe'], 1, 'Recall=0% means zero real positives were detected.', 'hard'],
      ['An intern fit StandardScaler on all 1,000 rows before splitting 80/20 Train/Test.', 'What methodological error occurred?', ['Train too small', 'Data Leakage of test statistics into feature scaling', 'Used Python', 'Skipped One-Hot'], 1, 'Always split before fitting scalers.', 'hard'],
      ['A telecom company wants to group customers into natural segments with no pre-existing segment labels.', 'Which approach fits?', ['Supervised Linear Regression', 'Unsupervised K-Means Clustering', 'Reinforcement Learning', 'Logistic Regression'], 1, 'Discovering unlabeled segments is Clustering.', 'medium'],
      ['KNN uses Age (20-70) and Platelet Count (150,000-400,000) without Feature Scaling.', 'Which feature dominates distance?', ['Age only', 'Platelet Count dominates because thousand-unit differences dwarf age tens', 'Equal weight', 'Fails to run'], 1, 'Unscaled large magnitudes overwhelm Euclidean distances.', 'hard']
    ],
    [
      ['AI subfield where algorithms learn patterns from data without explicit rules.', ['machine learning', 'ml'], 'Machine Learning (ML)', 'Data-driven adaptive modeling.', 'medium'],
      ['Learning from labeled examples pairing inputs with target answers.', ['supervised learning'], 'Supervised Learning', 'Covers classification and regression.', 'medium'],
      ['Learning hidden patterns or clusters from unlabeled data.', ['unsupervised learning'], 'Unsupervised Learning', 'Covers clustering and PCA.', 'medium'],
      ['Learning optimal actions through environment interaction and reward feedback.', ['reinforcement learning', 'rl'], 'Reinforcement Learning', 'Maximizes cumulative rewards.', 'medium'],
      ['Supervised task predicting discrete class categories.', ['classification'], 'Classification', 'Predicts labels like spam/ham.', 'medium'],
      ['Supervised task predicting continuous numerical values.', ['regression'], 'Regression', 'Predicts continuous outputs.', 'medium'],
      ['Grouping unlabeled data points by similarity.', ['clustering'], 'Clustering', 'Example: K-Means.', 'medium'],
      ['Condition where a model memorizes training noise and fails to generalize.', ['overfitting'], 'Overfitting', 'High train accuracy, low test accuracy.', 'medium'],
      ['Condition where a model is too simple to learn patterns even on training data.', ['underfitting'], 'Underfitting', 'High bias; poor train and test scores.', 'medium'],
      ['Ability of a trained model to perform accurately on unseen future data.', ['generalization'], 'Generalization', 'Ultimate goal of ML.', 'medium'],
      ['Grid summarizing TP, FP, TN, and FN counts for a classifier.', ['confusion matrix'], 'Confusion Matrix', 'Reveals per-class error types.', 'medium'],
      ['Fraction of positive predictions that are actually positive: TP/(TP+FP).', ['precision'], 'Precision', 'Measures false-alarm resistance.', 'hard'],
      ['Fraction of actual positives successfully detected: TP/(TP+FN).', ['recall', 'sensitivity'], 'Recall', 'Measures missed-positive resistance.', 'hard'],
      ['Harmonic mean combining Precision and Recall into a single metric.', ['f1-score', 'f1 score', 'f1'], 'F1-Score', 'Ideal for imbalanced classes.', 'medium'],
      ['Mathematical function quantifying prediction error during training.', ['loss function'], 'Loss Function', 'Minimized by optimization.', 'medium'],
      ['Rescaling numeric features so magnitudes do not skew distances or gradients.', ['feature scaling'], 'Feature Scaling', 'Includes Normalization & Standardization.', 'hard'],
      ['Converting categorical labels into binary 0/1 indicator columns.', ['one-hot encoding'], 'One-Hot Encoding', 'Avoids ordinal distortion.', 'hard'],
      ['Flaw where test/future information leaks into training, inflating scores.', ['data leakage'], 'Data Leakage', 'Invalidates benchmark reliability.', 'hard'],
      ['Configuration settings chosen by engineers prior to training (e.g., K).', ['hyperparameters'], 'Hyperparameters', 'Tuned on validation data.', 'hard'],
      ['Evaluation splitting data into K folds and rotating the validation fold.', ['cross-validation', 'k-fold cross-validation', 'k-fold'], 'K-Fold Cross-Validation', 'Stabilizes performance estimates.', 'hard'],
      ['Ensemble algorithm combining multiple randomized decision trees.', ['random forest'], 'Random Forest', 'Reduces single-tree overfitting.', 'medium'],
      ['Adding a complexity penalty to model weights to curb overfitting.', ['regularization'], 'Regularization', 'Includes L1 and L2 penalties.', 'hard'],
      ['Dimensionality reduction projecting correlated features into principal components.', ['pca', 'principal component analysis'], 'PCA', 'Compresses high-dimensional datasets.', 'hard'],
      ['Classifier finding the maximum-margin separating hyperplane between classes.', ['svm', 'support vector machine'], 'Support Vector Machine (SVM)', 'Effective in high dimensions.', 'hard'],
      ['Dataset lacking ground-truth target labels.', ['unlabeled data'], 'Unlabeled Data', 'Input to unsupervised learning.', 'medium'],
      ['Linear-model-based classifier outputting Sigmoid probabilities.', ['logistic regression'], 'Logistic Regression', 'Classic binary classification baseline.', 'hard'],
      ['Held-out dataset touched once at the end to measure true generalization.', ['test set'], 'Test Set', 'Unbiased final benchmark.', 'medium'],
      ['Dataset split used for model selection and hyperparameter tuning.', ['validation set'], 'Validation Set', 'Guides tuning without touching Test.', 'medium'],
      ['Balance between underfitting errors (bias) and sensitivity to training noise (variance).', ['bias-variance tradeoff'], 'Bias-Variance Tradeoff', 'Governs model complexity choice.', 'hard'],
      ['Scalar feedback signal guiding Reinforcement Learning agents.', ['reward', 'reward signal'], 'Reward Signal', 'Reinforces successful actions.', 'medium']
    ]
  )
};

const enT2U1Bank = buildUnitBank(
  'en_t2_u1',
  [enT2U1L1, enT2U1L2],
  [
    ['Which search uses a Queue and guarantees shortest unweighted paths?', ['DFS', 'BFS', 'Hill Climbing', 'K-Means'], 1, 'BFS traverses level-by-level.', 'medium'],
    ['What does f(n) = g(n) + h(n) compute in A*?', ['CPU temp', 'Estimated total path cost through node n', 'Accuracy', 'Generalization'], 1, 'Combines past cost and future estimate.', 'medium'],
    ['Scoring 52% on both train and test indicates:', ['Overfitting', 'Underfitting', 'Data Leakage', 'Regularization'], 1, 'Poor performance on both signals Underfitting.', 'medium'],
    ['Which algorithm predicts a continuous numeric exam score?', ['K-Means', 'Linear Regression', 'BFS', 'Logistic Regression'], 1, 'Regression outputs continuous numbers.', 'medium'],
    ['Which PEAS element specifies goals like low latency and high diagnostic accuracy?', ['Environment', 'Actuators', 'Performance Measure', 'Sensors'], 2, 'P = Performance Measure.', 'medium'],
    ['What defines an Admissible heuristic h(n)?', ['Always zero', 'Never overestimates true remaining cost to goal', 'Doubles cost', 'Ignores obstacles'], 1, 'Guarantees A* optimality.', 'hard'],
    ['Which encoding converts City ["Cairo", "Alex", "Aswan"] safely for ML models?', ['Sum ASCII', 'One-Hot Encoding', 'Min-Max Scaling', 'K-Means'], 1, 'Prevents artificial ordinal ranking.', 'hard'],
    ['Predicting "Healthy" for an actually "Sick" patient is a:', ['True Positive', 'False Positive', 'False Negative', 'True Negative'], 2, 'Missed positive is a False Negative.', 'hard'],
    ['What is the key purpose of K-Fold Cross-Validation?', ['Delete duplicates', 'Produce reliable performance estimates across multiple train/val splits', 'Add features', 'Draw flowcharts'], 1, 'Averages across K splits.', 'hard'],
    ['What equips a Model-based Agent for partially observable environments?', ['Internal state tracking history and world evolution', 'Blind reflex', 'Ignoring sensors', 'Removing actuators'], 0, 'Internal memory fills perception gaps.', 'hard']
  ],
  [
    ['Connect Overfitting to small noisy datasets lacking regularization.', ['overfit', 'noise', 'regularization', 'generalize'], 'Complex models memorize idiosyncrasies in small noisy datasets when unconstrained, failing to generalize to new data.', 'Regularization and diverse data mitigate this.', 'hard'],
    ['Explain how Search algorithms (like A*) integrate with Machine Learning in autonomous driving.', ['path', 'vision', 'perception', 'planning'], 'ML models interpret camera/sensor data to detect lanes and pedestrians, while A* plans optimal collision-free routes.', 'Perception meets algorithmic planning.', 'hard'],
    ['When is Backward Chaining preferred over Forward Chaining?', ['goal', 'hypothesis', 'evidence', 'efficient'], 'When verifying a specific hypothesis, Backward Chaining checks only rules relevant to that goal instead of firing all unrelated facts.', 'Focused goal-driven inference.', 'hard'],
    ['Compare False Positive vs False Negative costs in airport security vs cancer screening.', ['false positive', 'false negative', 'recall', 'precision'], 'Missing cancer (FN) is life-threatening so Recall dominates; false spam blocks (FP) justify prioritizing Precision.', 'Domain cost dictates metric priority.', 'hard'],
    ['Distinguish learned Parameters from Hyperparameters with two examples.', ['parameter', 'hyperparameter', 'weight', 'tune'], 'Parameters like regression weights are learned automatically; Hyperparameters like K in KNN or tree max_depth are set before training.', 'Tuned via validation set.', 'medium']
  ],
  [
    ['A radiology AI project failed to group images by patient ID, placing the same patient in both Train and Test (99% accuracy), then dropped to 62% at a new hospital.', 'What caused this collapse?', ['Slow CPU', 'Data Leakage — the model memorized patient-specific features rather than disease', 'Too many test items', 'Used Python'], 1, 'Patient overlap across splits leaks identity cues.', 'hard'],
    ['A warehouse robot moves on a flat floor alongside other moving robots, while tall shelves block its view.', 'Classify this environment:', ['Fully observable, deterministic, static', 'Partially observable, dynamic, multi-agent', 'Zero-agent', 'Closed static'], 1, 'Shelves hide state; moving robots make it dynamic & multi-agent.', 'hard'],
    ['A developer runs unweighted BFS on a road map where street segments range from 100m to 20km.', 'Does BFS guarantee the shortest-distance route?', ['Yes always', 'No — BFS minimizes edge count, not total km; use UCS or A*', 'Yes if reversed', 'Crashes on maps'], 1, 'Weighted shortest paths require UCS or A*.', 'hard'],
    ['A depth-50 decision tree hits 100% train accuracy and 55% validation accuracy on 300 rows.', 'Which hyperparameter adjustment fixes this directly?', ['Increase depth to 100', 'Restrict max_depth or switch to Random Forest', 'Delete validation set', 'Ignore score'], 1, 'Constraining depth prevents memorizing individual rows.', 'medium'],
    ['An RL robot arm rewarded solely for touching a cup learns to touch it and freeze forever without lifting.', 'What happened?', ['Motor broke', 'Reward Hacking — the agent exploited an incomplete reward function', 'BFS queue bug', 'Scaling error'], 1, 'RL optimizes the exact reward specified, even unintended loopholes.', 'hard']
  ],
  [
    ['Dataset pairing inputs with ground-truth target answers.', ['labeled data'], 'Labeled Data', 'Required for supervised learning.', 'medium'],
    ['Fraction of real positive cases successfully caught by a classifier.', ['recall'], 'Recall', 'Guards against missed positives.', 'medium'],
    ['Classification error predicting negative when truth is positive.', ['false negative', 'fn'], 'False Negative (FN)', 'High cost in medical screening.', 'hard'],
    ['Classification error raising a positive alarm when truth is negative.', ['false positive', 'fp'], 'False Positive (FP)', 'Lowers Precision.', 'hard'],
    ['FIFO data structure driving BFS frontier expansion.', ['queue'], 'Queue', 'First-In, First-Out.', 'medium'],
    ['LIFO data structure driving DFS.', ['stack'], 'Stack', 'Last-In, First-Out.', 'medium'],
    ['Numeric estimate of remaining distance to goal in informed search.', ['heuristic'], 'Heuristic', 'Directs A* search.', 'medium'],
    ['Decision boundary separating classes with maximum margin in SVM.', ['hyperplane'], 'Hyperplane', 'Linear separator in feature space.', 'hard'],
    ['Combining multiple models to achieve stronger, steadier predictions.', ['ensemble learning'], 'Ensemble Learning', 'Examples include Random Forest.', 'hard'],
    ['Agent exploiting an imperfectly specified reward without achieving the intended task.', ['reward hacking'], 'Reward Hacking', 'Key RL alignment challenge.', 'hard']
  ]
);

// ============================================================================
// LANGUAGES TERM 2 - UNIT 4, LESSON 1: Neural Networks & Deep Learning
// ============================================================================
const enT2U2L1: LessonData = {
  id: 'en_t2_u2_l1',
  unitId: 'en_t2_u2',
  termId: 'term2',
  track: 'languages',
  order: 1,
  title: 'Lesson 1: Neural Networks & Deep Learning',
  subtitle: 'Perceptrons, non-linear activations, forward/backpropagation, gradient descent & CNNs',
  estimatedMinutes: 45,
  studyQAs: [
    {
      id: 'qa_1',
      partLabel: 'Part 1 · The Artificial Neuron (Perceptron)',
      question: 'What are the mathematical components of an artificial neuron?',
      answer: 'Takes inputs x, multiplies each by learned weights w, adds a bias b to form z = Σ(w·x) + b, and passes z through an activation function.',
      keyTakeaway: 'Weights and biases are the learnable parameters updated during training.',
      codeSnippet: 'z = w1*x1 + w2*x2 + b\noutput = activation(z)'
    },
    {
      id: 'qa_2',
      partLabel: 'Part 2 · Network Architecture Layers',
      question: 'How do Input, Hidden, and Output layers collaborate?',
      answer: 'Input receives raw features; Hidden layers extract hierarchical representations; Output yields final probabilities or numbers. Multiple hidden layers define Deep Learning.',
      keyTakeaway: 'Deeper layers combine simple features into abstract concepts.'
    },
    {
      id: 'qa_3',
      partLabel: 'Part 3 · Non-Linear Activation Functions',
      question: 'Why are non-linear activations (ReLU, Sigmoid, Softmax) mandatory?',
      answer: 'Without non-linearity, stacked layers collapse mathematically into a single linear equation incapable of learning curved boundaries. ReLU returns max(0, z); Sigmoid maps to (0,1); Softmax outputs multi-class probabilities summing to 1.',
      keyTakeaway: 'Non-linearity unlocks universal function approximation.'
    },
    {
      id: 'qa_4',
      partLabel: 'Part 4 · Forward Propagation',
      question: 'What happens during Forward Propagation?',
      answer: 'Inputs flow forward layer-by-layer via matrix multiplications and activations to compute prediction ŷ, which is compared to ground truth y by the Loss Function.',
      keyTakeaway: 'Forward pass computes prediction and current loss.'
    },
    {
      id: 'qa_5',
      partLabel: 'Part 5 · Backpropagation',
      question: 'How does Backpropagation assign credit/blame for errors?',
      answer: 'Applies calculus Chain Rule backward from output loss to every weight, computing gradients showing how much each weight contributed to error.',
      keyTakeaway: 'Backprop computes gradients; the optimizer applies weight updates.'
    },
    {
      id: 'qa_6',
      partLabel: 'Part 6 · Gradient Descent & Learning Rate',
      question: 'How does w_new = w_old - α * gradient work and what if α is wrong?',
      answer: 'Moves weights opposite the loss gradient scaled by Learning Rate α. Too large α overshoots/diverges; too small α crawls slowly.',
      keyTakeaway: 'Tuning α ensures smooth convergence.'
    },
    {
      id: 'qa_7',
      partLabel: 'Part 7 · Epochs, Batch Size & Iterations',
      question: 'How do Epoch, Batch Size, and Iterations relate?',
      answer: '1 Epoch = one full pass over the dataset. Batch Size = samples processed per weight update. Iterations per Epoch = total samples / Batch Size.',
      keyTakeaway: 'Mini-batches balance GPU throughput and gradient stability.'
    },
    {
      id: 'qa_8',
      partLabel: 'Part 8 · Dropout & Vanishing Gradients',
      question: 'How do Dropout and ReLU solve Overfitting and Vanishing Gradients?',
      answer: 'Dropout randomly zeroes neurons during training to curb co-adaptation (Overfitting). ReLU prevents Sigmoid saturation derivatives from shrinking to zero in deep layers (Vanishing Gradient).',
      keyTakeaway: 'ReLU + Dropout enabled modern deep architectures.'
    }
  ],
  exercises: buildExercises(
    'en_t2_u2_l1',
    [
      ['Why must neural networks include non-linear activation functions?', ['Faster Wi-Fi', 'To learn complex non-linear patterns instead of collapsing to linear regression', 'Delete hidden layers', 'Shrink images'], 1, 'Linear compositions remain strictly linear.', 'medium'],
      ['Evaluate ReLU(-4.5):', ['-4.5', '0', '4.5', '1'], 1, 'max(0, -4.5) = 0.', 'medium'],
      ['Which output activation fits 10-class digit classification (0–9)?', ['ReLU', 'Softmax', 'Linear', 'Step'], 1, 'Softmax creates a 10-way probability distribution summing to 1.', 'medium'],
      ['What is the neuron pre-activation formula?', ['z = w / x - b', 'z = Σ(w·x) + b', 'z = x^w', 'z = b / w'], 1, 'Weighted sum plus bias.', 'medium'],
      ['What happens with an excessively high Learning Rate α?', ['Instant 100% accuracy', 'Loss oscillates wildly or diverges instead of settling at a minimum', 'Matrices freeze', 'Lower RAM'], 1, 'Overshoots the minimum valley.', 'hard'],
      ['Which algorithm computes loss gradients backward across layers?', ['Forward Pass', 'Backpropagation', 'K-Means', 'A*'], 1, 'Uses Chain Rule backward.', 'medium'],
      ['With 1,000 images and Batch Size = 100, how many Iterations make 1 Epoch?', ['1000', '100', '10', '1'], 2, '1000 / 100 = 10.', 'hard'],
      ['What does Dropout(0.2) do during training?', ['Deletes 20% of dataset', 'Randomly disables 20% of neurons each step to reduce Overfitting', 'Slows CPU', 'Grayscales images'], 1, 'Prevents brittle neuron co-adaptation.', 'hard'],
      ['How does Dropout behave during inference/testing?', ['Doubles rate', 'Disabled so all neurons contribute deterministically', 'Runs at 50%', 'Deletes weights'], 1, 'Full network runs at test time.', 'hard'],
      ['Why is ReLU preferred over Sigmoid in deep hidden layers?', ['Sigmoid is slower and causes Vanishing Gradients', 'ReLU outputs negatives', 'Sigmoid lacks derivatives', 'ReLU is classification-only'], 0, 'Sigmoid derivative maxes at 0.25 and vanishes across layers.', 'hard'],
      ['What role does the Bias (b) play in a neuron?', ['Deletes negatives', 'Shifts the activation threshold horizontally for better fit', 'Zeroes weights', 'Sets depth'], 1, 'Avoids forcing decision boundaries through the origin.', 'hard'],
      ['How do CNNs improve on plain MLPs for images?', ['No weights', 'Preserves 2D spatial structure via shared convolutional filters', 'MLP is faster on HD video', 'CNN is text-only'], 1, 'Filters detect local edges/textures efficiently.', 'hard'],
      ['Which hardware accelerates deep matrix operations via massive parallelism?', ['HDD', 'GPU / TPU', 'USB', 'Modem'], 1, 'GPUs/TPUs parallelize dense tensor math.', 'medium'],
      ['What defines Deep Learning?', ['Dictionary lookup', 'Neural networks with multiple stacked hidden layers learning hierarchical features', 'Binary Search', 'C++ only'], 1, 'Depth enables hierarchical abstraction.', 'medium'],
      ['Which output activation fits binary classification (0 vs 1)?', ['Sigmoid', '100-way Softmax', 'ReLU', 'Identity'], 0, 'Maps output to probability in (0, 1).', 'medium'],
      ['What fails if all weights start initialized at 0?', ['Learns faster', 'Symmetry problem — neurons compute identical gradients and never specialize', '100% accuracy', 'Becomes Random Forest'], 1, 'Random initialization breaks symmetry.', 'hard'],
      ['What is Exploding Gradient?', ['Gradients and weights grow uncontrollably until hitting NaN', 'Monitor blanks out', 'Loss hits zero', 'Less data'], 0, 'Fixed via Gradient Clipping.', 'hard'],
      ['How does the Adam Optimizer improve on vanilla Gradient Descent?', ['Drops layers', 'Adapts per-parameter learning rates with Momentum', 'Generates random images', 'Reads CSV'], 1, 'Faster, steadier convergence.', 'hard'],
      ['What does a CNN Pooling layer do?', ['Upscales to 8K', 'Downsamples spatial dimensions to cut compute and add translation invariance', 'Writes captions', 'Encrypts pixels'], 1, 'Max Pooling retains strongest local activations.', 'hard'],
      ['What is Transfer Learning?', ['Adapting weights pretrained on massive datasets to a new task with less data', 'No difference', 'Training from scratch is faster', 'Blocks output'], 0, 'Reuses learned visual/linguistic features.', 'medium'],
      ['How many input neurons handle flattened 28×28 grayscale images?', ['28', '784', '2', '10'], 1, '28 × 28 = 784 pixels.', 'hard'],
      ['When should Early Stopping halt training?', ['Before Epoch 1', 'When training loss keeps dropping while validation loss begins rising', 'At 0% accuracy', 'Disk full'], 1, 'Diverging validation loss marks Overfitting onset.', 'hard'],
      ['Which calculus rule enables Backpropagation?', ['Pythagorean theorem', 'Chain Rule', 'Fibonacci', 'Euclidean division'], 1, 'Chains partial derivatives across layers.', 'hard'],
      ['Compare Batch GD vs Stochastic GD (SGD):', ['Batch updates once per full dataset; SGD updates per single sample', 'Identical', 'SGD skips gradients', 'Batch is random'], 0, 'Mini-batch sits in between.', 'hard'],
      ['Compute ReLU output for x=[1.0, 2.0], w=[0.5, -0.5], b=1.0:', ['0', '0.5', '1.0', '2.0'], 1, 'z = 0.5 - 1.0 + 1.0 = 0.5 -> ReLU(0.5) = 0.5.', 'hard'],
      ['Why do deep nets dominate unstructured images/text at scale?', ['Automatically learn hierarchical features without manual feature engineering', 'Need no CPU', 'Never overfit', 'Use Bubble Sort'], 0, 'Representation learning scales with data.', 'medium'],
      ['What is the 2D output of sliding a 3×3 edge filter over an image in a CNN?', ['Feature Map', 'Dictionary', 'Knowledge Base', 'Confusion Matrix'], 0, 'Highlights spatial locations matching the filter.', 'hard'],
      ['Which architectures were designed for sequential text/time-series data?', ['CNN only', 'RNN / LSTM and Transformers', 'K-Means', 'Single Perceptron'], 1, 'Sequence models capture temporal/contextual order.', 'medium'],
      ['What happens if Dropout is set to 0.9?', ['Super accuracy', 'Starves signal flow causing severe Underfitting', 'Unchanged', 'Deletes data'], 1, 'Typical Dropout rates range from 0.1 to 0.5.', 'hard'],
      ['Which direction does Gradient Descent step relative to the loss gradient?', ['Same direction', 'Opposite direction (downhill) to minimize loss', 'Orthogonal', 'Multiplied by zero'], 1, 'Negative sign drives downhill descent.', 'medium']
    ],
    [
      ['Explain Perceptron anatomy: inputs, weights, bias, and activation.', ['input', 'weight', 'bias', 'activation'], 'Multiplies inputs by learned weights, adds a bias offset, and passes the weighted sum through a non-linear activation function.', 'Fundamental building block of neural nets.', 'medium'],
      ['Why does removing non-linear activations collapse a deep network?', ['linear', 'collapse', 'layers', 'complex'], 'Compositions of linear functions reduce mathematically to a single linear transformation, preventing curved decision boundaries.', 'Non-linearity gives deep nets expressive power.', 'hard'],
      ['Contrast Forward Propagation and Backpropagation in one training step.', ['forward', 'backward', 'loss', 'gradient'], 'Forward pass computes predictions and loss; Backpropagation applies the Chain Rule backward to compute how each weight impacts loss.', 'Alternating passes drive learning.', 'medium'],
      ['Explain the effect of overly large vs overly small Learning Rates.', ['large', 'small', 'overshoot', 'slow'], 'Too large overshoots minima and diverges; too small makes painfully slow progress or stalls.', 'Key hyperparameter to tune.', 'medium'],
      ['Explain Vanishing Gradient and how ReLU solves it.', ['vanish', 'derivative', 'sigmoid', 'relu'], 'Stacked Sigmoid derivatives (<0.25) multiply toward zero in early layers, halting learning; ReLU maintains derivative 1 for positive values.', 'Unlocked very deep architectures.', 'hard'],
      ['Explain Dropout and why it behaves differently during training vs testing.', ['dropout', 'disable', 'overfitting', 'inference'], 'Zeroes random neurons during training to prevent co-adaptation, and runs all neurons at test time for stable predictions.', 'Effective regularizer.', 'hard'],
      ['Describe how CNNs extract visual features compared to plain dense nets.', ['filter', 'spatial', 'edges', 'pooling'], 'Convolutional filters scan 2D grids preserving spatial locality while Pooling downsamples dimensions efficiently.', 'Far fewer parameters than flattened dense nets.', 'hard'],
      ['Explain Transfer Learning and why it excels on small datasets.', ['pretrained', 'weights', 'fine-tune', 'data'], 'Reuses general visual/linguistic features from a network pretrained on millions of samples, fine-tuning only final layers for the target task.', 'Saves data and compute.', 'medium'],
      ['Why must neural network weights NOT be initialized to all zeros?', ['symmetry', 'identical', 'random', 'differentiate'], 'Zero initialization causes every neuron in a layer to compute identical outputs and gradients forever (symmetry problem).', 'Random initialization breaks symmetry.', 'hard'],
      ['Relate Dataset Size, Batch Size, Iterations, and Epochs.', ['epoch', 'batch', 'iteration', 'divide'], 'An Epoch covers the full dataset; dividing dataset size by Batch Size yields the number of weight-update Iterations per Epoch.', 'Balances GPU throughput and convergence.', 'medium']
    ],
    [
      ['In a 12-layer Sigmoid network, training loss stalls while early-layer gradients equal 0.00001.', 'Diagnosis and fix?', ['Normal behavior', 'Vanishing Gradient from deep Sigmoid layers — replace hidden activations with ReLU', 'LR too high', 'Too much data'], 1, 'Near-zero early gradients confirm Vanishing Gradients.', 'hard'],
      ['Epoch 5 shows train loss 0.30 / val loss 0.32; Epoch 40 shows train loss 0.02 / val loss 0.85.', 'Which checkpoint should be kept?', ['Epoch 40', 'Near Epoch 5 via Early Stopping because validation loss climbs afterward (Overfitting)', 'Epoch 1', 'Epoch 100'], 1, 'Rising validation loss marks Overfitting onset.', 'hard'],
      ['Training on 6,400 images with Batch Size = 64 for 10 Epochs.', 'Total weight-update iterations?', ['10', '100', '1,000 updates (100 batches × 10 epochs)', '64,000'], 2, '6400/64 = 100 per epoch × 10 = 1,000.', 'hard'],
      ['A clinic has only 500 X-rays and scores 54% training a large CNN from scratch.', 'Best engineering fix?', ['Delete half', 'Apply Transfer Learning from a pretrained vision backbone', 'Zero all weights', 'Set batch=500'], 1, 'Pretrained representations prevent overfitting 500 images.', 'hard'],
      ['Training loss jumps 1.2 -> 45 -> 9000 -> NaN in 3 steps.', 'Which hyperparameter must be lowered immediately?', ['Batch Size', 'Learning Rate', 'Image count', 'Text length'], 1, 'Diverging to NaN signals excessive Learning Rate.', 'medium']
    ],
    [
      ['Basic computational neuron multiplying inputs by weights and adding bias.', ['perceptron', 'artificial neuron'], 'Perceptron / Artificial Neuron', 'Unit of neural networks.', 'medium'],
      ['Learnable scalar multiplier scaling an input signal’s importance.', ['weight'], 'Weight', 'Updated by gradient descent.', 'medium'],
      ['Learnable offset added to weighted sum before activation.', ['bias'], 'Bias', 'Shifts activation curve.', 'medium'],
      ['Non-linear function shaping neuron output.', ['activation function'], 'Activation Function', 'ReLU, Sigmoid, Softmax.', 'medium'],
      ['Activation returning z if positive and 0 otherwise.', ['relu'], 'ReLU', 'Standard hidden-layer activation.', 'medium'],
      ['Activation squashing real numbers into (0, 1).', ['sigmoid'], 'Sigmoid', 'Used for binary probability outputs.', 'medium'],
      ['Activation turning logits into multi-class probabilities summing to 1.', ['softmax'], 'Softmax', 'Multi-class output layer.', 'medium'],
      ['Computing predictions layer by layer from input to output.', ['forward propagation'], 'Forward Propagation', 'Generates ŷ and loss.', 'medium'],
      ['Algorithm computing loss gradients backward via Chain Rule.', ['backpropagation'], 'Backpropagation', 'Drives weight optimization.', 'medium'],
      ['Iterative optimization stepping opposite the loss gradient.', ['gradient descent'], 'Gradient Descent', 'Minimizes loss function.', 'medium'],
      ['Hyperparameter controlling step size during weight updates.', ['learning rate'], 'Learning Rate', 'Critical for stable convergence.', 'medium'],
      ['One complete pass through the entire training dataset.', ['epoch'], 'Epoch', 'Training spans multiple epochs.', 'medium'],
      ['Number of samples processed per single weight update.', ['batch size'], 'Batch Size', 'Controls mini-batch updates.', 'medium'],
      ['Regularization randomly disabling neurons during training.', ['dropout'], 'Dropout', 'Reduces co-adaptation overfitting.', 'medium'],
      ['Failure where early-layer gradients shrink near zero in deep nets.', ['vanishing gradient'], 'Vanishing Gradient', 'Mitigated by ReLU.', 'hard'],
      ['Deep neural architecture using spatial filters for image tasks.', ['cnn', 'convolutional neural network'], 'Convolutional Neural Network (CNN)', 'Dominates computer vision.', 'medium'],
      ['CNN layer downsampling spatial dimensions of feature maps.', ['pooling layer', 'pooling', 'max pooling'], 'Pooling Layer', 'Reduces parameters and compute.', 'hard'],
      ['Reusing pretrained weights from one large task to accelerate another.', ['transfer learning'], 'Transfer Learning', 'Ideal for limited labeled data.', 'medium'],
      ['Halting training once validation loss begins degrading.', ['early stopping'], 'Early Stopping', 'Prevents late-epoch overfitting.', 'hard'],
      ['Small weight matrix sliding across an image in CNNs.', ['filter', 'kernel'], 'Filter / Kernel', 'Learns visual pattern detectors.', 'hard'],
      ['Adaptive optimizer combining Momentum and RMSProp.', ['adam'], 'Adam Optimizer', 'Default deep learning optimizer.', 'hard'],
      ['Calculus rule differentiating nested functions during Backpropagation.', ['chain rule'], 'Chain Rule', 'Links output loss to early weights.', 'hard'],
      ['Failure where gradients grow uncontrollably into NaN.', ['exploding gradient'], 'Exploding Gradient', 'Solved by gradient clipping.', 'hard'],
      ['Intermediate layers extracting abstract features between input and output.', ['hidden layers'], 'Hidden Layers', 'Define network depth.', 'medium'],
      ['Parallel processor architecture accelerating tensor matrix math.', ['gpu'], 'GPU', 'Powers deep learning training.', 'medium'],
      ['Failure where identical initial weights prevent neurons from specializing.', ['symmetry problem'], 'Symmetry Problem', 'Broken by random weight init.', 'hard'],
      ['2D activation grid produced by applying a CNN filter.', ['feature map'], 'Feature Map', 'Highlights detected patterns.', 'hard'],
      ['Gradient Descent variant updating weights per individual sample.', ['sgd', 'stochastic gradient descent'], 'Stochastic Gradient Descent (SGD)', 'Noisy but fast updates.', 'hard'],
      ['Capping gradient magnitudes to prevent numerical overflow.', ['gradient clipping'], 'Gradient Clipping', 'Prevents exploding gradients.', 'hard'],
      ['Sequence network architecture propagating hidden state across time steps.', ['rnn', 'recurrent neural network'], 'Recurrent Neural Network (RNN)', 'Precursor to Transformers.', 'medium']
    ]
  )
};

// ============================================================================
// LANGUAGES TERM 2 - UNIT 4, LESSON 2: NLP, Computer Vision & AI Ethics
// ============================================================================
const enT2U2L2: LessonData = {
  id: 'en_t2_u2_l2',
  unitId: 'en_t2_u2',
  termId: 'term2',
  track: 'languages',
  order: 2,
  title: 'Lesson 2: NLP, Computer Vision & Responsible AI Ethics',
  subtitle: 'Tokenization, Embeddings, Transformers, Vision tasks, Hallucination & Bias',
  estimatedMinutes: 45,
  studyQAs: [
    {
      id: 'qa_1',
      partLabel: 'Part 1 · NLP Text Preprocessing',
      question: 'What are Tokenization, Stop Words removal, and Stemming/Lemmatization?',
      answer: 'Tokenization splits text into words/subwords (Tokens); Stop Words removal drops filler words when appropriate; Stemming/Lemmatization reduces word inflections to root forms.',
      keyTakeaway: 'Clean canonical tokens shrink vocabulary size and unify meaning.'
    },
    {
      id: 'qa_2',
      partLabel: 'Part 2 · Word Embeddings',
      question: 'How do Word Embeddings represent semantic meaning mathematically?',
      answer: 'Map each word to a dense real-valued vector where semantically similar words ("king"/"queen") cluster close together in vector space.',
      keyTakeaway: 'Embeddings convert word meaning into computable geometry.'
    },
    {
      id: 'qa_3',
      partLabel: 'Part 3 · Transformers & Self-Attention',
      question: 'Why did Self-Attention in Transformers revolutionize NLP?',
      answer: 'Unlike sequential RNNs, Self-Attention lets every token attend directly to all other tokens in parallel, capturing long-range context and enabling Large Language Models (LLMs).',
      keyTakeaway: 'Parallel context resolution unlocked modern LLMs.'
    },
    {
      id: 'qa_4',
      partLabel: 'Part 4 · LLM Hallucinations & RAG',
      question: 'What causes LLM Hallucinations and how does RAG mitigate them?',
      answer: 'LLMs predict probable next tokens rather than verifying facts, sometimes fabricating plausible falsehoods (Hallucinations). Retrieval-Augmented Generation (RAG) grounds answers in verified retrieved documents.',
      keyTakeaway: 'Always verify generative outputs or ground them with RAG.'
    },
    {
      id: 'qa_5',
      partLabel: 'Part 5 · Computer Vision Task Hierarchy',
      question: 'Distinguish Image Classification, Object Detection, and Semantic Segmentation.',
      answer: 'Classification assigns one label to the whole image; Object Detection localizes multiple items with Bounding Boxes; Segmentation classifies every individual pixel.',
      keyTakeaway: 'Self-driving and surgery demand pixel-accurate segmentation or detection.'
    },
    {
      id: 'qa_6',
      partLabel: 'Part 6 · Digital Image Representation',
      question: 'How does a computer represent an RGB color image numerically?',
      answer: 'Grayscale is 2D (Height × Width, 0–255). RGB color is 3D (Height × Width × 3 channels for Red, Green, Blue), typically normalized by dividing by 255.',
      keyTakeaway: '3-channel tensors and [0,1] normalization are standard vision inputs.'
    },
    {
      id: 'qa_7',
      partLabel: 'Part 7 · Algorithmic Bias & Fairness',
      question: 'How does Algorithmic Bias arise and how do engineers mitigate it?',
      answer: 'Models inherit historical biases or underrepresentation present in training datasets. Mitigation requires balanced representation, fairness auditing across subgroups, and proxy-variable checks.',
      keyTakeaway: 'Unbalanced training data creates unfair real-world decisions.'
    },
    {
      id: 'qa_8',
      partLabel: 'Part 8 · Privacy, XAI & Human-in-the-loop',
      question: 'What ethical pillars govern responsible AI deployment?',
      answer: 'Data privacy/anonymization, Explainable AI (XAI) transparency, Human-in-the-loop oversight for medical/legal decisions, and combating Deepfakes.',
      keyTakeaway: 'AI assists human judgment; accountability stays human.'
    }
  ],
  exercises: buildExercises(
    'en_t2_u2_l2',
    [
      ['What initial NLP step splits text into words or subword units?', ['Pooling', 'Tokenization', 'Normalization', 'Gradient Descent'], 1, 'Tokenization breaks text into countable tokens.', 'medium'],
      ['Why do Word Embeddings outperform One-Hot vectors for NLP?', ['Place semantically related words near each other in dense vector space', 'Delete verbs', 'Use zero numbers', 'Always huge'], 0, 'Captures semantic similarity.', 'medium'],
      ['Which Transformer mechanism links every word to all other words in parallel?', ['Bubble Sort', 'Self-Attention', 'print()', 'No embeddings'], 1, 'Self-Attention solves long-range context in parallel.', 'medium'],
      ['When an LLM confidently invents fake citations or facts, it is called:', ['Overfitting', 'Hallucination', 'Stemming', 'Segmentation'], 1, 'Next-token prediction has no built-in truth check.', 'medium'],
      ['Which technique grounds LLM answers in retrieved verified documents?', ['Dropout', 'RAG (Retrieval-Augmented Generation)', 'Bubble Sort', 'Max Pooling'], 1, 'RAG injects factual retrieved context.', 'hard'],
      ['Which vision task draws Bounding Boxes around every detected car and pedestrian?', ['Image Classification', 'Object Detection', 'Stop Word removal', 'Stemming'], 1, 'Localizes and labels multiple objects.', 'medium'],
      ['How many color channel values represent one pixel in a standard RGB image?', ['1', '3 (Red, Green, Blue)', '10', '255'], 1, 'RGB has 3 channels.', 'medium'],
      ['Why divide image pixel values (0..255) by 255 before feeding a neural net?', ['Flip image', 'Normalize values to [0, 1] for faster, stabler gradient descent', 'Drop Blue', 'Halve width'], 1, 'Standard numeric normalization.', 'medium'],
      ['Which vision task labels every single pixel to trace exact tumor boundaries?', ['Semantic Segmentation', 'Image Classification', 'Tokenization', 'Stemming'], 0, 'Pixel-level classification.', 'hard'],
      ['Which are classic English Stop Words?', ['"algorithm"', '"the", "is", "in"', '"neural"', '"python"'], 1, 'High-frequency structural function words.', 'medium'],
      ['How does Lemmatization differ from Stemming?', ['Both delete sentence', 'Stemming chops suffixes crudely; Lemmatization uses dictionary/grammar to return valid root lemmas', 'Stemming is for images', 'Identical'], 1, 'Lemmatization yields real dictionary words.', 'hard'],
      ['Training a hiring model on 10 years of mostly single-group hires risks:', ['Extreme speed', 'Algorithmic Bias unfairly rejecting underrepresented candidates', 'Low RAM', 'Visual hallucination'], 1, 'Inherits historical imbalance.', 'medium'],
      ['What does Human-in-the-loop require in medical/judicial AI?', ['Manual power crank', 'A qualified human expert reviews and owns final high-stakes decisions', 'Writing binary manually', 'Banning deep nets'], 1, 'Preserves human accountability.', 'medium'],
      ['Why are Deepfakes a severe ethical and security threat?', ['Speed sorting', 'Generate hyper-realistic synthetic video/audio for fraud or disinformation', 'Boost contrast', 'Scale features'], 1, 'Requires verification and detection safeguards.', 'medium'],
      ['In LLMs, what does the Temperature parameter control?', ['CPU fan speed', 'Randomness/creativity vs deterministic conservatism in token sampling', 'Layer count', 'Image resolution'], 1, 'Low temperature yields focused factual output.', 'hard'],
      ['What does IoU (Intersection over Union) measure in Object Detection?', ['Text speed', 'Overlap accuracy between predicted and ground-truth bounding boxes', 'Linear regression', 'Color scale'], 1, 'Area of intersection divided by area of union.', 'hard'],
      ['How many total scalar numbers sit inside a 100×100 RGB image?', ['10,000', '30,000 (100 × 100 × 3)', '300', '255'], 1, 'Height × Width × 3 channels.', 'hard'],
      ['What does Sentiment Analysis detect in text?', ['Compiler syntax', 'Positive, negative, or neutral emotional polarity', 'Bounding boxes', 'Big-O'], 1, 'Used for product/customer feedback.', 'medium'],
      ['Which NLP task extracts people, companies, locations, and dates from text?', ['NER (Named Entity Recognition)', 'Stemming', 'Pooling', 'K-Means'], 0, 'Identifies structured real-world entities.', 'hard'],
      ['How does Data Augmentation (flipping/rotating images) help Computer Vision?', ['Destroys accuracy', 'Expands visual diversity to improve generalization and curb Overfitting', 'Deletes classes', 'Erases background'], 1, 'Builds invariance to orientation/lighting.', 'medium'],
      ['Why are huge deep neural nets often termed a "Black Box"?', ['Millions of interacting weights make individual decisions hard to explain intuitively', 'Zero numbers', 'One line of code', 'Open source'], 0, 'Addressed by Explainable AI (XAI).', 'medium'],
      ['How do engineers protect patient privacy before training medical AI?', ['Publish names & phones', 'Anonymization — strip PII before training', 'Public dump', 'Plaintext passwords'], 1, 'Privacy compliance requires removing PII.', 'medium'],
      ['How do Transformers disambiguate a word with two meanings in a sentence?', ['Pick dictionary #1', 'Self-Attention inspects surrounding words to resolve context', 'Delete word', 'Convert to RGB'], 1, 'Contextual embeddings shift per sentence.', 'medium'],
      ['Which step normalizes "playing" and "played" toward their shared base form?', ['Tokenization', 'Stemming / Lemmatization', 'Padding', 'RGB Scaling'], 1, 'Reduces morphological variants.', 'medium'],
      ['Compare fruit factory sorting vs robotic surgery vision needs:', ['Sorting uses Classification; surgery needs pixel-level Segmentation', 'Both use Clustering', 'Surgery needs no camera', 'Classification is harder'], 0, 'Surgical precision demands pixel boundaries.', 'hard'],
      ['What improves LLM reliability in Prompt Engineering?', ['Vague 2-word prompts', 'Clear role, context, constraints, and desired output format', 'Delete punctuation', 'Random pixels'], 1, 'Structured prompts guide model attention.', 'medium'],
      ['A face detector hits 98% on one demographic and 72% on another. Why?', ['Broken lens', 'Representation Bias in training data', 'Low power', 'High Dropout'], 1, 'Uneven group sampling hurts minority accuracy.', 'hard'],
      ['Which shows word-level Tokenization?', ['"Artificial Intelligence"', '["Artificial", "Intelligence"]', '255', '[0.1, 0.9]'], 1, 'List of separated lexical tokens.', 'medium'],
      ['Why can simply dropping "gender" or "race" columns fail to remove Algorithmic Bias?', ['Proxy Variables (like ZIP code or school) correlate and leak the same bias indirectly', 'Algorithm crashes without it', 'Columns cannot drop', 'Raises Big-O'], 0, 'Must audit subgroup outcomes directly.', 'hard'],
      ['What is the goal of Explainable AI (XAI)?', ['Hide logic', 'Provide human-understandable reasons justifying model decisions', 'Add weights', 'Skip data'], 1, 'Improves trust and error auditing.', 'medium']
    ],
    [
      ['Trace the NLP preprocessing pipeline from raw text to Word Embeddings.', ['tokenization', 'stop words', 'lemmatization', 'embeddings'], 'Tokenize text into units, clean punctuation/Stop Words carefully, normalize inflections via Stemming/Lemmatization, and map tokens to dense semantic Embedding vectors.', 'Converts unstructured text into meaningful math.', 'medium'],
      ['How did Transformer Self-Attention overcome RNN limitations?', ['parallel', 'context', 'attention', 'long-range'], 'RNNs process tokens sequentially and forget distant context; Self-Attention computes all pairwise token relationships in parallel, preserving long-range meaning.', 'Enabled modern LLMs.', 'hard'],
      ['Contrast Classification, Object Detection, and Semantic Segmentation.', ['classification', 'bounding box', 'pixel', 'segmentation'], 'Classification labels the whole image; Detection locates multiple objects with Bounding Boxes; Segmentation classifies every individual pixel.', 'Increasing spatial granularity.', 'medium'],
      ['Define LLM Hallucination and explain how RAG reduces it.', ['fabricate', 'probability', 'retrieval', 'rag'], 'Hallucinations are fluent false claims arising from probabilistic next-token prediction; RAG retrieves authoritative documents into context so answers stay grounded.', 'Improves factual reliability.', 'hard'],
      ['Analyze how Algorithmic Bias emerges and how engineers prevent it.', ['data', 'imbalance', 'audit', 'proxy'], 'Originates from biased historical datasets, underrepresentation, or proxy variables; prevented via balanced data collection, subgroup fairness audits, and proxy review.', 'Fairness requires proactive auditing.', 'hard'],
      ['Explain 3D RGB image tensor representation and /255 normalization.', ['channels', 'rgb', 'normalize', '255'], 'RGB images form Height × Width × 3 tensors (0–255 per channel); dividing by 255 scales inputs to [0, 1] for steady gradient optimization.', 'Standard vision preprocessing.', 'medium'],
      ['Why are XAI and Human-in-the-loop critical in healthcare and criminal justice AI?', ['accountability', 'explain', 'human', 'stakes'], 'High-stakes decisions impact human lives; clinicians/judges need explainable rationales and final override authority to catch AI errors.', 'Supports safe human oversight.', 'medium'],
      ['Compare Stemming vs Lemmatization and state when Lemmatization is preferred.', ['stem', 'dictionary', 'accurate', 'context'], 'Stemming slices suffixes heuristically (sometimes yielding non-words); Lemmatization uses vocabulary and grammar to produce valid dictionary lemmas, preferred when linguistic precision matters.', 'Higher accuracy over raw speed.', 'hard'],
      ['Explain how Data Augmentation improves Computer Vision robustness.', ['rotate', 'diversity', 'overfitting', 'generalize'], 'Applies realistic transforms (flips, rotations, crops) during training so models learn invariant features without overfitting fixed pixel positions.', 'Multiplies effective dataset diversity.', 'medium'],
      ['Explain Word Embeddings and how Cosine Similarity measures semantic closeness.', ['vector', 'space', 'meaning', 'cosine'], 'Words become dense vectors capturing contextual meaning; similar words point in similar directions measured by Cosine Similarity.', 'Powers semantic search and RAG.', 'hard']
    ],
    [
      ['A hiring classifier dropped "City" and "Name" columns yet still penalized applicants from specific neighborhoods.', 'What likely caused the persistent bias?', ['ReLU bug', 'Proxy Variables (like school name or postal code) correlated with those neighborhoods', 'Low GPU', 'Large batch size'], 1, 'Indirect proxies reintroduce sensitive correlations.', 'hard'],
      ['An LLM generated 5 convincing academic citations that do not exist in any library.', 'Identify the issue and architectural remedy:', ['Underfitting -> add layers', 'Hallucination -> ground responses via RAG over real research databases', 'Dropout -> remove it', 'Stemming'], 1, 'Fabricated references are classic LLM hallucinations.', 'medium'],
      ['An agricultural drone system must measure the exact percentage of diseased leaf surface area.', 'Which vision task is required?', ['Image Classification', 'Semantic Segmentation to label diseased vs healthy pixels', 'Sentiment Analysis', 'One-Hot Encoding'], 1, 'Surface area measurement demands pixel-level masks.', 'hard'],
      ['A retail camera logs shopper faces and sells identity profiles without consent.', 'Which ethical principles are violated?', ['Vanishing gradient & Big-O', 'Privacy, informed consent, and data governance', 'Underfitting', 'Bubble Sort'], 1, 'Covert biometric tracking violates user privacy.', 'medium'],
      ['A sentiment classifier removed "not" and "never" as Stop Words, causing "not good" to score identically to "good".', 'What pipeline change fixes this?', ['Remove Tokenization', 'Exclude negation words from the Stop Words removal list', 'Raise learning rate', 'Add Pooling'], 1, 'Negations invert sentiment polarity and must be preserved.', 'hard']
    ],
    [
      ['AI discipline enabling computers to understand, analyze, and generate human language.', ['nlp', 'natural language processing'], 'Natural Language Processing (NLP)', 'Powers translation, chatbots, and search.', 'medium'],
      ['Splitting raw text into discrete words or subword units.', ['tokenization'], 'Tokenization', 'First numerical step in NLP.', 'medium'],
      ['Dense vector representations encoding semantic word relationships.', ['word embeddings', 'embeddings'], 'Word Embeddings', 'Clusters related concepts geometrically.', 'medium'],
      ['Neural architecture relying on Self-Attention for parallel sequence modeling.', ['transformers', 'transformer'], 'Transformers', 'Backbone of modern LLMs.', 'medium'],
      ['Attention mechanism connecting every token to every other token in parallel.', ['self-attention'], 'Self-Attention', 'Captures long-range context.', 'hard'],
      ['Confident generation of fabricated or factually false LLM statements.', ['hallucination'], 'Hallucination', 'Mitigated via RAG.', 'medium'],
      ['Architecture combining document retrieval with LLM generation for factual accuracy.', ['rag', 'retrieval-augmented generation'], 'Retrieval-Augmented Generation (RAG)', 'Grounds outputs in external sources.', 'hard'],
      ['AI subfield extracting semantic understanding from images and video.', ['computer vision', 'cv'], 'Computer Vision', 'Powers autonomous perception.', 'medium'],
      ['Vision task predicting class labels and Bounding Boxes for multiple objects.', ['object detection'], 'Object Detection', 'Localizes objects in scenes.', 'medium'],
      ['Vision task assigning a class label to every individual pixel.', ['semantic segmentation', 'segmentation'], 'Semantic Segmentation', 'Traces precise object boundaries.', 'hard'],
      ['Rectangular coordinates enclosing a detected object in an image.', ['bounding box'], 'Bounding Box', 'Outputs (x, y, width, height).', 'medium'],
      ['Hyper-realistic synthetic media generated via deep learning for impersonation.', ['deepfake'], 'Deepfake', 'Poses misinformation and fraud risks.', 'medium'],
      ['Unfair systematic skew in model decisions caused by flawed data or proxies.', ['algorithmic bias', 'bias'], 'Algorithmic Bias', 'Requires fairness auditing.', 'medium'],
      ['Common filler words sometimes stripped during text preprocessing.', ['stop words'], 'Stop Words', 'Handle negations carefully.', 'medium'],
      ['Reducing a word to its valid dictionary base form using grammar.', ['lemmatization'], 'Lemmatization', 'More accurate than crude stemming.', 'hard'],
      ['Heuristically stripping word suffixes to a shared stem.', ['stemming'], 'Stemming', 'Fast lexical normalization.', 'hard'],
      ['Determining positive, negative, or neutral tone in text.', ['sentiment analysis'], 'Sentiment Analysis', 'Tracks customer opinion.', 'medium'],
      ['Extracting named people, organizations, and places from unstructured text.', ['ner', 'named entity recognition'], 'Named Entity Recognition (NER)', 'Structures text entities.', 'hard'],
      ['Generating transformed training images (flips, crops) to boost diversity.', ['data augmentation'], 'Data Augmentation', 'Reduces vision overfitting.', 'medium'],
      ['Design keeping human experts in final authority over high-stakes AI outputs.', ['human-in-the-loop'], 'Human-in-the-loop', 'Ensures accountability.', 'medium'],
      ['Methods making AI model reasoning transparent and interpretable to humans.', ['explainable ai', 'xai'], 'Explainable AI (XAI)', 'Opens the black box.', 'medium'],
      ['Opaque complex model whose internal decision logic is hard to inspect.', ['black box'], 'Black Box', 'Common in large deep networks.', 'medium'],
      ['Indirect feature correlated with a protected attribute that leaks bias.', ['proxy variable'], 'Proxy Variable', 'Complicates naive fairness fixes.', 'hard'],
      ['Object detection metric computing predicted-vs-truth box overlap.', ['iou', 'intersection over union'], 'Intersection over Union (IoU)', '1.0 indicates perfect box match.', 'hard'],
      ['Removing personally identifiable fields before dataset training.', ['anonymization'], 'Anonymization', 'Protects user privacy.', 'medium'],
      ['LLM sampling hyperparameter tuning creativity vs determinism.', ['temperature'], 'Temperature', 'Lower values yield steadier facts.', 'hard'],
      ['Massive Transformer models trained on vast corpora to generate language.', ['llm', 'large language models'], 'Large Language Models (LLMs)', 'Foundation of generative text AI.', 'medium'],
      ['Standard 3-channel color encoding (Red, Green, Blue) for digital images.', ['rgb'], 'RGB Color Model', 'Channels range 0–255.', 'medium'],
      ['Crafting structured instructions and context to steer LLM outputs.', ['prompt engineering'], 'Prompt Engineering', 'Improves output precision.', 'medium'],
      ['Angular similarity metric comparing two embedding vectors.', ['cosine similarity'], 'Cosine Similarity', 'Drives vector search in RAG.', 'hard']
    ]
  )
};

const enT2U2Bank = buildUnitBank(
  'en_t2_u2',
  [enT2U2L1, enT2U2L2],
  [
    ['Evaluate ReLU(7) and ReLU(-3):', ['7 and -3', '7 and 0', '0 and 3', '1 and 0'], 1, 'ReLU passes positives and zeroes negatives.', 'medium'],
    ['Which Transformer component links all words in parallel?', ['Max Pooling', 'Self-Attention', 'K-Means', 'Bubble Sort'], 1, 'Self-Attention computes parallel context.', 'medium'],
    ['Which vision task assigns a single label to the entire image?', ['Segmentation', 'Object Detection', 'Image Classification', 'NER'], 2, 'Global image label.', 'medium'],
    ['How do you prevent an LLM from hallucinating private company policies?', ['Raise Temperature to 2.0', 'Use RAG grounded in approved company policy docs', 'Remove hidden layer', 'Drop tokenization'], 1, 'RAG supplies verified context.', 'hard'],
    ['Which activation turns logits into probabilities summing to 1 across classes?', ['ReLU', 'Softmax', 'Step', 'Tanh'], 1, 'Standard multi-class output.', 'medium'],
    ['When does Early Stopping trigger?', ['Both train & val drop', 'Validation loss rises steadily while train loss drops', 'After 1 sample', 'Weights equal 1'], 1, 'Signals Overfitting onset.', 'hard'],
    ['What input shape matches a 64×64 RGB image in a CNN?', ['(64, 64, 1)', '(64, 64, 3)', '(64, 3)', '(3, 1)'], 1, 'RGB has 3 color channels.', 'medium'],
    ['What does Dropout(0.3) achieve during training?', ['Shrinks images', 'Prevents reliance on specific neurons to cut Overfitting', 'Speeds HDD', 'Zeroes inputs forever'], 1, 'Improves robustness.', 'medium'],
    ['What accurately describes Algorithmic Bias?', ['Intentional bias invented by CPU', 'Bias learned from skewed historical training data or proxy features', 'Python syntax error', 'More epochs'], 1, 'Models mirror dataset skew.', 'medium'],
    ['What role does Chain Rule play in deep learning?', ['Joins SQL tables', 'Computes multi-layer derivatives during Backpropagation', 'Splits image tiles', 'Strips stop words'], 1, 'Enables deep weight updates.', 'hard']
  ],
  [
    ['Connect Backpropagation and Learning Rate in updating neural weights.', ['backpropagation', 'gradient', 'learning rate', 'weight'], 'Backpropagation computes error gradients per weight; Learning Rate scales those gradients subtracted from current weights to descend the loss surface.', 'Together they drive parameter optimization.', 'hard'],
    ['Compare CNNs and Transformers regarding domain strength and core mechanism.', ['cnn', 'filter', 'transformer', 'attention'], 'CNNs excel at spatial image grids via local filters and pooling; Transformers excel at sequences and language via parallel Self-Attention.', 'Architecture matches data geometry.', 'hard'],
    ['Explain why Black Box opacity worries clinicians and how XAI helps.', ['black box', 'explain', 'trust', 'medical'], 'Doctors need justification before acting on automated tumor diagnoses; XAI highlights influential regions/features to support clinical verification.', 'Builds safe clinical adoption.', 'hard'],
    ['Explain how Tokenization and Word Embeddings collaborate in NLP.', ['tokenization', 'vector', 'meaning', 'numbers'], 'Tokenization segments text into lexical units, and Embeddings map each unit to a semantic coordinate vector usable by neural math.', 'Bridges text and tensor math.', 'medium'],
    ['How do AI engineers balance model utility with user data privacy?', ['anonymization', 'consent', 'privacy', 'pii'], 'Strip PII via anonymization, obtain informed consent, and minimize retained sensitive attributes.', 'Privacy by design.', 'medium']
  ],
  [
    ['A medical vision developer left Dropout(0.5) active during live hospital inference, causing predictions on the same scan to fluctuate.', 'What went wrong?', ['0.5 too big', 'Left Dropout enabled during evaluation instead of switching to deterministic inference mode', 'Images are RGB', 'Used ReLU'], 1, 'Disable Dropout during inference (model.eval()).', 'hard'],
    ['A legacy RNN translator forgets the grammatical subject in 40-word sentences.', 'Which architecture fixes this directly?', ['Single Perceptron', 'Transformers using Self-Attention to link distant words directly', 'Bubble Sort', 'K-Means'], 1, 'Self-Attention resolves long-range dependencies.', 'medium'],
    ['A retail LLM chatbot told a customer "90-day returns" when actual policy is 14 days.', 'Name the failure and solution:', ['Hallucination — fix using RAG connected to official policy documents', 'Vanishing gradient — ReLU', 'Data bias — Pooling', 'Underfitting'], 0, 'Grounding via RAG prevents fabricated policies.', 'medium'],
    ['An engineer evaluated a pedestrian detector solely with Classification Accuracy instead of IoU and Recall.', 'Why is this dangerous?', ['Accuracy ignores bounding-box localization precision (IoU) and missed pedestrians (Recall)', 'Camera lacks RGB', 'GPU too slow', 'No risk'], 0, 'Safety requires tight boxes and near-100% Recall.', 'hard'],
    ['After stripping "not" and "never" as Stop Words, a review analyzer labeled "not good" as positive.', 'What must change in the NLP pipeline?', ['Drop Tokenization', 'Preserve negation words by excluding them from Stop Words removal', 'Raise learning rate', 'Add Pooling'], 1, 'Negation reverses sentiment.', 'hard']
  ],
  [
    ['Neural architecture stacking multiple hidden layers for hierarchical feature learning.', ['deep learning'], 'Deep Learning', 'Core of modern AI.', 'medium'],
    ['Sliding 2D weight matrix extracting spatial features in CNNs.', ['filter', 'kernel'], 'Filter / Kernel', 'Detects edges and textures.', 'medium'],
    ['Regularization layer randomly zeroing activations during training.', ['dropout'], 'Dropout', 'Prevents overfitting.', 'medium'],
    ['Multi-class output activation yielding probabilities summing to 1.', ['softmax'], 'Softmax', 'Used for mutually exclusive classes.', 'medium'],
    ['Deep-net training stall where early gradients shrink toward zero.', ['vanishing gradient'], 'Vanishing Gradient', 'Fixed with ReLU/residuals.', 'hard'],
    ['Plausible yet fabricated factual output from a generative LLM.', ['hallucination'], 'Hallucination', 'Reduced by RAG.', 'medium'],
    ['Grounding LLM generation in verified retrieved passages.', ['rag', 'retrieval-augmented generation'], 'RAG', 'Boosts factual accuracy.', 'hard'],
    ['Pixel-level classification tracing exact object boundaries.', ['semantic segmentation', 'segmentation'], 'Semantic Segmentation', 'Used in medical & autonomous vision.', 'hard'],
    ['Overlap ratio assessing predicted vs ground-truth Bounding Boxes.', ['iou'], 'IoU (Intersection over Union)', 'Standard detection metric.', 'hard'],
    ['Keeping human experts in oversight of critical AI decisions.', ['human-in-the-loop'], 'Human-in-the-loop', 'Maintains ethical accountability.', 'medium']
  ]
);

export const LANGUAGES_TERM2_UNITS: UnitData[] = [
  {
    id: 'en_t2_u1',
    termId: 'term2',
    track: 'languages',
    order: 1,
    title: 'Unit 3: Artificial Intelligence & Machine Learning',
    subtitle: 'Intelligent agents, search algorithms, supervised/unsupervised/RL & evaluation',
    lessons: [enT2U1L1, enT2U1L2],
    unitBank: enT2U1Bank,
  },
  {
    id: 'en_t2_u2',
    termId: 'term2',
    track: 'languages',
    order: 2,
    title: 'Unit 4: Deep Learning, NLP, Vision & Responsible AI',
    subtitle: 'Neural nets, backpropagation, Transformers, computer vision & AI ethics',
    lessons: [enT2U2L1, enT2U2L2],
    unitBank: enT2U2Bank,
  },
];

export const LANGUAGES_TERM2_CURRICULUM: TermCurriculum = {
  termId: 'term2',
  track: 'languages',
  title: 'Term 2 — Artificial Intelligence & Deep Learning',
  subtitle: 'Programming & Artificial Intelligence Curriculum (Languages Track)',
  units: LANGUAGES_TERM2_UNITS,
};
