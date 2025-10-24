import os
import uuid
from typing import Tuple

AWS_BUCKET = os.environ.get("AWS_S3_BUCKET")
AWS_REGION = os.environ.get("AWS_REGION")

def _ensure_upload_dir(path: str):
    os.makedirs(path, exist_ok=True)


class LocalStorage:
    def __init__(self, upload_dir: str):
        self.upload_dir = upload_dir
        _ensure_upload_dir(self.upload_dir)

    def save_file(self, upload_file) -> str:
        # generate safe filename
        _, ext = os.path.splitext(upload_file.filename or "")
        fname = f"{uuid.uuid4().hex}{ext}"
        dest = os.path.join(self.upload_dir, fname)
        # write bytes
        with open(dest, "wb") as f:
            content = upload_file.file.read()
            f.write(content)
        # return URL path (served from /uploads/)
        return f"/uploads/{fname}"

    def delete_file(self, file_url: str) -> bool:
        # expect file_url like /uploads/<filename>
        if not file_url.startswith("/uploads/"):
            return False
        fname = file_url.split("/uploads/", 1)[1]
        path = os.path.join(self.upload_dir, fname)
        if os.path.exists(path):
            os.remove(path)
            return True
        return False


class S3Storage:
    def __init__(self, bucket_name: str, region: str | None = None):
        import boto3
        self.bucket_name = bucket_name
        self.region = region
        self.client = boto3.client("s3")

    def save_file(self, upload_file) -> str:
        import boto3
        _, ext = os.path.splitext(upload_file.filename or "")
        key = f"syllabi/{uuid.uuid4().hex}{ext}"
        # upload
        upload_file.file.seek(0)
        self.client.upload_fileobj(upload_file.file, self.bucket_name, key)
        # return s3 url (public path depends on bucket policy)
        if self.region:
            return f"https://{self.bucket_name}.s3.{self.region}.amazonaws.com/{key}"
        return f"https://{self.bucket_name}.s3.amazonaws.com/{key}"

    def delete_file(self, file_url: str) -> bool:
        # assume file_url contains the key after the bucket domain
        # try to extract key if standard S3 URL
        if self.bucket_name in file_url:
            # naive extraction
            parts = file_url.split(f"{self.bucket_name}")
            if len(parts) > 1:
                key = parts[1].lstrip("./:/")
            else:
                return False
        else:
            # if url ends with key
            key = file_url.split('/')[-1]
        try:
            self.client.delete_object(Bucket=self.bucket_name, Key=key)
            return True
        except Exception:
            return False


# Choose storage implementation
def get_storage():
    if AWS_BUCKET:
        return S3Storage(AWS_BUCKET, AWS_REGION)
    # default local storage at backend/uploads
    base = os.path.dirname(os.path.dirname(__file__))
    upload_dir = os.path.join(base, "uploads")
    return LocalStorage(upload_dir)


storage = get_storage()
