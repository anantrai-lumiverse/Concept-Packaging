import { getMediaAsset } from '../data/mediaMap';

export default function MediaImage({
  anchor,
  alt,
  ratioClass = 'cp-media--4x3',
  extraClass = '',
  lazy = true,
}) {
  const asset = getMediaAsset(anchor);
  const cls = `cp-media ${ratioClass} ${extraClass}`.trim();
  return (
    <div className={cls}>
      <img
        className="cp-media__img"
        src={`/assets/media/${asset.file}`}
        alt={alt}
        width={asset.w}
        height={asset.h}
        loading={lazy ? 'lazy' : undefined}
      />
    </div>
  );
}
