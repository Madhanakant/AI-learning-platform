/* ---------------------------- DOMAIN DATA ------------------------------ */

const ROLES = {
  data_analyst: {
    name: "Data Analyst",
    blurb: "Turns raw data into decisions using SQL, Python and statistics.",
    skills: [
      { id:'sql',    name:'SQL Querying',                 target:80, weight:3 },
      { id:'python', name:'Python for Data Analysis',      target:75, weight:3 },
      { id:'stats',  name:'Statistics & Probability',      target:70, weight:2 },
      { id:'dataviz',name:'Data Visualization',            target:75, weight:2 },
      { id:'excel',  name:'Excel & Spreadsheets',          target:65, weight:1 },
      { id:'comm',   name:'Business Communication',        target:60, weight:1 },
    ]
  },
  frontend_dev: {
    name: "Frontend Developer",
    blurb: "Builds accessible, performant user interfaces for the web.",
    skills: [
      { id:'js',     name:'JavaScript Fundamentals',       target:85, weight:3 },
      { id:'htmlcss',name:'HTML/CSS & Responsive Design',  target:80, weight:2 },
      { id:'react',  name:'React.js',                      target:75, weight:3 },
      { id:'perf',   name:'Web Performance & Accessibility',target:65, weight:2 },
      { id:'git',    name:'Version Control (Git)',         target:60, weight:1 },
      { id:'uiux',   name:'UI/UX Collaboration',           target:60, weight:1 },
    ]
  },
  ai_engineer: {
    name: "AI / ML Engineer",
    blurb: "Builds, evaluates and ships machine learning and LLM features.",
    skills: [
      { id:'python', name:'Python for Data Analysis',   target:80, weight:3 },
      { id:'ml',     name:'Machine Learning Basics',    target:80, weight:3 },
      { id:'dl',     name:'Deep Learning',              target:70, weight:2 },
      { id:'llm',    name:'LLMs & Prompting',           target:70, weight:2 },
      { id:'stats',  name:'Statistics & Probability',   target:70, weight:2 },
      { id:'git',    name:'Version Control (Git)',      target:60, weight:1 },
    ]
  },
  backend_dev: {
    name: "Backend Developer",
    blurb: "Designs APIs, data storage and reliable services.",
    skills: [
      { id:'api',      name:'HTTP & REST APIs',           target:80, weight:3 },
      { id:'sql',      name:'SQL Querying',               target:75, weight:3 },
      { id:'dsa',      name:'Data Structures & Algorithms', target:70, weight:2 },
      { id:'security', name:'Web Security',               target:70, weight:2 },
      { id:'docker',   name:'Docker & Containers',        target:60, weight:1 },
      { id:'git',      name:'Version Control (Git)',      target:65, weight:1 },
    ]
  }
};

// Adaptive question bank: 3 difficulty tiers per skill (t1 easy, t2 medium, t3 hard)
const QUESTIONS = {
  sql: {
    t1:{q:"Which SQL clause filters rows before any grouping happens?", o:["WHERE","HAVING","GROUP BY","ORDER BY"], a:0},
    t2:{q:"Which JOIN returns all rows from the left table plus matched rows from the right?", o:["INNER JOIN","LEFT JOIN","RIGHT JOIN","CROSS JOIN"], a:1},
    t3:{q:"Without LIMIT/OFFSET, which approach correctly finds the 2nd highest salary?", o:["MAX(salary) with a subquery that excludes the overall MAX","AVG(salary)","COUNT(*) of salaries","GROUP BY salary alone"], a:0},
  },
  python: {
    t1:{q:"Which Python structure stores unordered key-value pairs?", o:["List","Tuple","Dictionary","Set"], a:2},
    t2:{q:"Which pandas method replaces missing values in a DataFrame?", o:["dropna()","fillna()","isnull()","merge()"], a:1},
    t3:{q:"Which is the most efficient way to apply an operation across a pandas column?", o:["A for-loop with .append()","iterrows() loop","Direct vectorized operation (col * 2)","apply() with a slow Python lambda"], a:2},
  },
  stats: {
    t1:{q:"What does the mean primarily describe about a dataset?", o:["Spread","Central tendency","Correlation","Variance"], a:1},
    t2:{q:"A p-value below 0.05 is typically interpreted as:", o:["Strong support for the null hypothesis","A statistically significant result","No relationship exists","Proof the data is normal"], a:1},
    t3:{q:"Which statistic is most robust to outliers?", o:["Mean","Standard deviation","Median","Range"], a:2},
  },
  dataviz: {
    t1:{q:"Which chart best shows the proportion of a whole?", o:["Line chart","Pie chart","Scatter plot","Histogram"], a:1},
    t2:{q:"Which chart is best for showing a trend over time?", o:["Bar chart","Line chart","Pie chart","Box plot"], a:1},
    t3:{q:"Which practice avoids misleading area perception in bar charts?", o:["Starting the y-axis at zero","Using 3D bars","Random colour palettes","Sorting bars alphabetically"], a:0},
  },
  excel: {
    t1:{q:"Which function returns the average of a range?", o:["SUM","AVERAGE","COUNT","MAX"], a:1},
    t2:{q:"Which feature lets you interactively summarise a large dataset?", o:["Conditional Formatting","Pivot Table","Data Validation","Freeze Panes"], a:1},
    t3:{q:"Which formula performs a reliable exact-match lookup?", o:["=VLOOKUP(val,range,col,TRUE)","=VLOOKUP(val,range,col,FALSE)","=SUM(range)","=AVERAGEIF(range)"], a:1},
  },
  comm: {
    t1:{q:"In a stakeholder report, what should appear first?", o:["Raw data tables","Executive summary","Appendix","Methodology"], a:1},
    t2:{q:"Presenting data insights to non-technical stakeholders, you should:", o:["Use heavy technical jargon","Focus on business impact with simple visuals","Show only raw SQL queries","Avoid visuals entirely"], a:1},
    t3:{q:"The most effective way to justify a data-driven recommendation is to:", o:["State a strong opinion","Tie the insight to a measurable business outcome","Write the longest report possible","Cite only internal opinions"], a:1},
  },
  js: {
    t1:{q:"Which keyword declares a block-scoped variable?", o:["var","let","function","global"], a:1},
    t2:{q:"What does '===' check for in JavaScript?", o:["Value only","Type only","Both value and type","Neither"], a:2},
    t3:{q:"What best describes a closure?", o:["A loop that never terminates","A function bundled with its lexical scope","An array type","A CSS property"], a:1},
  },
  htmlcss: {
    t1:{q:"Which tag defines the largest heading?", o:["<h6>","<heading>","<h1>","<head>"], a:2},
    t2:{q:"Which CSS property sets the direction of a flex layout?", o:["flex-direction","position","float","display:block"], a:0},
    t3:{q:"Which approach best ensures responsive design across devices?", o:["Fixed pixel widths only","Media queries with relative units","Tables for layout","Disabling zoom"], a:1},
  },
  react: {
    t1:{q:"How is data passed from a parent to a child component?", o:["State","Props","Refs","Global variables"], a:1},
    t2:{q:"Which hook manages local state in a function component?", o:["useEffect","useState","useMemo","useRef"], a:1},
    t3:{q:"What does the dependency array in useEffect control?", o:["Nothing, it's cosmetic","When the effect re-runs","Component props directly","It replaces useState"], a:1},
  },
  perf: {
    t1:{q:"Which HTML attribute improves image accessibility?", o:["title","alt","style","class"], a:1},
    t2:{q:"Which technique most reduces initial page load time?", o:["Loading all JS synchronously","Code splitting / lazy loading","Inlining all CSS everywhere","Disabling caching"], a:1},
    t3:{q:"Which metric measures time until the largest visible element renders?", o:["FID","LCP","CLS","TTFB"], a:1},
  },
  git: {
    t1:{q:"Which command creates a new branch?", o:["git branch <name>","git commit","git push","git clone"], a:0},
    t2:{q:"What does 'git merge' do?", o:["Deletes a branch","Combines changes from one branch into another","Uploads code to a remote","Creates a new repo"], a:1},
    t3:{q:"What is best practice when resolving a merge conflict?", o:["Delete all conflicting code","Manually review and reconcile both changes","Force-push over the other branch","Ignore it and commit anyway"], a:1},
  },
  uiux: {
    t1:{q:"What is a wireframe primarily used for?", o:["Final pixel-perfect design","Low-fidelity layout structure","Backend logic","Database schema"], a:1},
    t2:{q:"Why run usability tests before shipping a feature?", o:["They aren't important","They surface real user friction early","They replace design entirely","They're only for compliance"], a:1},
    t3:{q:"What best describes a good design-to-dev handoff?", o:["A verbal description only","Documented specs with tokens, assets and states","A single screenshot","No documentation needed"], a:1},
  },
  ml: {
    t1:{q:"What is supervised learning?", o:["Learning from labelled examples", "Grouping unlabelled data", "Learning only from rewards", "Writing rules by hand"], a:0},
    t2:{q:"A model scores well on training data but badly on new data. This is:", o:["Overfitting", "Underfitting", "Normalisation", "Convergence"], a:0},
    t3:{q:"For rare fraud cases, why can accuracy mislead?", o:["Predicting 'no fraud' always can score high", "It cannot be computed", "It ignores the majority class", "It needs probabilities"], a:0},
  },
  dl: {
    t1:{q:"What does an activation function add to a network?", o:["Non-linearity", "More training data", "Labels", "A database"], a:0},
    t2:{q:"What does backpropagation compute?", o:["Gradients of the loss for each weight", "The dataset size", "The test labels", "The learning rate"], a:0},
    t3:{q:"What is dropout mainly used for?", o:["Reducing overfitting", "Loading data faster", "Increasing image size", "Removing labels"], a:0},
  },
  llm: {
    t1:{q:"What is a prompt?", o:["The input text given to a language model", "The model's weights", "A training server", "A test metric"], a:0},
    t2:{q:"What does retrieval-augmented generation add?", o:["Relevant documents in the model's context", "New weights on every request", "A larger GPU", "A second user"], a:0},
    t3:{q:"Best way to check that an LLM feature works?", o:["Test it on a set of examples with known expectations", "Try one prompt once", "Ask the model if it is right", "Read its marketing page"], a:0},
  },
  api: {
    t1:{q:"Which HTTP method is used to read a resource?", o:["GET", "POST", "DELETE", "PATCH"], a:0},
    t2:{q:"Which status code means a resource was not found?", o:["404", "200", "301", "500"], a:0},
    t3:{q:"What makes a request idempotent?", o:["Repeating it has the same effect as sending it once", "It never fails", "It has no headers", "It is encrypted"], a:0},
  },
  dsa: {
    t1:{q:"Which structure is first in, first out?", o:["Queue", "Stack", "Tree", "Hash map"], a:0},
    t2:{q:"Time complexity of binary search on a sorted array?", o:["O(log n)", "O(n)", "O(n²)", "O(1)"], a:0},
    t3:{q:"Average lookup time in a well-sized hash table?", o:["O(1)", "O(n log n)", "O(log n)", "O(n²)"], a:0},
  },
  security: {
    t1:{q:"How should passwords be stored?", o:["As salted, slow hashes", "As plain text", "As reversible Base64", "In a cookie"], a:0},
    t2:{q:"What prevents SQL injection?", o:["Parameterised queries", "Longer table names", "Hiding the URL", "Using GET requests"], a:0},
    t3:{q:"Where should a secret API key live?", o:["In server-side configuration", "In front-end JavaScript", "In a public repository", "In the page's HTML"], a:0},
  },
  docker: {
    t1:{q:"What is a container image?", o:["A packaged template used to start containers", "A screenshot", "A running virtual server", "A network cable"], a:0},
    t2:{q:"Which file describes how to build an image?", o:["Dockerfile", "README.md", "package.lock", "index.html"], a:0},
    t3:{q:"How do you keep data after a container is removed?", o:["Store it in a volume", "Write it to the container layer", "Restart the image", "Rename the container"], a:0},
  },
};

// Re-test bank: never used in the first assessment. Format: [question, correct answer, ...wrong answers].
// Options are shuffled when shown, and a learner is never asked the same re-test question twice.
const RETEST = {
  sql: [
    ["Which clause filters groups after aggregation?","HAVING","WHERE","ORDER BY","LIMIT"],
    ["What does COUNT(column) ignore?","NULL values","Duplicate values","Zero values","Empty strings"],
    ["Which keyword removes duplicate rows from a result?","DISTINCT","UNIQUE","SINGLE","DIFFERENT"],
    ["How do you test whether a value is missing?","col IS NULL","col = NULL","col == NULL","col = ''"],
    ["What does UNION ALL do that UNION does not?","Keeps duplicate rows","Sorts the result","Joins on a key","Removes NULL rows"],
    ["Which window function gives tied rows the same rank with no gaps afterwards?","DENSE_RANK()","RANK()","ROW_NUMBER()","NTILE()"],
  ],
  python: [
    ["Which pandas method summarises rows by category?","groupby()","concat()","astype()","rename()"],
    ["What does df.shape return?","Row and column counts","Column data types","The first five rows","Memory used"],
    ["Which selects rows by index label?","df.loc","df.iloc","df.dtypes","df.axes"],
    ["What does df.merge() do?","Joins two DataFrames on keys","Stacks a column into rows","Sorts by several columns","Drops repeated rows"],
    ["What is len(set([1, 2, 2, 3]))?","3","4","2","1"],
    ["Which creates a list of squares in one expression?","[x*x for x in nums]","{x*x in nums}","list(x*x) in nums","nums.square()"],
  ],
  stats: [
    ["What is the median of 3, 9, 4, 10, 5?","5","4","6.2","9"],
    ["What does a correlation of -0.9 indicate?","A strong negative linear relationship","A weak positive relationship","No linear relationship","That one variable causes the other"],
    ["What happens to standard error as sample size grows?","It decreases","It increases","It stays the same","It becomes negative"],
    ["A Type I error means:","Rejecting a true null hypothesis","Keeping a false null hypothesis","Using too small a sample","Measuring the wrong variable"],
    ["Two fair coins are tossed. What is P(two heads)?","0.25","0.5","0.75","0.33"],
    ["In a right-skewed distribution, the mean is usually:","Greater than the median","Less than the median","Equal to the median","Equal to the mode"],
  ],
  dataviz: [
    ["Which chart shows the relationship between two numeric variables?","Scatter plot","Pie chart","Stacked bar chart","Gauge"],
    ["Which chart shows the distribution of one numeric variable?","Histogram","Line chart","Treemap","Radar chart"],
    ["Which palette suits values running from low to high?","Sequential","Categorical","Random","Rainbow"],
    ["How should you help colour-blind readers?","Add labels or shapes besides colour","Use red and green only","Increase saturation","Remove the legend"],
    ["Which is usually easiest for comparing 15 categories?","Sorted horizontal bars","A pie chart","A 3D column chart","A donut chart"],
    ["What is a risk of a dual-axis chart?","It can suggest a false relationship","It cannot show time","It hides all labels","It requires 3D"],
  ],
  excel: [
    ["Which reference stays fixed when a formula is copied?","$A$1","A1","A:1","#A1"],
    ["Which function adds values meeting one condition?","SUMIF","COUNTIF","SUM","IFERROR"],
    ["What does COUNTA count?","Non-empty cells","Numeric cells only","Blank cells","Unique values"],
    ["Which function returns a fallback when a formula errors?","IFERROR","ISBLANK","AND","ROUND"],
    ["Which feature restricts a cell to a list of choices?","Data Validation","Conditional Formatting","Freeze Panes","Text to Columns"],
    ["What does XLOOKUP do by default?","Finds an exact match","Finds an approximate match","Sorts the data first","Returns every match"],
  ],
  comm: [
    ["What should you settle before writing a report?","Who will read it and what they decide","Which font to use","How long it can be","How many charts fit"],
    ["Which sentence is clearest?","Sales fell 8% in March.","A decrease in sales was observed.","Sales saw some downward movement.","It can be noted that sales declined."],
    ["A finding rests on a small sample. You should:","State the limitation plainly","Leave it out of the report","Present it as certain","Hide it in an appendix"],
    ["A good chart title usually:","States the main takeaway","Repeats the axis labels","Names the software used","Is left blank"],
    ["A stakeholder asks for something unclear. First you:","Ask what decision it will support","Build every possible chart","Wait for them to follow up","Send the raw data"],
    ["A useful meeting follow-up lists:","Decisions, owners and dates","Every sentence spoken","Only who attended","Your private opinions"],
  ],
  js: [
    ["What does typeof null return?",'"object"','"null"','"undefined"','"number"'],
    ["Which array method returns a new array of transformed items?","map()","forEach()","push()","splice()"],
    ["What does const prevent?","Reassigning the variable","Changing object properties","Reading the variable early","Using it in a loop"],
    ["What does await do inside an async function?","Pauses that function until the promise settles","Blocks the whole browser","Cancels the promise","Runs code on another computer"],
    ["Which value is falsy?","0",'"0"',"[]","{}"],
    ["When does a setTimeout callback with 0 ms run?","After the current code finishes","Immediately, mid-statement","Before promise callbacks","Only after a page reload"],
  ],
  htmlcss: [
    ["With box-sizing: border-box, width includes:","Content, padding and border","Content only","Content and margin","Margin and border"],
    ["Which unit is relative to the root font size?","rem","px","pt","cm"],
    ["Which selector has the highest specificity?","#main","div p",".card","article"],
    ["Which creates two equal grid columns?","grid-template-columns: 1fr 1fr","grid-columns: 2","flex-columns: 2","display: two-column"],
    ["Which element should a clickable action use?","<button>","<div>","<span>","<b>"],
    ["What does the viewport meta tag affect?","Layout width on mobile devices","Search ranking keywords","Server caching","Font downloads"],
  ],
  react: [
    ["Why give list items a key?","So React can match items between renders","To style each item","To encrypt the data","To sort the list"],
    ["How should you update an array in state?","Create a new array","Call push() on it","Edit an index directly","Reassign the state variable"],
    ["What is a controlled input?","One whose value comes from state","One that is disabled","One inside a form tag","One read only through the DOM"],
    ["Where is a value computed from props best calculated?","During rendering","In an effect that sets state","In a global variable","In a timeout"],
    ["What does a useEffect cleanup function do?","Undoes the previous effect","Deletes the component","Clears all state","Removes props"],
    ["Which is a rule of hooks?","Call them at the top level","Call them inside loops","Call them in event handlers","Call them conditionally"],
  ],
  perf: [
    ["Which metric measures unexpected layout movement?","CLS","LCP","INP","TTFB"],
    ["Which metric measures responsiveness to interactions?","INP","LCP","CLS","FCP"],
    ["How do you stop images shifting the layout as they load?","Set width and height","Add a title attribute","Use larger files","Load them twice"],
    ["Which attribute defers loading an off-screen image?",'loading="lazy"','defer="image"','async="true"','preload="none"'],
    ["How should a form field be named for screen readers?","With an associated label","With placeholder text only","With colour coding","With a nearby image"],
    ["What must keyboard users always be able to see?","Which element has focus","The page source","The mouse pointer","The server status"],
  ],
  git: [
    ["Which command shows staged and unstaged files?","git status","git log","git remote","git tag"],
    ["What does git add do?","Stages changes for the next commit","Uploads commits","Creates a branch","Deletes history"],
    ["Which downloads remote commits without merging them?","git fetch","git pull","git push","git reset"],
    ["How do you safely undo a commit already shared?","git revert","git reset --hard","git push --force","Delete the repository"],
    ["What does git stash do?","Sets aside uncommitted changes","Deletes untracked branches","Publishes a release","Squashes all commits"],
    ["Which command switches to an existing branch?","git switch <name>","git init <name>","git move <name>","git fork <name>"],
  ],
  uiux: [
    ["In a usability test, participants should:","Attempt realistic tasks","Read the design spec","Approve the colour palette","Watch a demo only"],
    ["Which question is least leading?","What would you do next?","Is this button easy to find?","You like this layout, right?","Would you click the blue button?"],
    ["Which states should a handoff cover?","Loading, empty, error and success","Success only","Desktop hover only","The final screenshot only"],
    ["What is a design token?","A named, reusable design value","A login credential","A user research reward","A prototype link"],
    ["When is a low-fidelity prototype most useful?","Early, while ideas are cheap to change","After release","Only during QA","Once code is frozen"],
    ["A design is hard to build as drawn. Best step:","Discuss trade-offs with the designer","Change it silently","Skip the feature","Ship it broken"],
  ],
  ml: [
    ["Why keep a separate test set?", "To estimate performance on unseen data", "To train for longer", "To store labels", "To speed up training"],
    ["Which task predicts a continuous number?", "Regression", "Classification", "Clustering", "Tokenisation"],
    ["What does recall measure?", "Share of actual positives that were found", "Share of predictions that were positive", "Training speed", "Number of features"],
    ["What is data leakage?", "Training uses information unavailable at prediction time", "Data files get deleted", "The model is too small", "Labels are encrypted"],
    ["What is cross-validation for?", "Evaluating on several train and validation splits", "Cleaning text", "Deploying a model", "Compressing data"],
    ["Which method groups data without labels?", "K-means clustering", "Linear regression", "Logistic regression", "A supervised decision tree"],
  ],
  dl: [
    ["What is one epoch?", "One full pass over the training data", "One weight update", "One layer", "One test example"],
    ["If the learning rate is far too high, training usually:", "Fails to converge", "Always improves", "Needs no data", "Becomes exact"],
    ["Which layer type is designed for grid data such as images?", "Convolutional", "Embedding only", "Dropout only", "Softmax only"],
    ["What does softmax output?", "Probabilities that sum to 1", "Raw pixel values", "Gradients", "Class names"],
    ["What is transfer learning?", "Reusing a pretrained model for a new task", "Copying data between disks", "Training two models at random", "Removing all layers"],
    ["What is a loss function for?", "Measuring how wrong predictions are", "Storing the dataset", "Choosing the hardware", "Naming the classes"],
  ],
  llm: [
    ["What is a token?", "A chunk of text the model processes", "A user's password only", "A GPU core", "A full document"],
    ["What is a hallucination?", "Confident output that is not true", "A server crash", "A slow response", "An empty prompt"],
    ["Raising temperature usually makes output:", "More varied", "More factual", "Shorter", "Free of errors"],
    ["What is prompt injection?", "Untrusted text that overrides intended instructions", "Adding more GPUs", "Compressing a prompt", "A tokeniser bug"],
    ["What is an embedding?", "A vector representing meaning", "An HTML iframe", "A model licence", "A log file"],
    ["Few-shot prompting means:", "Giving a few examples in the prompt", "Training for a few epochs", "Limiting output length", "Calling the model rarely"],
  ],
  api: [
    ["Which status means the client is not authenticated?", "401", "201", "404", "503"],
    ["Which status usually follows creating a resource?", "201", "204", "302", "400"],
    ["What do 5xx status codes indicate?", "A server-side error", "Success", "A redirect", "A client typo only"],
    ["Why paginate a list endpoint?", "To limit how much each response returns", "To encrypt results", "To avoid status codes", "To remove authentication"],
    ["Which header describes the body's format?", "Content-Type", "Host", "Accept-Language", "Referer"],
    ["Where should request input be validated?", "On the server", "Only in the browser", "Only in the database name", "Nowhere"],
  ],
  dsa: [
    ["Which structure is last in, first out?", "Stack", "Queue", "Graph", "Set"],
    ["Which search explores a graph level by level?", "Breadth-first search", "Depth-first search", "Binary search", "Linear probing"],
    ["Typical time complexity of merge sort?", "O(n log n)", "O(n)", "O(n²)", "O(log n)"],
    ["What does recursion need to stop?", "A base case", "A global variable", "A sorted input", "A hash function"],
    ["Inserting at the front of an array of n items costs:", "O(n)", "O(1)", "O(log n)", "O(n²)"],
    ["Dynamic programming helps when a problem has:", "Overlapping subproblems", "No structure", "Only one input", "Random answers"],
  ],
  security: [
    ["What is cross-site scripting?", "Running attacker script in another user's page", "Guessing a Wi-Fi password", "Copying a database backup", "Overloading a disk"],
    ["Authorisation decides:", "What a signed-in user may do", "Who the user is", "How fast the site loads", "Which font is used"],
    ["What does HTTPS protect?", "Data in transit", "Data already leaked", "A weak password", "Server source code"],
    ["Principle of least privilege means:", "Grant only the access needed", "Give everyone admin", "Share one account", "Disable logging"],
    ["A key was pushed to a public repo. First step:", "Revoke and replace it", "Delete the file only", "Rename the repo", "Wait and watch"],
    ["Why rate limit a login endpoint?", "To slow password guessing", "To compress responses", "To improve SEO", "To cache passwords"],
  ],
  docker: [
    ["How does a container differ from a virtual machine?", "It shares the host's kernel", "It includes its own hardware", "It cannot use a network", "It runs only on laptops"],
    ["What does docker run do?", "Creates and starts a container", "Deletes all images", "Pushes source to Git", "Compiles the kernel"],
    ["What does -p 8080:80 map?", "Host port 8080 to container port 80", "Container port 8080 to host port 80", "Two images", "Two volumes"],
    ["What is Docker Compose for?", "Defining multi-container applications", "Editing photos", "Writing unit tests", "Replacing Git"],
    ["Why copy dependency files before source code?", "To reuse cached build layers", "To encrypt the image", "To skip installing", "To remove the base image"],
    ["Where should secrets for a container come from?", "Runtime configuration", "Hard-coded in the image", "The image tag", "A public README"],
  ],
};

// Recommended learning resources per skill (external, free to read)
const CONTENT = {
  sql: [
    {t:"Queries with JOINs", f:"SQLBolt · Interactive", url:"https://sqlbolt.com/lesson/select_queries_with_joins"},
    {t:"The JOIN operation", f:"SQLZoo · Hands-on", url:"https://sqlzoo.net/wiki/The_JOIN_operation"},
  ],
  python: [
    {t:"pandas community tutorials", f:"pandas docs · Reading", url:"https://pandas.pydata.org/docs/getting_started/tutorials.html"},
    {t:"pandas for Data Science", f:"Real Python · Reading", url:"https://realpython.com/pandas-tutorial/"},
  ],
  stats: [
    {t:"Statistics and Probability", f:"Khan Academy · Course", url:"https://www.khanacademy.org/math/statistics-probability"},
    {t:"OpenIntro Statistics", f:"OpenIntro · Free book", url:"https://www.openintro.org/book/os/"},
  ],
  dataviz: [
    {t:"Fundamentals of Data Visualization", f:"Claus Wilke · Free book", url:"https://clauswilke.com/dataviz/"},
    {t:"From Data to Viz", f:"Chart chooser · Reference", url:"https://www.data-to-viz.com/"},
  ],
  excel: [
    {t:"Create a PivotTable", f:"Microsoft Support · Guide", url:"https://support.microsoft.com/office/18fb0032-b01a-4c99-9a5f-7ab09edde05a"},
    {t:"XLOOKUP function", f:"Microsoft Support · Guide", url:"https://support.microsoft.com/excel/functions/xlookup-function"},
  ],
  comm: [
    {t:"Plain language guide", f:"Digital.gov · Reading", url:"https://digital.gov/guides/plain-language"},
    {t:"Technical Writing One", f:"Google Developers · Course", url:"https://developers.google.com/tech-writing/one"},
  ],
  js: [
    {t:"Closures", f:"MDN · Reading", url:"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures"},
    {t:"Variable scope, closure", f:"javascript.info · Hands-on", url:"https://javascript.info/closure"},
  ],
  htmlcss: [
    {t:"Flexbox", f:"web.dev · Course", url:"https://web.dev/learn/css/flexbox"},
    {t:"Responsive web design basics", f:"web.dev · Reading", url:"https://web.dev/responsive-web-design-basics"},
  ],
  react: [
    {t:"State: A Component's Memory", f:"react.dev · Reading", url:"https://react.dev/learn/state-a-components-memory"},
    {t:"Synchronizing with Effects", f:"react.dev · Reading", url:"https://react.dev/learn/synchronizing-with-effects"},
  ],
  perf: [
    {t:"Core Web Vitals", f:"web.dev · Reading", url:"https://web.dev/articles/learn-core-web-vitals"},
    {t:"Learn Accessibility", f:"web.dev · Course", url:"https://web.dev/learn/accessibility"},
  ],
  git: [
    {t:"Basic Branching and Merging", f:"Pro Git · Free book", url:"https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging"},
    {t:"Learn Git Branching", f:"Interactive · Hands-on", url:"https://learngitbranching.js.org/"},
  ],
  uiux: [
    {t:"Usability Testing 101", f:"Nielsen Norman Group · Reading", url:"https://www.nngroup.com/articles/usability-testing-101/"},
    {t:"Design Handoffs", f:"IxDF · Reading", url:"https://ixdf.org/literature/topics/design-handoff"},
  ],
  ml: [
    {t:"Machine Learning Crash Course", f:"Google Developers · Course", url:"https://developers.google.com/machine-learning/crash-course"},
    {t:"Crash Course exercises", f:"Google Developers · Hands-on", url:"https://developers.google.com/machine-learning/crash-course/exercises"},
  ],
  dl: [
    {t:"Practical Deep Learning for Coders", f:"fast.ai · Course", url:"https://course.fast.ai/"},
    {t:"Dive into Deep Learning", f:"d2l.ai · Free book", url:"https://d2l.ai/"},
  ],
  llm: [
    {t:"Prompt Engineering Guide", f:"DAIR.AI · Reading", url:"https://github.com/dair-ai/Prompt-Engineering-Guide"},
    {t:"The Large Language Model Course", f:"Hugging Face blog · Roadmap", url:"https://huggingface.co/blog/mlabonne/llm-course"},
  ],
  api: [
    {t:"HTTP reference", f:"MDN · Reference", url:"https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference"},
    {t:"HTTP response status codes", f:"MDN · Reading", url:"https://developer.mozilla.org/en-US/docs/Web/HTTP/Status"},
  ],
  dsa: [
    {t:"VisuAlgo", f:"VisuAlgo · Interactive", url:"https://visualgo.net/"},
    {t:"Open Data Structures", f:"Pat Morin · Free book", url:"https://opendatastructures.org/"},
  ],
  security: [
    {t:"Web Security Academy", f:"PortSwigger · Hands-on", url:"https://portswigger.net/web-security"},
    {t:"Getting started with the Academy", f:"PortSwigger · Guide", url:"https://portswigger.net/web-security/getting-started/index.html"},
  ],
  docker: [
    {t:"Docker get started", f:"Docker Docs · Guide", url:"https://docs.docker.com/guides/get-started/"},
    {t:"Docker educational resources", f:"Docker Docs · Reference", url:"https://docs.docker.com/get-started/resources/"},
  ],
};
