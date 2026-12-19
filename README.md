# Rhythm without sign-in

Replace the previous tracker source files in the connected GitHub repository with these files. Keep netlify.toml and package.json at the repository root. Remove the old auth.js and public/auth.js. Commit to the production branch and wait for Netlify to publish. This version needs Netlify Functions and Blobs. The build command is npm test && npm run build and the publish folder is public.

To open the app to visitors, use the Netlify app settings, search for Project visibility under Visitor access and set Production to Public. Preview visibility can stay private. This makes the page accessible to anyone with the URL. Netlify Identity is no longer needed.

Each browser profile has a separate tracker. The server keeps data in Netlify Blobs and uses a random browser cookie to locate it. Anyone using the same browser profile can view or edit the same tracker. Clearing cookies, changing domains or using a different browser starts a separate tracker. Use Back up to save a private JSON copy and Import history to restore it. Imported non-empty months replace the corresponding months. Check for Saved after edits.

Old account records remain separate. No account data is automatically exposed or migrated. Avoid committing personal JSON backups, databases or credentials to GitHub.
