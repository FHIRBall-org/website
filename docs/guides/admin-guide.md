# FHIRBall Website — Admin Guide

Day-to-day administration reference for the FHIRBall website. Covers user management, content editing, and deployment.

---

## Table of Contents

1. [User Management (Netlify Identity)](#1-user-management-netlify-identity)
2. [Accessing the CMS](#2-accessing-the-cms)
3. [Managing Articles](#3-managing-articles)
4. [Managing Events](#4-managing-events)
5. [Editorial Workflow](#5-editorial-workflow)
6. [Media / Image Uploads](#6-media--image-uploads)
7. [Deployments](#7-deployments)
8. [What Requires a Developer](#8-what-requires-a-developer)

---

## 1. User Management (Netlify Identity)

Authentication is handled by **Netlify Identity**. Editors log in with email/password — no GitHub account required. The free tier supports up to **5 users**.

### Inviting a new user

1. Log in to [app.netlify.com](https://app.netlify.com) and open the **FHIRBall** site.
2. Go to **Site configuration → Identity → Users**.
3. Click **Invite users**.
4. Enter the editor's email address and click **Send**.
5. The editor receives an email with a link to set their password. The link is valid for **24 hours**.
6. Once they accept the invite, they can log in at `https://fhirball.org/admin`.

> **Note:** If the invite expires before the editor accepts it, delete the pending user and re-invite.

### Changing a user's role

All users have the same access level by default (full CMS access). Role-based restrictions are not configured. If you need to restrict access, contact a developer.

### Removing a user

1. In the Netlify dashboard: **Site configuration → Identity → Users**.
2. Click the user's name.
3. Click **Delete user** (red button at the bottom of the modal).
4. Confirm deletion.

Deleted users lose access immediately.

### Resetting a forgotten password

Editors can reset their own password via the login screen at `/admin` — click **Forgot password?**. No admin action is required.

If a user is locked out entirely, delete and re-invite them.

---

## 2. Accessing the CMS

- **URL:** `https://fhirball.org/admin`
- **Login:** Email + password (set when accepting the invite)

After login the editor lands on the CMS dashboard with two collections: **Articles** and **Events**.

---

## 3. Managing Articles

Articles appear on the `/resources` page of the site.

### Creating an article

1. In the CMS, click **Articles → New Article**.
2. Fill in the fields:

   | Field | Notes |
   |---|---|
   | **Title** | Required. Shown as the page heading and in the resources list. |
   | **Description** | Required. Appears as the card summary on `/resources`. |
   | **Publish Date** | Required. Pick a date using the date picker (format: YYYY-MM-DD). |
   | **Author** | Optional. Defaults to "FHIRBall Alliance". |
   | **Featured Image** | Optional. Upload via the media library (see §6). |
   | **Tags** | Optional. Comma-separated list (e.g. `FHIR, Interoperability`). |
   | **Body** | Required. WYSIWYG rich-text editor. |

3. Click **Save** to save as a Draft.
4. When ready, promote through the editorial workflow (see §5).

### Editing an existing article

1. Click **Articles** in the left sidebar.
2. Click the article title.
3. Make changes and click **Save**.
4. Promote the draft through the workflow if it's a new draft, or publish directly if it's already in "Ready" status.

### Deleting an article

1. Open the article in the CMS.
2. Click the **Delete unpublished changes** button (for drafts) or the trash icon (for published articles).

> Deleting a published article removes the Markdown file from the repo and triggers a new deploy. The page will return a 404 after the deploy completes.

---

## 4. Managing Events

Events appear on the `/events` page, sorted by start date (ascending).

### Creating an event

1. Click **Events → New Event**.
2. Fill in the fields:

   | Field | Notes |
   |---|---|
   | **Title** | Required. Name of the event (e.g. "HIMSS 2026"). |
   | **Image** | Optional. Event logo or banner. |
   | **Location** | Optional. City, state or "Virtual". |
   | **Start Date** | Required. Date picker (YYYY-MM-DD). |
   | **End Date** | Optional. Leave blank for single-day events. |
   | **Time** | Optional. Free-text (e.g. "9:00 AM – 5:00 PM ET"). |
   | **Description** | Required. Short plain-text summary (2–4 sentences). |
   | **External URL** | Required. Link to the event's official website. |
   | **Body** | Optional. Additional rich-text content (agenda, speakers, etc.). |

3. Save and promote through the editorial workflow.

### Past events

Past events remain visible on the `/events` page. There is no automatic archiving. To remove a past event, delete it in the CMS (see "Deleting an article" above — same process).

---

## 5. Editorial Workflow

The CMS uses a three-stage workflow. Content is not published to the live site until it reaches **Ready** and is merged.

```
Draft  →  In Review  →  Ready  →  Published (live)
```

| Stage | What happens | Who acts |
|---|---|---|
| **Draft** | Saved to a feature branch. Not visible on the live site. | Editor |
| **In Review** | A pull request is opened in GitHub. | Editor marks it ready for review |
| **Ready** | PR is approved. Click **Publish** in the CMS to merge to `main`. | Reviewer / Admin |
| **Published** | Netlify builds and deploys. Live in ~1–2 minutes. | Automatic |

### Promoting a piece of content

In the CMS editorial workflow board (the **Workflow** tab in the top nav):

- Drag a card left or right between columns, **or**
- Open the content item and change the **Status** dropdown at the top.

### Publishing from "Ready"

Once a card is in the **Ready** column, open the content item and click the **Publish** button. This merges the PR and triggers a Netlify deploy.

---

## 6. Media / Image Uploads

All uploaded images are stored in `public/images/` in the repository.

### Uploading an image

1. In any image field, click **Choose an image**.
2. Click **Upload** to add a new file, or click an existing image to reuse it.
3. Supported formats: JPG, PNG, SVG, WebP, GIF.

### Image guidelines

- **Articles:** Use a 16:9 image for the featured image (1200×675 px recommended).
- **Events:** Event logos display with `object-contain` (no cropping). Provide the original logo at its native aspect ratio.
- **File naming:** Use lowercase, hyphenated names (e.g. `himss-2026-logo.png`). Avoid spaces.
- **File size:** Keep images under 500 KB. Compress before uploading if needed.

---

## 7. Deployments

### The two environments

Netlify builds this repository into two separate websites. Which one you get depends entirely on which branch a change lands on.

| Environment | Branch | Address | What it is for |
|---|---|---|---|
| Staging | `staging` | <https://staging--fhirball.netlify.app> | A private copy for checking changes before the public sees them |
| Production | `main` | <https://fhirball.org> | The live public site |

Netlify rebuilds an environment only when its branch receives a new commit. A change saved on someone's laptop, or sitting in a branch nobody pushed, appears on neither site. Production is also reachable at <https://fhirball.netlify.app>, which serves the same build as fhirball.org.

The two are genuinely independent, and they drift apart on purpose. Whenever work has been pushed to `staging` but not yet to `main`, staging shows the newer content and fhirball.org keeps showing the old until the change is promoted. That gap is the point of having staging at all.

### Where CMS edits go

Content published through the CMS at `/admin` goes **straight to production**, not to staging. The CMS is configured with `branch: main` in `public/admin/config.yml`, so when you move an article or event to **Ready** and publish it, the change lands on `main` and the public site rebuilds within a minute or two.

Staging is therefore a developer path, not a CMS path. There is no way to preview a CMS article on staging without a developer moving it there. If you want a second pair of eyes on an article before the public sees it, use the editorial workflow's **In Review** state (section 5) rather than staging.

### Deploying to staging

This is a developer task and runs on your own machine, in a clone of the repository.

Push the `staging` branch. That single push is the whole trigger.

```bash
git push origin staging
```

If you are working on a different branch and want its current state on staging, push your branch onto `staging` without switching branches:

```bash
git push origin HEAD:staging
```

Netlify only rebuilds when it receives a new commit, so if you need to force a rebuild without changing any content, make an empty commit first:

```bash
git commit --allow-empty -m "chore: trigger staging deployment" && git push origin staging
```

Then open <https://staging--fhirball.netlify.app> and check the pages you changed. Allow a minute or two for the build.

Looking at the page in a browser can mislead you, because a stale copy may still be cached. To be certain the new build is live, search the page for wording that exists only in your change. The pattern is:

```bash
curl -sL https://staging--fhirball.netlify.app/PATH/ | grep -c "SOME NEW WORDING"
```

Worked example, for a change that rewrote the HIKE HEALTH profile to mention its Basecamp service:

```bash
curl -sL https://staging--fhirball.netlify.app/members/hike-health/ | grep -c "HIKE Basecamp"
```

A count of `0` means the old build is still being served, so wait and run it again. Any number above `0` means your change is live.

Keep the `-L`, which tells `curl` to follow redirects, and keep the trailing slash on the page path. Dropping the slash makes the site answer with a redirect instead of the page, and without `-L` the count then comes back `0` even though the change is live. That failure looks identical to a deploy that never happened:

This one reports `0` and is misleading, because the slash is missing and `-L` is absent:

```bash
curl -s https://staging--fhirball.netlify.app/members/hike-health | grep -c "HIKE Basecamp"
```

This one reports the true count:

```bash
curl -sL https://staging--fhirball.netlify.app/members/hike-health/ | grep -c "HIKE Basecamp"
```

### Promoting staging to production

Once staging looks right, production gets the same commits. Because `main` and `staging` share history, this is a fast-forward: no merge commit, and production ends up with the exact build that was reviewed on staging.

First confirm there is nothing on `main` that is missing from `staging`, which would mean the two have diverged and need a real merge:

```bash
git fetch origin && git rev-list --left-right --count origin/main...staging
```

The output is two numbers separated by a tab. The left number counts commits that exist only on `main`. It must be `0`. The right number counts the commits about to be promoted. A left number above `0` means somebody committed to `main` directly, most likely through the CMS, and a developer needs to reconcile the branches before promoting.

With a left number of `0`, promote:

```bash
git push origin staging:main
```

Then confirm production actually rebuilt, using the same wording check against the live domain:

```bash
curl -sL https://fhirball.org/members/hike-health/ | grep -c "HIKE Basecamp"
```

Do not treat the Netlify dashboard alone as confirmation. A **Published** row tells you a build finished, not that the public page changed. The wording check above is what proves it.

### Checking deploy status

1. Log in to [app.netlify.com](https://app.netlify.com).
2. Open the FHIRBall site, named **fhirball**.
3. Click **Deploys** in the left sidebar.
4. The most recent deploy is at the top. Status indicators: **Published** (success), **Failed** (error), **Building** (in progress).

Staging and production builds share this one list. Each row names the branch it came from, so a row labeled `staging` is a staging build and a row labeled `main`, usually also marked **Production**, is the live site. Reading the branch label matters: a green **Published** row only tells you that *some* environment built, not that the public site changed.

### Deploy failed — what to do

1. Click the failed deploy to see the build log.
2. Common causes: a Markdown file with malformed frontmatter, a missing required field, or an image reference pointing to a file that doesn't exist.
3. If the cause is a CMS content issue, fix the content in the CMS, publish again, and a new deploy will trigger.
4. If the cause is unclear, share the build log with a developer.

### Triggering a manual redeploy

In Netlify **Deploys**, click **Trigger deploy → Deploy site**. Useful if a deploy needs to be re-run without a code change.

---

## 8. What Requires a Developer

The following tasks are not managed through the CMS and require a code change:

| Task | Why |
|---|---|
| Adding or editing **member profiles** | Members are managed as Markdown files in `src/content/members/` with logos in `public/images/members/`. No CMS editor for these. |
| Adding or changing **org badges** on a member | Badges are defined inside the member's own Markdown file and their logos live in `public/images/org-logos/`. No CMS editor for these. See *Org badges* below. |
| Deploying to **staging** | Requires pushing the `staging` branch from a clone of the repository. The CMS only publishes to `main`. See section 7. |
| Promoting **staging to production** | Requires `git push origin staging:main`. See section 7. |
| Changing the site **layout, navigation, or styling** | Requires editing Astro components and Tailwind CSS. |
| Adding a new **CMS collection or field** | Requires updating both `public/admin/config.yml` and `src/content.config.ts`. |
| Adding a **new page** | Requires a new file in `src/pages/`. |
| Changing **form fields** on the contact form | Fields must stay in sync between `src/pages/index.astro` and `public/form.html`. |
| Netlify **environment variables or build settings** | Managed in Netlify dashboard or `netlify.toml`. |
| Adding more than **5 CMS users** | The Netlify free tier limit. Upgrading the Netlify plan is required. |

### Org badges

An org badge is the small logo-and-name chip that says which standards bodies a member belongs to. On a member's own page they appear under a heading that reads **Member of**. Smaller versions appear on the member tiles on the homepage and on the members list.

Badges are not a separate file or a CMS collection. Each one is an entry under `orgLogos:` in that member's Markdown file in `src/content/members/`. Adding a badge to a member means editing that member's file and nothing else.

A single entry looks like this, taken from `src/content/members/aegis.md`:

```yaml
orgLogos:
  - name: "HL7 FAST Accelerator"
    shortName: "FAST Accelerator"
    logo: "/images/org-logos/HL7 FAST.png"
    url: "https://www.hl7.org/fast"
    cardBadge: true
```

The fields mean the following.

- `name` is the full official name of the organization. It is required. It is also the text a screen reader announces for the logo, so it should stay complete even when the badge displays something shorter.
- `shortName` is optional. When it is present, it is the text a reader sees beside the logo. It exists because several of these logos already spell the brand out, so without it the badge reads "DA VINCI" in the picture and "HL7 Da Vinci Accelerator" in words right next to it. Leave `shortName` out when the logo does not repeat the name, as with HL7 International.
- `logo` is the path to the image, which must already exist in `public/images/org-logos/`.
- `url` is where the badge links to. Confirm it opens the page you intend before committing it. The HL7 accelerator pages do not all follow one pattern: FAST is at `https://www.hl7.org/fast` and CodeX is at `https://www.hl7.org/codex`, but Da Vinci is at `https://www.hl7.org/about/davinci/`, and `https://www.hl7.org/davinci` returns a "not found" page.
- `cardBadge` decides whether the badge appears on the compact strips, which are the member tiles on the homepage and the cards on the members list. Set it to `false` to keep a badge off both of those while still showing it on the member's own page, which always lists every badge. Every badge in the site sets it to `true` today.

All three places that show badges render from one component, `src/components/OrgBadges.astro`. Change the look there and every page follows. Earlier the markup was copied into three files and the copies drifted apart, which is why they were combined.

Two tests in `tests/unit/content.test.ts` list, by name, exactly which members carry each badge. Adding a badge to a member will make the matching test fail until that member is added to the list. That failure is the test doing its job, not a problem with your change: update the list to match.

### Images added by a developer

Images uploaded through the CMS are committed for you, so this section does not apply to them. It applies to images a developer copies into `public/images/` by hand, such as a member logo or an org badge logo.

Copying the file into the folder is not enough. The file must also be committed to git. Netlify builds the site from the repository, not from anyone's laptop, so a file that exists only on your machine is simply absent once the site is built. The page then serves a broken image.

This is worth spelling out because nothing local warns you. `npm run build` succeeds, the dev server shows the image correctly, and the tests pass. The first sign of trouble is a broken image on the deployed site. To check before pushing, ask git whether it knows the file:

```bash
git ls-files public/images/org-logos/
```

If the file you just added is missing from that list, commit it. The tests now make the same check for both member logos and badge logos, so an uncommitted image fails the test suite rather than reaching a deploy.

Member logos have a size limit the tests enforce: anything over 100,000 bytes (roughly 100 KB) fails. This is stricter than the 500 KB guideline in section 6, which covers article and event images uploaded through the CMS. Logos are small on screen, so a full-resolution original is wasted bytes on every visitor's page load. Resize before committing. For comparison, the largest member logo in the site today is about 27 KB.

For any of these, open a GitHub issue or contact the development team.
