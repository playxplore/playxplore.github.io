// New words of the course "How to build and ship an AI app": [name, what it means, an everyday comparison]. Every key starts with "sh ", so that no other course is in the way
import { addWords } from '../lib/glossary.js';

addWords({
  'sh backend': ['Backend', 'The part of an app that runs on a server, where users can’t see it. It checks, decides, and talks to the database and the model.', 'Like the kitchen of a restaurant.'],
  'sh endpoint': ['Endpoint', 'One address of a backend, together with the function that answers there. Other programs send their requests to it.', 'Like one counter in an office, with its own job.'],
  'sh route': ['Route', 'The method and the path that lead to a function, for example GET /chats.', 'Like the sign that says which counter is for what.'],
  'sh method': ['Method', 'The first word of a request. It says what you want: GET reads something, POST sends something new, DELETE removes it.', 'Like the verb in a sentence.'],
  'sh decorator': ['Decorator', 'A line that begins with @ and stands right above a function. It does something with this function. In FastAPI, it connects the function with a route.', 'Like a label that you put on a drawer.'],
  'sh path parameter': ['Path parameter', 'A gap in a path, written in curly brackets, such as {chat_id}. Whatever stands there in the address becomes an argument of your function.', 'Like the room number in a hotel’s address.'],
  'sh query parameter': ['Query parameter', 'An extra value behind the question mark of an address, such as ?limit=5. It’s often optional.', 'Like a wish you add to an order: without onions.'],
  'sh openapi': ['OpenAPI', 'A standard for describing an API in a file, so that people and programs know which endpoints there are. FastAPI writes this file itself, and makes the page /docs from it.', 'Like the menu of a restaurant.'],
  //bodymodels
  'sh request body': ['Request body', 'The part of a request that carries data, mostly as JSON. POST, PUT and PATCH usually have one.', 'Like the letter inside an envelope.'],
  'sh pydantic': ['Pydantic', 'A Python library that checks and converts data with the help of type hints. FastAPI is built on it.', 'Like somebody at the entrance who checks your form.'],
  'sh model class': ['Pydantic model', 'A class that inherits from BaseModel. It describes the fields of some data. It has nothing to do with a language model.', 'Like an empty form that says what to fill in where.'],
  'sh validation': ['Validation', 'The check whether data has the right form, before it’s used.', 'Like checking a ticket before somebody gets on.'],
  'sh required': ['Required field', 'A field that must be there. In Pydantic, that’s every field without a default.', 'Like the fields with a star in a form.'],
  'sh field': ['Field', 'A function of Pydantic that adds limits to a field, such as min_length=1 or le=10. “le” means less than or equal.', 'Like the note “at most 80 letters” beside a line.'],
  'sh response model': ['Response model', 'A model for what an endpoint sends back. Fields that aren’t in it are left out.', 'Like a list of what may leave the building.'],
  'sh mass assignment': ['Mass assignment', 'An attack: somebody sends extra fields, such as owner or is_admin, and the program copies them without looking.', 'Like adding a line to a contract after it was read.'],
  ///bodymodels
  //askmodel
  'sh provider': ['Provider', 'The company or the service that runs the model. You send it a request, and pay for the tokens.', 'Like the company that brings electricity to your house.'],
  'sh messages': ['Messages', 'The list that a chat model gets. Each message has a role (system, user or assistant) and a text.', 'Like the script of a play: who says what.'],
  'sh system prompt': ['System prompt', 'The message in which you, the developer, say how the model should behave. It stands at the top.', 'Like the instructions for a new colleague.'],
  'sh token': ['Token', 'A piece of text, often a word or a part of one. Models read and write tokens, and providers count them for the bill.', 'Like the units on an electricity meter.'],
  'sh timeout': ['Timeout', 'The longest time you’re willing to wait. After that, the call is stopped.', 'Like leaving when somebody is half an hour late.'],
  'sh retry': ['Retry', 'Another try after an error.', 'Like calling again when the line was busy.'],
  'sh backoff': ['Exponential backoff', 'Pauses between the tries that get longer each time, for example 1, 2 and 4 seconds.', 'Like knocking, and waiting a little longer each time.'],
  'sh fallback': ['Fallback', 'What your app does when the first way doesn’t work, for example ask a second model.', 'Like a spare key.'],
  ///askmodel
  //livestream
  'sh streaming': ['Streaming', 'Sending an answer piece by piece while it’s still being written.', 'Like watching somebody write a letter, and not waiting for the post.'],
  'sh server-sent events': ['Server-sent events (SSE)', 'A standard for a response that stays open. The server writes small events into it, in plain text.', 'Like a live ticker.'],
  'sh generator': ['Generator', 'A Python function with yield. It hands out one value, waits, and then goes on.', 'Like a tap that gives one cup at a time.'],
  'sh first token': ['Time to first token', 'How long it takes until the first piece of the answer is there. It’s often shortened to TTFT.', 'Like the time until the first dish is on the table.'],
  'sh event stream': ['text/event-stream', 'The content type of server-sent events. It tells the browser to keep listening.', 'Like the note “to be continued”.'],
  'sh buffer': ['Buffer', 'A place where text is collected until a whole piece is there.', 'Like a bucket under a dripping tap.'],
  'sh websocket': ['WebSocket', 'A connection on which both sides can send at any time.', 'Like a phone call. SSE is more like the radio.'],
  ///livestream
  //chatpage
  'sh frontend': ['Frontend', 'The part of an app that runs on the user’s device, for example in the browser. Everybody can look into it.', 'Like the dining room of a restaurant.'],
  'sh state': ['State', 'What’s true about the page right now, for example “waiting for an answer”.', 'Like a traffic light: it’s always in exactly one.'],
  'sh empty state': ['Empty state', 'What a page shows when there’s nothing in it yet.', 'Like a menu on an empty table.'],
  'sh xss': ['Cross-site scripting (XSS)', 'An attack: text that a page shows contains a program, and the browser runs it.', 'Like a letter that reads itself out with your voice.'],
  'sh sanitize': ['Sanitize', 'To remove everything from HTML that isn’t on a list of harmless tags.', 'Like sieving flour.'],
  'sh markdown': ['Markdown', 'A simple way to format plain text: **bold**, `code`, lists. Models often answer in it.', 'Like underlining in a handwritten note.'],
  'sh abort': ['AbortController', 'The browser’s tool to break off a request that’s already running.', 'Like hanging up the phone.'],
  'sh live region': ['Live region', 'A part of a page whose changes a screen reader reads out, marked with aria-live.', 'Like an announcement in a station.'],
  ///chatpage
  //appshape
  'sh database': ['Database', 'A program that stores data so that it’s still there after a restart, and finds it again quickly.', 'Like an archive with a very fast clerk.'],
  'sh model': ['Model', 'Here: a large language model. It gets text and writes text.', 'Like a writer who forgets every letter after sending it.'],
  'sh api key': ['API key', 'A long secret text that shows a provider who’s calling. Whoever has it can use the service, and you pay.', 'Like a bank card without a PIN.'],
  'sh developer tools': ['Developer tools', 'A part of every browser that shows the code of a page and all its requests. On most computers, F12 opens it.', 'Like looking behind the stage.'],
  ///appshape
  //gitflow
  'sh commit': ['Commit', 'A saved state of the whole project, with a message, an author and a number.', 'Like a photo of your desk, with a note on the back.'],
  'sh staging area': ['Staging area', 'The place where you collect the changes for the next commit.', 'Like a parcel that’s still open.'],
  'sh branch': ['Branch', 'A separate line of work. In Git, it’s a name that points to the newest commit of this line.', 'Like a copy of a recipe that you try things out on.'],
  'sh merge': ['Merge', 'To bring the work of one branch into another one.', 'Like adding the good ideas to the original recipe.'],
  'sh merge conflict': ['Merge conflict', 'Two branches have changed the same place, and Git asks a person to decide.', 'Like two people who have moved the same appointment to different days.'],
  'sh pull request': ['Pull request', 'The proposal to merge a branch. Others can see each change, comment on it, and approve it.', 'Like showing somebody a letter before you send it.'],
  'sh code review': ['Code review', 'Another person reads your change before it’s merged.', 'Like a second pair of eyes.'],
  'sh gitignore': ['.gitignore', 'A file with a list of everything that Git should leave alone.', 'Like a list of things that must not be packed.'],
  ///gitflow
  //envsettings
  'sh environment variable': ['Environment variable', 'A named text that the operating system gives to a program when it starts.', 'Like a note that you hand to somebody at the door.'],
  'sh secret': ['Secret', 'A value that nobody else may know: a key, a password, a token.', 'Like the number of your safe.'],
  'sh dotenv': ['.env file', 'A text file with environment variables for your own computer, one per line. It never goes into Git.', 'Like a slip of paper in your drawer.'],
  'sh default value': ['Default value', 'The value that’s used when nobody has set another one.', 'Like “medium” when nobody says how they want their coffee.'],
  'sh fail fast': ['Fail fast', 'To stop at once and say clearly what’s wrong, instead of carrying on with a mistake.', 'Like checking the fuel before you drive off.'],
  'sh staging': ['Staging', 'A copy of the app for a last test, as similar to the real one as possible.', 'Like a dress rehearsal.'],
  'sh production': ['Production', 'The version of an app that real users work with. People often say “prod”.', 'Like the opening night.'],
  'sh key rotation': ['Key rotation', 'Replacing a key with a new one, regularly or after an incident.', 'Like changing the lock.'],
  'sh secret manager': ['Secret manager', 'A service that stores secrets encrypted, and writes down who has read them.', 'Like a safe with a visitors’ book.'],
  ///envsettings
  //savechat
  'sh history': ['History', 'The earlier messages of a conversation. The app sends them along with each new question.', 'Like the earlier letters in a folder.'],
  'sh table': ['Table', 'A list in a database: each row is one thing, each column is one detail about it.', 'Like a sheet with columns.'],
  'sh primary key': ['Primary key', 'The number that identifies one row, and is never used twice.', 'Like a ticket number.'],
  'sh foreign key': ['Foreign key', 'A column with the number of a row in another table, for example chat_id.', 'Like “see page 12”.'],
  'sh sql': ['SQL', 'The language in which you ask a database for something.', 'Like a very exact order form.'],
  'sh sql injection': ['SQL injection', 'An attack in which somebody types SQL into a field, and the database runs it.', 'Like adding a line to somebody else’s shopping list.'],
  'sh index': ['Index', 'A sorted list next to a table, with which the database finds rows without reading all of them.', 'Like the index at the end of a book.'],
  'sh transaction': ['Transaction', 'Several changes that are saved together: all of them, or none.', 'Like a purchase: money and goods, or nothing.'],
  'sh orm': ['ORM', 'A library that turns rows of a database into objects of your language, for example SQLAlchemy.', 'Like an interpreter between two people.'],
  ///savechat
  //migrations
  'sh migration': ['Migration', 'A small program that changes the structure of a database by one step.', 'Like one page of building instructions.'],
  'sh schema': ['Schema', 'The structure of a database: which tables there are, with which columns and types.', 'Like the floor plan of a house.'],
  'sh backfill': ['Backfill', 'To fill a new column for the rows that were already there.', 'Like writing the missing dates on old photos.'],
  'sh rollback': ['Rollback', 'To go back to the state before a change.', 'Like the undo button.'],
  'sh expand and contract': ['Expand and contract', 'A way to change tables in use: add the new thing, switch over, and remove the old one last.', 'Like building the new bridge before you take down the old one.'],
  'sh zero downtime': ['Zero downtime', 'A change during which no user notices an interruption.', 'Like changing the tyres while driving.'],
  'sh backup': ['Backup', 'A copy of the data in another place. It only counts if you’ve tried to restore it.', 'Like a second set of keys at a friend’s house.'],
  ///migrations
  //signin
  'sh hash': ['Hash', 'A calculation that turns a text into a fixed number of characters, and can’t be turned back.', 'Like a fingerprint.'],
  'sh salt': ['Salt', 'A random text that’s mixed into each password before hashing. It’s different for each user, and it isn’t secret.', 'Like a different spice in every dish.'],
  'sh argon2': ['Argon2', 'A hash function for passwords that’s slow on purpose and needs a lot of memory.', 'Like a lock that takes a second for each try.'],
  'sh session': ['Session', 'The time in which a user is logged in. The server keeps a list of which token belongs to whom.', 'Like a cloakroom ticket.'],
  'sh cookie': ['Cookie', 'A small text that a server gives to the browser, and that the browser sends along with each request.', 'Like a stamp on your hand at a concert.'],
  'sh login token': ['Token', 'A text that shows who somebody is, or what they may do.', 'Like an entrance ticket.'],
  'sh jwt': ['JWT', 'JSON Web Token: a token that contains its information itself, with a signature. Everybody can read it.', 'Like an ID card: readable, but hard to forge.'],
  'sh signature': ['Signature', 'A value that only the owner of a secret can calculate. It shows that nothing was changed.', 'Like a seal on a letter.'],
  'sh oauth': ['OAuth', 'A way to let another service confirm who you are, without giving your password to the app.', 'Like showing a passport instead of proving everything yourself.'],
  ///signin
  //whosedata
  'sh authentication': ['Authentication', 'Finding out who somebody is.', 'Like showing your ID card at the door.'],
  'sh authorization': ['Authorization', 'Checking what somebody may do, and with which things.', 'Like a key that only fits your own room.'],
  'sh idor': ['IDOR', 'Insecure direct object reference: change a number in the address, and see somebody else’s data.', 'Like a hotel in which every key opens every room.'],
  'sh least privilege': ['Least privilege', 'Everybody, and every program, only gets the rights that are really needed.', 'Like giving the plumber only the key to the cellar.'],
  'sh role': ['Role', 'A name for a set of rights, for example “admin”.', 'Like a uniform.'],
  'sh uuid': ['UUID', 'A very long random identifier that nobody can guess by counting up.', 'Like a lottery number.'],
  'sh dependency': ['Dependency', 'In FastAPI: a function that runs before the endpoint, and hands over its result. Written with Depends.', 'Like the reception that everybody has to pass.'],
  'sh audit log': ['Audit log', 'A list of who did what and when, which nobody can change.', 'Like the logbook of a ship.'],
  ///whosedata
  //uploadjobs
  'sh background job': ['Background job', 'Work that a server does after it has already answered the user.', 'Like dropping off your shoes at the cobbler’s.'],
  'sh queue': ['Queue', 'A list of jobs that wait to be done. The first one in is usually the first one out.', 'Like tickets at a counter.'],
  'sh worker': ['Worker', 'A program that takes jobs from a queue and does them, without talking to users.', 'Like the kitchen behind the restaurant.'],
  'sh idempotent': ['Idempotent', 'Doing it twice has the same result as doing it once.', 'Like pressing the button of a lift again.'],
  'sh polling': ['Polling', 'Asking again and again whether something is ready.', 'Like “Are we there yet?”'],
  'sh object storage': ['Object storage', 'A service that stores files under a name, and that all servers can reach, for example S3.', 'Like a huge luggage room.'],
  ///uploadjobs
  //owndocs
  'sh chunk': ['Chunk', 'A small piece of a longer text, for example one paragraph.', 'Like one card from a card index.'],
  'sh embedding': ['Embedding', 'A list of numbers that stands for the meaning of a text. Similar texts get similar numbers.', 'Like the position of a place on a map.'],
  'sh vector': ['Vector', 'A list of numbers. Here, it’s the place of a text on the map of meanings.', 'Like coordinates.'],
  'sh vector search': ['Vector search', 'A search for the texts whose vectors are nearest to that of the question.', 'Like “What’s near me?” on a map.'],
  'sh pgvector': ['pgvector', 'An extension that lets PostgreSQL store vectors and search for the nearest ones.', 'Like adding a map to an archive.'],
  'sh threshold': ['Threshold', 'The value from which something counts.', 'Like a minimum height at a fairground ride.'],
  'sh source': ['Source', 'The place that an answer comes from: the document and the page.', 'Like a footnote.'],
  'sh rag': ['RAG', 'Retrieval-augmented generation: first look for fitting passages, then let the model answer from them.', 'Like an exam with an open book.'],
  ///owndocs
  //spendcap
  'sh rate limit': ['Rate limit', 'How many requests somebody may send in a certain time.', 'Like a turnstile that only lets one person through at a time.'],
  'sh quota': ['Quota', 'How much somebody may use altogether, for example per day.', 'Like the data plan of a phone.'],
  'sh budget': ['Budget', 'The most that may be spent for the whole app.', 'Like cash in an envelope: when it’s empty, it’s empty.'],
  'sh token bucket': ['Token bucket', 'A way to count: each request takes a token out of a bucket, and new ones drop in at an even pace.', 'Like a jar of coins that’s slowly filled up again.'],
  'sh burst': ['Burst', 'Many requests in a very short time.', 'Like the crowd when a train arrives.'],
  'sh retry-after': ['Retry-After', 'A header that says after how many seconds it’s worth trying again.', 'Like the sign “Back at 2 pm”.'],
  'sh race condition': ['Race condition', 'A mistake that only happens when two things run at the same moment, and depends on which one is faster.', 'Like two people who both take the last ticket.'],
  'sh max tokens': ['max_tokens', 'The setting that limits how long the answer of a model may get.', 'Like a page limit for an essay.'],
  ///spendcap
  //answercache
  'sh cache': ['Cache', 'A store that keeps results, so that they don’t have to be worked out again.', 'Like a note on the fridge.'],
  'sh cache hit': ['Hit and miss', 'Hit: the cache has the answer. Miss: it doesn’t, so somebody has to work it out.', 'Like looking in the fridge before you go shopping.'],
  'sh cache key': ['Cache key', 'The name under which something is kept. It has to contain everything that the result depends on.', 'Like the label on a jar.'],
  'sh ttl': ['TTL', 'Time to live: how long something may stay in the cache.', 'Like a best-before date.'],
  'sh invalidation': ['Invalidation', 'Throwing away a kept result because it’s no longer true.', 'Like taking down an old timetable.'],
  'sh prompt caching': ['Prompt caching', 'The provider remembers the beginning of a prompt, so that it’s cheaper and faster the next time.', 'Like a teacher who already knows your file, and only reads the last page.'],
  'sh semantic cache': ['Semantic cache', 'A cache that also accepts questions that only sound similar.', 'Like a waiter who says “the usual?”'],
  'sh stampede': ['Cache stampede', 'An entry runs out, and many requests work out the same thing at the same moment.', 'Like everybody running for the only open till.'],
  ///answercache
  //apptests
  'sh unit test': ['Test', 'A small program that uses a part of your app, and checks whether the result is right.', 'Like trying the brakes before you drive off.'],
  'sh assert': ['assert', 'The word in Python that says: this has to be true, otherwise stop with an error.', 'Like a tick on a checklist.'],
  'sh fake model': ['Fake model', 'A stand-in for the language model that always says what the test wants.', 'Like a sparring partner.'],
  'sh dependency override': ['Dependency override', 'Putting something else in the place of a dependency for the time of a test.', 'Like a stunt double.'],
  'sh fixture': ['Fixture', 'Something that is prepared before a test and tidied up afterwards.', 'Like laying the table, and clearing it.'],
  'sh regression': ['Regression', 'Something that used to work, and is broken now.', 'Like a leak that comes back.'],
  'sh eval': ['Eval', 'Asking the real model many questions, and counting how many answers are good.', 'Like an exam with 50 questions.'],
  'sh judge': ['Judge', 'A model that marks the answers of another model.', 'Like a teacher who marks an essay, and is sometimes wrong.'],
  ///apptests
  //requestlog
  'sh log': ['Log', 'What a program writes down while it’s working, line by line.', 'Like the logbook of a ship.'],
  'sh structured log': ['Structured log', 'A log in which each line has fields with names, usually as JSON. So you can filter it.', 'Like a form instead of a diary.'],
  'sh request id': ['Request id', 'A number that belongs to one single request, and stands in all its lines.', 'Like the tracking number of a parcel.'],
  'sh trace': ['Trace', 'The way of one request through all the parts of an app, with times.', 'Like the tracking page of a parcel.'],
  'sh span': ['Span', 'One step in a trace, with its beginning and its end.', 'Like one leg of a journey.'],
  'sh percentile': ['Percentile', 'p95 is the time that 95 of 100 requests stay below.', 'Like “19 of 20 trains are at most five minutes late”.'],
  'sh metric': ['Metric', 'A number that’s measured again and again, for example errors per minute.', 'Like the temperature in a fever chart.'],
  'sh redaction': ['Redaction', 'Removing private or secret parts before something is written down.', 'Like black bars in a document.'],
  ///requestlog
  //dockerfile
  'sh docker': ['Docker', 'A tool that packs apps into images, and runs them as containers.', 'Like shipping containers: the same box fits on every ship, train and lorry.'],
  'sh image': ['Image', 'A finished package with an app and everything that it needs. It never changes.', 'Like a frozen meal.'],
  'sh container': ['Container', 'An image that’s running, separated from the rest of the computer.', 'Like the same meal, warm on the plate.'],
  'sh dockerfile': ['Dockerfile', 'A text file with the steps that make an image.', 'Like a recipe.'],
  'sh layer': ['Layer', 'What one step of the Dockerfile has added. Unchanged layers come from the cache.', 'Like the layers of a cake.'],
  'sh registry': ['Registry', 'A place on the internet where images are kept, and from which servers fetch them.', 'Like a warehouse.'],
  'sh port mapping': ['Port mapping', 'Connects a port of the computer with a port inside the container.', 'Like a phone extension that’s forwarded to your desk.'],
  'sh volume': ['Volume', 'A folder outside the container that stays when the container is deleted.', 'Like a locker that you keep when you change rooms.'],
  ///dockerfile
  //composeup
  'sh compose': ['Docker Compose', 'A tool that starts several containers together, as described in one file.', 'Like a conductor who gives everybody their cue.'],
  'sh service': ['Service', 'One part of an app that runs in its own container, for example the database.', 'Like one instrument in an orchestra.'],
  'sh yaml': ['YAML', 'A way to write settings as text. The spaces at the beginning of a line show what belongs together.', 'Like a shopping list with indented notes.'],
  'sh health check': ['Health check', 'A small question that’s asked again and again: are you ready to work?', 'Like “Can you hear me?” at the start of a call.'],
  'sh depends on': ['depends_on', 'Says which other services have to be there first.', 'Like “first the walls, then the roof”.'],
  'sh private network': ['Private network', 'A network that only the services themselves can use.', 'Like an internal phone system.'],
  'sh named volume': ['Named volume', 'A place for data outside the containers, with a name of its own.', 'Like a labelled drawer.'],
  'sh redis': ['Redis', 'A very fast store that keeps its data in memory. Often used for queues, caches and counters.', 'Like a whiteboard in the kitchen.'],
  ///composeup
  //shipline
  'sh ci': ['CI', 'Continuous integration: every change is checked by a machine right away.', 'Like a spell checker that looks at each sentence as you write it.'],
  'sh cd': ['CD', 'Continuous delivery: what’s been checked can go online at any time, and a machine does it.', 'Like a conveyor belt from the kitchen to the table.'],
  'sh pipeline': ['Pipeline', 'All the steps from a change to the running app, one after the other.', 'Like an assembly line with a check at each station.'],
  'sh workflow': ['Workflow', 'A file that says what should happen, and when. GitHub Actions reads it.', 'Like a standing order.'],
  'sh runner': ['Runner', 'The computer that carries out a job. It’s new and empty each time.', 'Like a hotel room that’s been cleaned before you come.'],
  'sh job': ['Job', 'A group of steps that run on the same runner, one after the other.', 'Like one person’s list of tasks.'],
  'sh branch protection': ['Branch protection', 'A rule for a branch: nobody can merge into it unless the checks are green.', 'Like a gate that only opens with a valid ticket.'],
  'sh smoke test': ['Smoke test', 'A very short test of the finished app: does it start at all, and does it answer?', 'Like turning the key once after a repair.'],
  ///shipline
  //goonline
  'sh host': ['Host', 'A company that runs your app on its computers, day and night.', 'Like a landlord for your app.'],
  'sh instance': ['Instance', 'One running copy of your app. Several of them share the visitors.', 'Like several checkouts in a supermarket.'],
  'sh load balancer': ['Load balancer', 'Shares out the visitors among all instances that are ready.', 'Like somebody at the door who shows you to a free table.'],
  'sh readiness': ['Readiness', 'Whether an instance can take visitors right now.', 'Like the sign “Open” on a shop door.'],
  'sh rolling release': ['Rolling release', 'A new version replaces the old one, one instance after the other.', 'Like changing the wheels of a car one by one.'],
  'sh draining': ['Draining', 'An instance gets no new visitors, but finishes the open answers before it stops.', 'Like a shop that closes the door, but still serves everybody inside.'],
  'sh https': ['HTTPS', 'HTTP, but encrypted. A certificate proves that the server is the right one.', 'Like a sealed letter instead of a postcard.'],
  'sh domain': ['Domain', 'Your address on the internet, for example example.com.', 'Like the name of a shop, instead of its coordinates.'],
  ///goonline
  //safechange
  'sh prompt version': ['Prompt version', 'A number for each state of a prompt, so you can compare states and go back.', 'Like the edition of a book.'],
  'sh feature flag': ['Feature flag', 'A switch in the running app: it turns something on or off without a new release.', 'Like a light switch, instead of calling the electrician.'],
  'sh canary': ['Canary release', 'A new version goes to a small group first. If all is well there, the others follow.', 'Like tasting a spoonful before you serve the soup.'],
  'sh slice': ['Slice', 'One group within an eval, for example all how-to questions. It’s counted separately.', 'Like a school report with a grade for each subject.'],
  'sh baseline': ['Baseline', 'The old version, with which you compare the new one.', 'Like your last time on the same running track.'],
  'sh pinned version': ['Pinned version', 'You name the exact version of a model, so that it can’t change by itself.', 'Like ordering a certain vintage, not just “red wine”.'],
  'sh shadow test': ['Shadow test', 'The new version answers real questions, too, but nobody sees its answers.', 'Like a learner pilot in a simulator with real weather.'],
  'sh deprecation': ['Deprecation', 'The announcement that something will be switched off on a certain date.', 'Like “This line closes on 1 March”.'],
  ///safechange
});
