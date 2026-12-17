# Project video assets

Production project videos load from an immutable snapshot in the public GitHub
repository. This keeps them outside Hostinger's deployment output, which is
replaced on each deploy. Do not manually upload project MP4 files into the
deployed app's `public_html` or `dist` directory.

For local development, place the files in `public/media/`; that directory is
ignored by Git and the dev server uses those local copies. To use another
persistent media host in production, set `VITE_MEDIA_BASE_URL` to a directory
URL containing the seven files listed below.

Required filenames:

- `logo-project.mp4`
- `website-project.mp4`
- `aluslimindia.mp4`
- `Istreetnetwork.mp4`
- `Pathshala.mp4`
- `Kliq.mp4`
- `Medinovation.mp4`

The production snapshot is pinned to commit
`61700d38e84725659304cbffee5295cc09a4da70` so future pushes do not change the
video source or require rebuilding the asset payload into each deployment.
