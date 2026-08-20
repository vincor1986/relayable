This project is a Next.js project hosted at https://relayable.dev

The project is designed to act as a developer tool - specifically aiding developers when making access requests to thei clients for access and permissions to third-party platforms and services.

It was noted by many freelance and professional developers that asking for credentials / API tokens or access-related configuration was either treated with suspicion or time-consuming to create how-to guides to inform non-technical clients how to grant these access permissions themselves.

As such, Relayable exists to help developers create customised how-to guides for supported platforms (also called vendors) to save time and provide a uniform way to issue these requests to their clients.

The list of supported platforms is shown at /guides
SSR rendered guides are shown at /dev-guides/[...guideData] whereas interactive guides are shown at /guides/[...guideDetails]. Users can also generate a PDF of multiple platform guides by completing the multi-step form at /guide-package

You can find useful utility functions in the /util folder, and server actions to interact with Mongo in the /actions/guides directory

You can see a comprehensive styling spec in @.claude/rules/styling.md - please adhere to this in keeping with Next.js conventions (layout files etc)
