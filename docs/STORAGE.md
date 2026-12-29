# Object storage

The API storage abstraction supports local storage and configured S3-compatible or Azure Blob storage.

Production deployments should use S3-compatible object storage or Azure Blob Storage. Files must not be publicly listed. Public download of private source material is not supported.

Required settings:

- S3: `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_FORCE_PATH_STYLE`.
- Azure: `STORAGE_CONNECTION_STRING`, `STORAGE_CONTAINER`.

Uploads remain subject to size validation and configured malware scanning. Rejected or unscanned private files must not become public.
