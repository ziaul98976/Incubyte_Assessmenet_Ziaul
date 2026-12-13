# Test report

Generated on 13 December 2026 with Node v22.23.5. Reproduce with `npm run coverage` in `backend/` and `frontend/`.

## Backend

```text

 RUN  v5.1.2 backend
      Coverage enabled with v8

 ✓ tests/events.test.ts > authentication and authorisation > rejects requests without a token 267ms
 ✓ tests/events.test.ts > authentication and authorisation > rejects a token signed with another secret 221ms
 ✓ tests/events.test.ts > authentication and authorisation > forbids a normal user from post /api/events 225ms
 ✓ tests/events.test.ts > authentication and authorisation > forbids a normal user from put /api/events/1 221ms
 ✓ tests/events.test.ts > authentication and authorisation > forbids a normal user from delete /api/events/1 220ms
 ✓ tests/events.test.ts > POST /api/events > creates an event with a unique id 223ms
 ✓ tests/events.test.ts > POST /api/events > rejects the duplicate code "ROCK-01" 222ms
 ✓ tests/events.test.ts > POST /api/events > rejects the duplicate code "rock-01" 225ms
 ✓ tests/events.test.ts > POST /api/events > rejects the duplicate code "  Rock-01 " 224ms
 ✓ tests/events.test.ts > POST /api/events > rejects an empty name 224ms
 ✓ tests/events.test.ts > POST /api/events > rejects an unknown category 223ms
 ✓ tests/events.test.ts > POST /api/events > rejects an unparseable date 229ms
 ✓ tests/events.test.ts > POST /api/events > rejects a negative price 218ms
 ✓ tests/events.test.ts > POST /api/events > rejects a price with fractions of a paisa 219ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative seats 217ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 229ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 235ms
 ✓ tests/events.test.ts > PUT /api/events/:id > updates only the supplied fields 225ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows an event to keep its own code 235ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects another event's code and leaves the event unchanged 230ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects an empty update 225ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for unknown id 999 231ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for unknown id abc 227ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > removes the event and frees its code 278ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 when deleting twice 288ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by partial name, ignoring case 297ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by partial venue 229ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by category 230ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by start of date range 228ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by end date, inclusive of that whole day 247ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by exact date-time bounds 245ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by minimum price, inclusive 228ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by maximum price, inclusive 227ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by combined filters 233ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by no filters 228ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by blank filters 227ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by literal % rather than a wildcard 227ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by quotes without breaking the query 225ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a non-numeric price 223ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an inverted price range 220ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an inverted date range 220ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an invalid date 279ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an unknown category 297ms
 ✓ tests/myBookings.test.ts > GET /api/bookings/me > returns only the caller's bookings, newest first 364ms
 ✓ tests/myBookings.test.ts > GET /api/bookings/me > requires authentication 294ms
 ✓ tests/myBookings.test.ts > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its seats 301ms
 ✓ tests/myBookings.test.ts > POST /api/bookings/:id/cancel > cannot be done twice 302ms
 ✓ tests/myBookings.test.ts > POST /api/bookings/:id/cancel > is forbidden for another user 301ms
 ✓ tests/myBookings.test.ts > POST /api/bookings/:id/cancel > is forbidden for an admin who did not make it 304ms
 ✓ tests/myBookings.test.ts > POST /api/bookings/:id/cancel > is refused once the event has started 298ms
 ✓ tests/myBookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for unknown booking 999 297ms
 ✓ tests/myBookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for unknown booking abc 297ms
 ✓ tests/myBookings.test.ts > deleting an event that has bookings > is refused while ticket holders still expect to attend 305ms
 ✓ tests/myBookings.test.ts > deleting an event that has bookings > is allowed once all bookings are cancelled, keeping the history 297ms
 ✓ tests/myBookings.test.ts > deleting an event that has bookings > is allowed after the event has taken place 294ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > records the booking and reduces the seats available 268ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > keeps the price paid even if the event price changes later 232ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > can sell the last seat, but no more 230ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > rejects {"tickets":0} without touching the seats 235ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > rejects {"tickets":-1} without touching the seats 226ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > rejects {"tickets":1.5} without touching the seats 233ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > rejects {"tickets":"2"} without touching the seats 231ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > rejects {"tickets":null} without touching the seats 226ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > rejects {} without touching the seats 224ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > rejects more tickets than are available without touching the seats 227ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > refuses an event whose start has already passed 224ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > refuses an event whose start is starting this very instant 224ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 221ms
 ✓ tests/booking.test.ts > POST /api/events/:id/book > requires authentication 222ms
 ✓ tests/addSeats.test.ts > POST /api/events/:id/add-seats > increases the seats available 208ms
 ✓ tests/addSeats.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 156ms
 ✓ tests/addSeats.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 150ms
 ✓ tests/addSeats.test.ts > POST /api/events/:id/add-seats > rejects {"seats":2.5} 151ms
 ✓ tests/addSeats.test.ts > POST /api/events/:id/add-seats > rejects {"seats":"10"} 151ms
 ✓ tests/addSeats.test.ts > POST /api/events/:id/add-seats > rejects {} 152ms
 ✓ tests/addSeats.test.ts > POST /api/events/:id/add-seats > is forbidden for normal users 222ms
 ✓ tests/addSeats.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 151ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a normal user and returns a token without exposing the password 126ms
 ✓ tests/auth.test.ts > POST /api/auth/register > stores a hash rather than the plain password 78ms
 ✓ tests/auth.test.ts > POST /api/auth/register > ignores any attempt to self-assign the admin role 77ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects a duplicate email regardless of letter case 149ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name 7ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email 5ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password 5ms
 ✓ tests/auth.test.ts > POST /api/auth/register > answers malformed JSON with a 400, not a server error 6ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a signed JWT for valid credentials 150ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a wrong password with the same generic error 151ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects a unknown email with the same generic error 85ms
 ✓ tests/bootstrap.test.ts > seeding > creates an admin who can log in, and is safe to repeat 263ms
 ✓ tests/bootstrap.test.ts > seeding > takes over the address if someone else registered it first 222ms
 ✓ tests/bootstrap.test.ts > seeding > adds upcoming sample events only once 6ms
 ✓ tests/bootstrap.test.ts > loadConfig > applies local defaults 4ms
 ✓ tests/bootstrap.test.ts > loadConfig > reads overrides 4ms
 ✓ tests/bootstrap.test.ts > loadConfig > refuses to run in production without a real secret 5ms

 Test Files  7 passed (7)
      Tests  94 passed (94)
   Start at  14:11:49
   Duration  21.72s (tests 95%, import 5%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.81 |    96.66 |   98.79 |   98.73 |                   
 src               |   94.44 |    94.44 |   66.66 |   94.44 |                   
  app.ts           |   93.33 |        0 |      50 |   93.33 | 25                
 src/http          |   90.47 |    85.71 |     100 |   88.88 |                   
  errorHandler.ts  |   77.77 |       75 |     100 |   77.77 | 14-15             
  validate.ts      |     100 |    83.33 |     100 |     100 | 6                 
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.81% ( 250/253 )
Branches     : 96.66% ( 87/90 )
Functions    : 98.79% ( 82/83 )
Lines        : 98.73% ( 234/237 )
================================================================================
```

## Frontend

```text

 RUN  v5.1.2 frontend
      Coverage enabled with v8

 ✓ tests/admin.test.tsx > admin area > is not available to normal users 98ms
 ✓ tests/admin.test.tsx > admin area > adds an event 244ms
 ✓ tests/admin.test.tsx > admin area > shows a duplicate code error and keeps the form open 46ms
 ✓ tests/admin.test.tsx > admin area > edits details without overwriting the live seat count 64ms
 ✓ tests/admin.test.tsx > admin area > adds seats 53ms
 ✓ tests/admin.test.tsx > admin area > deletes after confirmation and reports a refusal 20ms
 ✓ tests/events.test.tsx > events dashboard > shows each upcoming event with venue, price and seats 105ms
 ✓ tests/events.test.tsx > events dashboard > disables booking when the event is sold out 18ms
 ✓ tests/events.test.tsx > events dashboard > disables booking when the event is already started 15ms
 ✓ tests/events.test.tsx > events dashboard > books the chosen number of tickets and refreshes the seats 101ms
 ✓ tests/events.test.tsx > events dashboard > shows why a booking failed 46ms
 ✓ tests/events.test.tsx > events dashboard > searches with only the filled-in filters and can reset 104ms
 ✓ tests/events.test.tsx > events dashboard > sends the date range as whole local days 76ms
 ✓ tests/auth.test.tsx > authentication > sends visitors who are not signed in to the login form 71ms
 ✓ tests/auth.test.tsx > authentication > signs in and shows the events dashboard 132ms
 ✓ tests/auth.test.tsx > authentication > shows the server's error message 92ms
 ✓ tests/auth.test.tsx > authentication > registers a new account 112ms
 ✓ tests/auth.test.tsx > authentication > returns to the login form when the token has expired 17ms
 ✓ tests/auth.test.tsx > authentication > shows the manage link to admins only 20ms
 ✓ tests/bookings.test.tsx > my bookings > lists bookings and offers Cancel only where cancelling is still possible 91ms
 ✓ tests/bookings.test.tsx > my bookings > cancels after confirmation and refreshes the list 28ms
 ✓ tests/bookings.test.tsx > my bookings > does nothing when the confirmation is dismissed 16ms
 ✓ tests/bookings.test.tsx > my bookings > shows an empty state 7ms

 Test Files  4 passed (4)
      Tests  23 passed (23)
   Start at  14:12:11
   Duration  4.31s (tests 42%, environment 35%, setup 11%, import 7%, worker 3%, transform 2%)

    Isolate  4 workers spawned · ~409ms startup each (spawn + environment, per file)
             at least ~1.23s faster with isolate: false — reuses workers across files instead of one per file

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   95.89 |    91.03 |   95.94 |   96.89 |                   
 src/api           |   92.59 |    89.47 |   81.81 |   95.23 |                   
  client.ts        |   85.71 |    86.66 |      50 |      90 | 21                
 src/auth          |    92.3 |     90.9 |     100 |   95.65 |                   
  AuthContext.tsx  |    92.3 |     90.9 |     100 |   95.65 | 20                
 src/components    |   98.78 |    96.29 |     100 |   98.66 |                   
  AddSeatsForm.tsx |   85.71 |       50 |     100 |   85.71 | 13                
  Modal.tsx        |     100 |       50 |     100 |     100 | 5                 
 src/lib           |     100 |       50 |     100 |     100 |                   
  format.ts        |     100 |       50 |     100 |     100 | 7                 
 src/pages         |   94.52 |    88.13 |   95.83 |   95.45 |                   
  AdminPage.tsx    |   93.93 |    81.25 |     100 |   96.55 | 36                
  BookingsPage.tsx |   92.85 |    83.33 |     100 |    92.3 | 19                
  EventsPage.tsx   |    90.9 |    93.33 |      80 |      90 | 36                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 95.89% ( 210/219 )
Branches     : 91.03% ( 132/145 )
Functions    : 95.94% ( 71/74 )
Lines        : 96.89% ( 187/193 )
================================================================================
```
