import Image, { type StaticImageData } from 'next/image';

/** 靜態品牌徽章；不掛任何 hover／點擊提示或裝飾圖層。 */
export default function BrandMark({
  src,
  alt,
}: {
  src: StaticImageData;
  alt: string;
}) {
  return <span className="passport-brand-mark">
    <Image src={src} alt={alt} className="passport-avatar passport-brand-logo" priority />
  </span>;
}
