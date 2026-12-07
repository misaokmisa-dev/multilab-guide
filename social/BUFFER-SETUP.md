# X text-only Buffer scheduler

X `@sukura_kunn` is operated through Buffer only. Do not create X posts in Metricool.

## Current workflow

- Workflow: `.github/workflows/buffer-x-text-scheduler.yml`
- Script: `scripts/buffer_x_text_schedule.py`
- Source schedule: `social/buffer_x_text_posts.json`
- GitHub Actions secret: `BUFFER_API_KEY`
- Output: text-only X posts; no images or videos.
- JST slots: 11:40, 18:30, 21:15, and 24:15 (24:15 means 00:15 on the following calendar day).
- The workflow checks the connected `@sukura_kunn` X channel, avoids duplicate scheduled times, and verifies the Buffer queue after creation.
- The workflow uses `MAX_BUFFER_QUEUE=10` to stay within the configured queue cap. It fills the earliest missing future slots and leaves later slots for subsequent daily refills.
- Scheduled run: `5 10 * * *` UTC (19:05 JST). A push to the schedule file, text scheduler script, or this workflow also triggers the text scheduler when the matching path filter is met.

## Setup and verification

1. Create a Buffer API key in Buffer settings.
2. Add it in GitHub repository Actions secrets as `BUFFER_API_KEY`. Never commit or paste the key into source files or chat.
3. Open the **Buffer X Text Scheduler** workflow and use **Run workflow** only when a manual run is needed.
4. Confirm logs include `BUFFER_X_CONNECTED TRUE`, `BUFFER_VERIFIED_QUEUED`, and `BUFFER_SENT_CHECK_OK`. A queued post is not proof of publication; verify sent-history entries separately.

## Legacy image workflow

`.github/workflows/schedule-x-buffer.yml` and `social/buffer_x_posts.json` are the older image-post workflow. Do not run that workflow for the current X operation, because the current policy is text-only.
