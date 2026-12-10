import "server-only";
import {
  S3Client, CreateMultipartUploadCommand, UploadPartCommand, CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand, ListObjectsV2Command, PutObjectCommand, HeadObjectCommand, DeleteObjectsCommand, GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { need } from "@/lib/env";

let client: S3Client | null = null;
function s3() {
  return (client ??= new S3Client({
    region: "auto",
    endpoint: `https://${need("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: need("R2_ACCESS_KEY_ID"), secretAccessKey: need("R2_SECRET_ACCESS_KEY") },
  }));
}
const Bucket = () => need("R2_BUCKET");

export const PART_SIZE = 10 * 1024 * 1024; // 10 MB parts: a dropped connection loses at most one part
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 * 1024; // 5 GB

export async function startUpload(key: string, contentType: string) {
  const r = await s3().send(new CreateMultipartUploadCommand({ Bucket: Bucket(), Key: key, ContentType: contentType }));
  return r.UploadId!;
}

export async function signParts(key: string, uploadId: string, partNumbers: number[]) {
  return Promise.all(partNumbers.map(async (PartNumber) => ({
    partNumber: PartNumber,
    url: await getSignedUrl(s3(), new UploadPartCommand({ Bucket: Bucket(), Key: key, UploadId: uploadId, PartNumber }), { expiresIn: 3600 }),
  })));
}

export async function completeUpload(key: string, uploadId: string, parts: Array<{ partNumber: number; etag: string }>) {
  await s3().send(new CompleteMultipartUploadCommand({
    Bucket: Bucket(), Key: key, UploadId: uploadId,
    MultipartUpload: { Parts: parts.sort((a, b) => a.partNumber - b.partNumber).map((p) => ({ PartNumber: p.partNumber, ETag: p.etag })) },
  }));
}

export async function abortUpload(key: string, uploadId: string) {
  await s3().send(new AbortMultipartUploadCommand({ Bucket: Bucket(), Key: key, UploadId: uploadId }));
}

export async function putObject(key: string, body: Uint8Array, contentType: string) {
  await s3().send(new PutObjectCommand({ Bucket: Bucket(), Key: key, Body: body, ContentType: contentType }));
}

// A presigned single PUT: the signature covers the type and the exact size, so the browser
// cannot send a different or bigger file under it.
export async function signedPut(key: string, contentType: string, size: number, expiresIn = 900) {
  return getSignedUrl(s3(), new PutObjectCommand({ Bucket: Bucket(), Key: key, ContentType: contentType, ContentLength: size }),
    { expiresIn, signableHeaders: new Set(["content-type", "content-length"]) });
}

export async function objectSize(key: string): Promise<number | null> {
  try {
    const r = await s3().send(new HeadObjectCommand({ Bucket: Bucket(), Key: key }));
    return r.ContentLength ?? null;
  } catch {
    return null;
  }
}

export async function deleteObject(key: string) {
  await s3().send(new DeleteObjectsCommand({ Bucket: Bucket(), Delete: { Objects: [{ Key: key }] } }));
}

export async function signedDownload(key: string, filename: string, expiresIn = 300) {
  return getSignedUrl(s3(), new GetObjectCommand({
    Bucket: Bucket(), Key: key, ResponseContentDisposition: `attachment; filename="${filename.replace(/"/g, "")}"`,
  }), { expiresIn });
}

export async function signedView(key: string, expiresIn = 3600) {
  return getSignedUrl(s3(), new GetObjectCommand({ Bucket: Bucket(), Key: key }), { expiresIn });
}

export async function deletePrefix(prefix: string) {
  let token: string | undefined;
  do {
    const page = await s3().send(new ListObjectsV2Command({ Bucket: Bucket(), Prefix: prefix, ContinuationToken: token }));
    const keys = (page.Contents ?? []).map((o) => ({ Key: o.Key! }));
    if (keys.length) await s3().send(new DeleteObjectsCommand({ Bucket: Bucket(), Delete: { Objects: keys } }));
    token = page.NextContinuationToken;
  } while (token);
}
