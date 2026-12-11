# Project video assets

The project listing and website case-study pages reference videos under `/media/`.
The MP4 files are intentionally excluded from Git. Keep them in the deployed
application's `dist/media/` directory, or set `VITE_MEDIA_BASE_URL` to a CDN base
URL and upload them there instead.

Required filenames:

- `logo-project.mp4`
- `website-project.mp4`
- `aluslimindia.mp4`
- `Istreetnetwork.mp4`
- `Pathshala.mp4`
- `Kliq.mp4`
- `Medinovation.mp4`

For local development, place the files in `public/media/`; that directory is
ignored by Git. After a Hostinger redeploy, upload the files to the deployed
`dist/media/` directory again, unless the media is hosted on a persistent CDN.
