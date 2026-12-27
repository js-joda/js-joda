# Contributing to js-joda

Thanks for helping! js-joda is maintained by volunteers in their spare time. These notes help us get your change reviewed.

## What we accept

- Bug fixes, especially where js-joda behaves differently from [ThreeTen-Backport](https://www.threeten.org/threetenbp/) (or [ThreeTen-Extra](https://www.threeten.org/threeten-extra/) for `@js-joda/extra`).
- Features that are part of the ThreeTen API. We don't add features beyond it.

## Do not use OpenJDK source code

js-joda is BSD licensed, OpenJDK is licensed under the GPL. We can't accept code that is copied, translated or adapted from OpenJDK's `java.time`, whether by hand or by an AI tool.

- **Fine:** ThreeTen source code, the Javadoc, JDK bug reports, and comparing results by running Java.
- **Not fine:** porting a fix from the OpenJDK source.

If ThreeTen has the same bug, write an independent fix. If you or your AI tool read the OpenJDK source for the code you are changing, say so in the pull request.

## AI tools

You may use AI tools. Please tell us which ones and for what, check the result yourself, and be ready to answer questions about the change. You are responsible for what you submit.

## Pull requests

- Keep each pull request to one topic.
- Show an example with concrete values and results you actually ran.
- Add a test that fails on `main` and passes with your change.
- Run the checks in every package you changed:

  ```bash
  npm ci                 # once, in the repository root
  cd packages/core
  npm run build-dist     # the other packages need the build of core
  npm test
  npm run lint
  ```

- You don't need to edit `CHANGELOG.md`, we do that.

## License

By contributing you agree that your contribution is licensed under the [BSD 3-Clause License](LICENSE).
