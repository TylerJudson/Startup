# Bite Club

The first rule of Bite Club: everybody eats.

![Bite Club design sketches](Sketches.png)

## Elevator pitch

The amount of times that someone has asked "where should we eat?" and then nobody
answers is too many to count. Somebody throws out a place, somebody else already
went there Tuesday, and 2 people say they are fine with anything and they are not
fine with anything. 20 minutes later we are all still standing in a parking lot.
Bite Club fixes that. One person starts a group and gets a code, everyone joins
on their phone, and the same restaurants show up for all of them. You tap
through them yes or no and you can watch how far along your friends are.
When the last person finishes, every screen jumps to the results at the same
time and the place with the most yeses wins.

## Key features

- Account signup and login over HTTPS
- Start a group and get a join code 
- Friends join with the code and get the exact same restaurant list
- 10 nearby restaurants pulled from live map data using the group's location
- Voting is private so nobody gets influenced by anybody else
- You can see how far along everyone else is while you vote
- Every screen goes to the results on its own when the last person finishes
- Ranked results with the winner, the vote count for each place, and a link to
  directions
- Groups and votes get saved so you can go back to a group

## Future features

These are ideas for after the main thing works—they are not part of the plan
right now.

- A star rating on top of the yes or no
- Filters for price, distance, or dietary stuff
- Group history stats

## Technologies

I am going to use the required technologies like this:

- **HTML** - 4 views, each one built with real structural HTML: login and
  register, start or join a group, the rater, and the results. Every page uses
  `header` for the nav, `main` for the content, and `footer` with a link to this
  github repo. There are placeholders for the third party restaurant data, the
  results that come out of the database, the login form, and the friend progress.

- **CSS** - Dark theme with one blue accent color for every primary action.
  Flexbox for the layout so the rater works on a phone held in one hand, because
  that is the only way anyone is going to use this. Bootstrap for the basic
  components, an imported font for the headings, and an animation of the card
  leaving the screen when you vote on it.

- **React** - Single page app. Components for the login form, the group start
  screen, the restaurant card, the vote buttons, the friend progress list, and
  the results list. React Router moves between the 4 views based on where you are
  in the flow. `useState` holds the card stack, the current index, and the votes
  so far. `useEffect` does the first restaurant fetch and opens and closes the
  WebSocket.

- **Service** - Node.js and Express on the backend. It serves the frontend with
  static middleware and has these endpoints:
  - `POST /api/auth/create` - make a new user
  - `POST /api/auth/login` - log in and get an auth cookie
  - `DELETE /api/auth/logout` - log out
  - `POST /api/group` - make a group, gives back the join code
  - `POST /api/group/:code/join` - join a group that already exists
  - `GET /api/group/:code/restaurants` - the group's restaurant list
  - `POST /api/group/:code/vote` - send a yes or no for one restaurant
  - `GET /api/group/:code/results` - the counted up results
  - Third party service: the [Overpass API](https://overpass-api.de/) for
    OpenStreetMap data. The backend asks for `amenity=restaurant` inside a radius
    of the group's coordinates and gets back the name, cuisine, address, and
    position, and I calculate the distance from that. Overpass does not need an
    API key, it supports CORS, and it is served over HTTPS.

- **Database** - MongoDB holds the user accounts with BCrypt hashed passwords,
  the auth tokens, each group with its join code and the restaurant list it was
  made with, and every vote anybody casts. The results screen is just vote data
  read back out of the database. You have to be logged in to vote.

- **WebSocket** - As each person votes, how far they are through the stack gets
  sent to everyone else in the group, so the rater screen shows where everybody
  is in realtime. When the last person finishes, the server pushes a done event
  and every client moves to the results at the same time.

## Specification Deliverable

For this deliverable I did the following.

- [x] **Prerequisites** - Created a public startup repository with an MIT license and
      committed my README and design image to it.
- [x] **Proper use of Markdown** - Used headers, nested bullet lists, bold, inline code
      for my endpoints, links, an embedded image, and a task list.
- [x] **Elevator pitch** - One paragraph on the parking-lot problem and how a shared
      join code plus private voting solves it.
- [x] **Key features** - Nine features covering login, group join codes, the shared
      restaurant list, private voting, live friend progress, automatic advance to
      results, and ranked results. Stretch ideas are listed separately under Future
      features.
- [x] **How I will use each technology** - A paragraph each for HTML, CSS, React,
      Service, Database, and WebSocket, including my eight backend endpoints and the
      Overpass API I will call for nearby restaurants.
- [x] **Rough sketches** - Embedded Sketches.png, four hand-drawn wireframes for the
      login/register, start-or-join, rater, and results views.

## AWS Deliverable

For this deliverable I did the following.

- [x] **Rented an EC2 server** - Launched a t3.nano in us-east-1 from the class AMI
      and gave it the elastic IP 3.93.126.221 so the address does not change on
      reboot.
- [x] **Leased a domain name** - Registered biteclub.click through Route 53 and made
      two A records, the root and a `*` wildcard, so every subdomain goes to the
      same server.
- [x] **Server is available from my hostname** -
      [https://startup.biteclub.click](https://startup.biteclub.click). I swapped
      `:80` for my domain in the Caddyfile. You have to drop the colon, and then
      Caddy serves on 443 and goes and gets its own Let's Encrypt certificate.

## HTML Deliverable

For this deliverable I did the following.

- [x] **HTML pages for each component** - Made five pages, one for each step of the
      flow. `index.html` is the login, `start.html` is where you start a group or
      join one, `waiting.html` is the waiting room that holds everybody until the
      host starts, `vote.html` is the yes or no voting, and `results.html` is the
      winner and the totals.
- [x] **Proper use of HTML tags** - Every page uses `header`, `nav`, `main`, and
      `footer`. The nav is a `menu` with `li` items instead of a plain pile of
      links, and the results table uses `thead` and `tbody` so the header row is
      actually marked as a header row. Every input has a `label` tied to it with
      `for` and `id`, so a screen reader can say which field you are in.
- [x] **Links between pages** - The same five link nav sits in the header of every
      page. The forms also move you through the flow, so login goes to
      `start.html`, both group forms go to `waiting.html`, the waiting room goes to
      `vote.html`, voting goes to `results.html`, and the new round button goes back
      to `waiting.html`.
- [x] **Application textual content** - Wrote the pitch on the login page so that
      somebody landing there knows what the app is for, and a line under each of
      Start a Group and Join a Group so you know which one applies to you. The vote
      card and the results table carry the restaurant content.
- [x] **Placeholder for 3rd party service calls** - The restaurant card in
      `vote.html` is marked with a comment for where the data comes from. The plan
      is to pull restaurants from Overpass, which is the OpenStreetMap API, using
      the group's coordinates. The location block in `waiting.html` is where those
      coordinates get collected, with a manual entry box as the backup for when
      somebody denies location access.
- [x] **Application images** - The cookie logo is on the login page and it is also
      the favicon on every page. The vote card has a photo of the restaurant being
      voted on and the results page has a photo of the winner. All three have alt
      text that describes what is in the picture.
- [x] **Login placeholder, including user name display** - `index.html` has the
      email and password form with a Login and a Create button. After that the
      logged in user shows in the header of all four of the other pages, which is
      the `span` right under the comment in the header.
- [x] **Database data placeholder** - The results page has the vote totals table
      with every restaurant, its cuisine, and how many yeses it got. That table is
      what gets read back out of the database later.
- [x] **WebSocket data placeholder** - Two spots. The waiting room has the list of
      who has joined, which fills in as people come in, and the vote page has the
      live progress of everybody else, so you can see that Kate is on 3 of 7 while
      Conner is already done.

## CSS Deliverable

For this deliverable I did the following.

- [x] **Visually appealing colors and layout. No overflowing elements** - Pulled the
      colors from the cookie logo, a dark brown header, tan buttons, and an off white
      background. Every image has max-width 100% so nothing runs off the screen, and
      the results table sits in a table-responsive wrapper so it scrolls in its own
      box on a phone instead of making the page wider.
- [x] **Use of a CSS framework** - Bootstrap 5.2.2 is linked on every page. The
      buttons use btn classes, the inputs use form-control, the vote page restaurant
      is a Bootstrap card, and the vote totals are a table-striped table.
- [x] **All visual elements styled using CSS** - One shared main.css styles the
      header, nav, footer, and each page. I took out the hr tags and drew those lines
      with CSS borders instead.
- [x] **Responsive to window resizing** - Every page is laid out with flexbox. The
      header is a flex row that turns into a column under 600px, the nav wraps, and
      the two Start and Join panels sit side by side on a laptop and stack on a phone.
      I checked all five pages at 390px wide and nothing overflows.
- [x] **Use of an imported font** - Open Sans from Google Fonts, set on the body.
- [x] **Use of different types of selectors** - Element (body, header, img), class
      (.login, .panel, .choices), ID (#logo, #join-code, #winner-photo), and pseudo
      (header a:hover and .btn-primary:hover).

## React part1

For this deliverable I did the following.

- [x] **Bundled using Vite** - Installed Vite, React, React Router, and Bootstrap with
      npm. Moved the images and favicon into public/, the CSS into src/app.css, and
      index.html is now just the root div plus index.jsx. npm run dev runs it locally
      and deployReact.sh builds it with vite build and deploys the dist folder.
- [x] **Multiple React components that contain your HTML and CSS** - Each of my five
      pages is its own component: Login, Start, Waiting, Vote, and Results, each in its
      own folder under src/. I moved each page's main into its component and switched
      class to className and for to htmlFor. The header and footer live in app.jsx, and
      app.css plus Bootstrap are imported there so every page keeps the same styling.
- [x] **React router** - app.jsx wraps everything in a BrowserRouter. The nav menu uses
      NavLinks, and Routes map / to Login, /start, /waiting, /vote, and /results to
      their components, with a 404 page for anything else. The form buttons go to the
      next route the same way the old html pages linked to each other.

## React part 2

For this deliverable I did the following.

- [x] **All functionality implemented or mocked out** - You can now go through the
      whole app. Login saves your email to localStorage and shows your name with a
      logout button. Start makes a random 4 letter group code or lets you join one.
      Waiting shows the code, lets the host set a location, and fake friends join
      every couple seconds. Vote steps through a list of restaurants and counts your
      yes votes, and your friends' progress updates live. When everyone is done you
      go to Results, which totals the votes and picks the winner with a Directions
      button. The restaurant list is hard coded (later a 3rd party API), friends
      joining and voting use setInterval (later WebSocket), and login and votes use
      localStorage (later the service and database).
- [x] **Hooks** - useState for the login inputs, the logged in user, the join code,
      the location, the joined list, which restaurant you are on, your votes, and
      your friends' progress. useEffect runs the setInterval timers on the waiting
      and vote pages (and clears them when you leave), and watches for everyone to
      be done voting so it can jump to the results.

## Service deliverable

For this deliverable I did the following.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Node.js/Express HTTP service** - service/index.js is an Express app on port
      4000 with its own package.json (express, cookie-parser, bcryptjs, uuid). All the
      endpoints are on an /api router. Users and groups are kept in memory for now.
- [x] **Static middleware for frontend** - express.static('public') serves the Vite
      build. Any path that isn't an endpoint gets index.html so React Router still
      works when you refresh on a page like /vote. vite.config.js proxies /api to
      port 4000 when I run npm run dev.
- [x] **Calls to third party endpoints** - "Use my Location" on the waiting page gets
      your latitude and longitude from the browser, then fetches OpenStreetMap's
      Nominatim reverse geocoding API to turn them into a city and state like
      "Provo, UT". If you block location or the lookup fails it shows an error.
- [x] **Backend service endpoints** - Groups: POST /api/group makes a group with a
      4 letter code and you as the host, POST /api/group/:code/join joins it, GET
      /api/group/:code gives who joined, and PUT /api/group/:code/start lets only the
      host start the voting with a location. Voting: GET /api/group/:code/restaurants
      gives everyone the same list, POST /api/group/:code/vote saves your yes votes,
      and GET /api/group/:code/results adds up everyone's votes most first.
- [x] **Frontend calls service endpoints** - Login and Create call the auth
      endpoints. Start makes or joins a group. Waiting asks the service who joined
      every 2 seconds and everyone moves to Vote when the host starts. Vote gets the
      restaurants from the service, sends your votes, and waits until everyone has
      voted. Results shows the real totals from the service. The fake friends are
      still there until the WebSocket deliverable.
- [x] **Supports registration, login, logout, and restricted endpoint** - POST
      /api/auth/create registers, PUT /api/auth/login logs in, and DELETE
      /api/auth/logout logs out. The token is a uuid in an httpOnly cookie. Every
      group and vote endpoint goes through verifyAuth, so without a valid token you
      get a 401. GET /api/user/me is restricted too.
- [x] **Uses BCrypt to hash passwords** - Passwords are hashed with bcrypt.hash
      (10 rounds) when you register and checked with bcrypt.compare when you log in.
      The plain password is never saved.

## DB Deliverable

For this deliverable I did the following.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Stores application data in MongoDB** - Groups and votes are in MongoDB Atlas now
      instead of in memory, so they survive the server restarting. The group collection
      holds the code, host, members, location, and whether voting started. Joining uses
      $addToSet so you can only be in the members list once. Votes are their own
      collection, one document per person per group, saved with replaceOne + upsert, so
      two people finishing at the same time cant overwrite each other. The results
      endpoint adds up the vote documents for the group. The restaurants are in a
      restaurant collection too, filled the first time the service starts, so nothing
      the app uses is kept in server memory anymore. Only members of a group can read
      it, its restaurants, or its results. See service/database.js.
- [x] **Stores credentials in MongoDB** - Users are in the user collection with their
      email, bcrypt password hash, and auth token. Register inserts the user, login
      checks the hash and saves a new token, every restricted endpoint looks the token
      up in MongoDB, and logout sets the token to null so the old cookie stops working.
      The database login is in dbConfig.json, which is in .gitignore so it never goes
      to GitHub.

## WebSocket Deliverable

For this deliverable I did the following.

- [x] I completed the prerequisites for this deliverable (Simon WebSocket deployed, GitHub link, Git commits)
- [x] **Backend listens for WebSocket connection** - service/peerProxy.js makes a
      WebSocketServer on the same http server as express (port 4000). After connecting,
      the page sends a subscribe message with its group code. The server checks the
      login cookie and that you are in the group, then keeps a set of connections for
      each group code. Dead connections get cleaned up with a ping every 10 seconds.
- [x] **Frontend makes WebSocket connection** - src/groupSocket.js connects to /ws
      (wss on the live site) and subscribes to your group. The waiting page and the vote
      page both use it. vite.config.js proxies /ws to the backend for npm run dev.
- [x] **Data sent over WebSocket connection** - The server pushes to everyone in the
      group when someone joins (the new member list), when the host starts voting (the
      location), and every time someone finishes voting (how many voted and who).
- [x] **WebSocket data displayed in the application interface** - The Joined list on the
      waiting page updates the moment someone joins, everyone gets moved to the vote
      page when the host starts, and the vote page shows "2 of 3 people have voted" and
      Done or Voting... next to each person. When the last person votes every screen
      jumps to the results at the same time. This replaced the old polling.
- [x] **The application is fully functional** - The fake friends (Kate, Conner, Lily) are
      gone. Everyone in the list is a real logged in person in your group, and nothing
      is mocked anymore.
