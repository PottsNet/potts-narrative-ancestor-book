# Potts Narrative Ancestor Book

A custom webtrees module that creates a personalised narrative ancestor book from GEDCOM facts, family events, notes and media.

## Versions

- Stable: 0.8.4 (normal update feed)
- Testing: 0.9.0-beta.1 (manual opt-in; not a regular update)

## What it does

- Adds a **Your Book** menu item with a custom icon.
- Lets visitors search for an individual in the active tree and use that person as the root of the book.
- Beta: generates a readable ancestor book across 1 to 20 generations (the selected person is generation 1), with each direct-line person included once along the shortest discovered path.
- Beta: automatically divides larger books into independently printable/downloadable volumes of at most 128 direct-line people, with a total safety limit of 2,048 direct-line people. Reduce the depth if that limit is exceeded; no silently truncated book is produced.
- Beta: optionally includes recorded siblings of direct ancestors (visible names and recorded birth/death years only, not their descendants). Sibling summaries are deduplicated across volumes and capped at 1,024 for the selection. The links reflect recorded family relationships, not necessarily biological relationships.
- Supports personal wording such as **you**, **your father** and **your great-grandmother**, or neutral wording such as **the selected person’s father**.
- Builds the story in chronological order using births, christenings, education, residences, occupations, migration, military service, marriages, children, deaths, burials and selected life events.
- Adds ages at major life events where useful without overloading the story.
- Groups children into natural family paragraphs.
- Includes thumbnail photographs and compact photo panels where dated events have attached media.
- Provides a print-friendly layout for browser PDF export.
- Provides a HTML download that can be opened in Microsoft Word and saved as DOCX.
- Applies webtrees privacy checks before showing people, suggestions and media.

## Requirements

- webtrees 2.2 is recommended.
- PHP 8.3 or later is recommended for current webtrees 2.2 installations.
- No Composer install step is required.

## Installation

### Manual installation

1. Download the release ZIP for the desired version from GitHub release assets (stable: `potts_narrative_ancestor_book_v0.8.4.zip`; beta testers: `potts_narrative_ancestor_book_v0.9.0-beta.1.zip`).
2. Do **not** use GitHub’s automatic `Source code.zip` download for installation.
3. Unzip the release package.
4. Copy the included `potts_narrative_ancestor_book` folder into your webtrees `modules_v4` folder.
5. In webtrees, go to **Control panel → Modules**.
6. Enable **Potts Narrative Ancestor Book**.
7. Use the **Your Book** menu item to generate a book.

### Custom Module Manager

This module includes the public module metadata needed by webtrees and Custom Module Manager:

- `customModuleVersion()` returns the installed version.
- `customModuleLatestVersionUrl()` points to `latest-version.txt` in the GitHub repository.
- `customModuleSupportUrl()` points to the GitHub repository.
- The release asset contains the module folder at the top level, ready for `modules_v4`.

Custom Module Manager uses the public repository and regular release information to check versions and install the release asset. Beta releases are manual opt-in and do not advance the regular update feed.

## Upgrade notes

Before upgrading, remove or disable older folders such as `narrative_ancestor_book` or `pots_narrative_ancestor_book` if they are still installed. The folder name for this module should be:

```text
potts_narrative_ancestor_book
```

This module does not store generated books in the module folder, so replacing the module folder should not overwrite generated books.

## Release process

For a new release:

1. Update `CUSTOM_VERSION`, `README.md` and `CHANGELOG.md` in a pull request.
2. Wait for the webtrees browser checks and installation ZIP validation to pass.
3. Merge the tested pull request.
4. Run **Publish verified regular release** using the tested commit SHA, successful workflow run ID and version. The workflow verifies the package and publishes it before advancing `latest-version.txt`.

The package includes the installed release version in its own `latest-version.txt`. The public feed only advances after regular release publication. For a beta, publish the verified ZIP as a GitHub pre-release using the separate beta workflow; do not update the regular feed.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## Support

Use GitHub issues for bug reports and feature requests:

https://github.com/PottsNet/potts-narrative-ancestor-book/issues

## Licence

GPL-3.0-or-later. See [LICENSE](LICENSE).
