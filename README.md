# BookBridge

A local B.Sc. resource-sharing application with a responsive interface, a Node.js server and a persistent SQLite database.

## Run locally

Install Node.js 22.13 or newer. From this directory run

```sh
node server.js
```

Open [BookBridge](http://127.0.0.1:3000). No package installation is needed. The database is created at `data/bookbridge.sqlite`. Set the `PORT` environment variable to use a different port.

## Using the workspace

Create a local profile under Student Profile. Add a book, notes, a question paper, a wanted book or educational supplies from the relevant page. Listings and uploads persist in the local database. Use the profile switcher to exercise requests and messaging between local profiles. An accepted request reserves a book. Both participants can confirm its transfer.

The library starts empty. Uploaded documents should be materials you have permission to share. Payments are arranged offline.

## Scope and deployment status

This implementation is a local development build. The profile switcher does not authenticate people, and all local records are available to the application. Do not expose it to the internet or use it for private student data.

Production Firebase integration, verified student registration, administrator management, production moderation, reputation and complete circulation history remain unfinished. AI features are unconfigured and are not simulated. Uploaded files currently reside in SQLite, which is suitable for local evaluation and requires replacement for the proposed hosted architecture.

## Verification

Run `node --check server.js` and `node --check app.js` to check JavaScript syntax. The local request, acceptance and two-party transfer flow was exercised against the running server.

## E-Book Library

E-books have their own SQLite collection and PDF and cover files are stored under `data/ebooks`. Create a local student profile, submit an e-book, and use My E-Books → Local review queue to approve or reject it. Approved books appear in the separate E-Book Library. The reader uses the browser's PDF viewer, so page and zoom controls depend on browser PDF support.

The local review queue and profile switcher are development tools. Firebase, authenticated student accounts, and a protected administrator dashboard are not connected. Sharing permission is declared by the uploader and requires human review. This build is unsuitable for public distribution.

The local submission, approval, file download and download counter were exercised against the running server.

## BookBridge AI

See [DIFY_SETUP.md](DIFY_SETUP.md) for Dify configuration and current limitations.
