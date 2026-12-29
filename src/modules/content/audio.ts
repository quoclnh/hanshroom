import {
  isDeliverableToLearner,
  type ContentMode,
  type LicenseStatus,
  type ReviewStatus,
} from './schemas';

export interface AudioAssetRecord {
  id: string;
  storageBucket: 'private' | 'public';
  storageKey: string;
  reviewStatus: ReviewStatus;
  licenseStatus: LicenseStatus;
}

export interface StorageSigner {
  createSignedUrl(
    bucket: string,
    key: string,
    expiresInSeconds: number
  ): Promise<string | null>;
  getPublicUrl(bucket: string, key: string): string | null;
}

const DEFAULT_PRIVATE_TTL_SECONDS = 15 * 60; // 15 minutes

/**
 * Resolves an audio asset URL while strictly enforcing per-asset licensing
 * (INV-3) and private/public bucket isolation (INV-4).
 * Returns null gracefully when unavailable or disallowed.
 */
export async function resolveAudioUrl(
  asset: AudioAssetRecord | null | undefined,
  signer: StorageSigner,
  options: {
    contentMode: ContentMode;
    isAuthenticated: boolean;
    privateBucketName?: string;
    publicBucketName?: string;
    ttlSeconds?: number;
  }
): Promise<string | null> {
  if (!asset) return null;

  if (!isDeliverableToLearner(asset, options.contentMode)) {
    return null;
  }

  if (asset.storageBucket === 'private' || asset.licenseStatus === 'private_only') {
    // Private audio requires private content mode AND an authenticated learner
    if (options.contentMode === 'public' || !options.isAuthenticated) {
      return null;
    }
    const bucket =
      options.privateBucketName ??
      process.env.SUPABASE_STORAGE_BUCKET_PRIVATE ??
      'private-audio';
    return signer.createSignedUrl(
      bucket,
      asset.storageKey,
      options.ttlSeconds ?? DEFAULT_PRIVATE_TTL_SECONDS
    );
  }

  const publicBucket =
    options.publicBucketName ??
    process.env.SUPABASE_STORAGE_BUCKET_PUBLIC ??
    'public-audio';
  return signer.getPublicUrl(publicBucket, asset.storageKey);
}
